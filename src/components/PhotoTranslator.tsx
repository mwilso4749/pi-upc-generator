import { getSavedUri } from "@/photoStore";
import { File } from "expo-file-system";
import { useRef, useState } from "react";
import { Button, Text, View } from "react-native";
import { WebView, WebViewMessageEvent } from "react-native-webview";

// 1. Embedded HTML/JS that runs inside the hidden browser engine
const TESSERACT_HTML = `
<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <script src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"></script>
  </head>
  <body>
    <script>
      async function runOCR(base64DataUri) {
        try {
          const worker = await Tesseract.createWorker('eng');
          const { data: { text } } = await worker.recognize(base64DataUri);
          await worker.terminate();
          window.ReactNativeWebView.postMessage(JSON.stringify({ status: 'success', text }));
        } catch (err) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ status: 'error', message: err.message }));
        }
      }

      // Listen for messages from React Native (iOS & Android compatible)
      window.addEventListener('message', (event) => runOCR(event.data));
      document.addEventListener('message', (event) => runOCR(event.data));
    </script>
  </body>
</html>
`;

const TEMP_TESSERACT_HTML = `
<!doctype html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <script src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"></script>
  </head>
  <body>
    <script>
      async function runOCR(base64DataUri) {
        try {
          const base64Image = event.data;

          const processedCanvas = await preprocessImageOnCanvas(base64Image);

          const worker = await Tesseract.createWorker("eng");
          const {
            data: { text },
          } = await worker.recognize(base64DataUri);
          await worker.terminate();
          window.ReactNativeWebView.postMessage(JSON.stringify({ status: "success", text }));
        } catch (err) {
          window.ReactNativeWebView.postMessage(
            JSON.stringify({ status: "error", message: err.message }),
          );
        }

        function preprocessImageOnCanvas(base64) {
          return new Promise((resolve, reject) => {
            const img = new Image();
            img.onerror = reject;

            img.onload = () => {
              // Create an off-screen canvas matching the image size
              const canvas = document.createElement("canvas");
              canvas.width = img.width;
              canvas.height = img.height;

              // willReadFrequently optimizes CPU pixel manipulation
              const ctx = canvas.getContext("2d", { willReadFrequently: true });

              // Draw the raw image onto the canvas
              ctx.drawImage(img, 0, 0);

              // Extract the raw RGBA pixel array
              const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

              // Run your denoising and binarization function
              denoiseAndBinarize(imageData);

              // Put the modified black-and-white pixels back onto the canvas
              ctx.putImageData(imageData, 0, 0);

              // Return the canvas itself (Tesseract accepts <canvas> natively)
              resolve(canvas);
            };

            // Trigger image load (supports raw base64 or full data URLs)
            img.src = base64.startsWith("data:") ? base64 : "data:image/jpeg;base64,$\{base64}";
          });
        }

        function denoiseAndBinarize(imageData) {
          const { width, height, data } = imageData;
          const gray = new Uint8Array(width * height);

          // Grayscale
          for (let i = 0, p = 0; i < data.length; i += 4, p++) {
            gray[p] = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
          }

          // 3x3 Median Filter
          const denoised = new Uint8Array(gray);
          const win = new Uint8Array(9);
          for (let y = 1; y < height - 1; y++) {
            for (let x = 1; x < width - 1; x++) {
              let k = 0;
              for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                  win[k++] = gray[(y + dy) * width + (x + dx)];
                }
              }
              win.sort();
              denoised[y * width + x] = win[4];
            }
          }

          // Otsu Threshold
          const threshold = computeOtsuThreshold(denoised);

          // Binarize
          for (let p = 0, i = 0; p < denoised.length; p++, i += 4) {
            const val = denoised[p] >= threshold ? 255 : 0;
            data[i] = val;
            data[i + 1] = val;
            data[i + 2] = val;
            data[i + 3] = 255;
          }
        }

        function computeOtsuThreshold(gray) {
          const hist = new Int32Array(256);
          for (let i = 0; i < gray.length; i++) hist[gray[i]]++;

          let sum = 0;
          for (let i = 0; i < 256; i++) sum += i * hist[i];

          let sumB = 0,
            wB = 0,
            maxVar = 0,
            threshold = 128;
          for (let t = 0; t < 256; t++) {
            wB += hist[t];
            if (wB === 0) continue;
            const wF = gray.length - wB;
            if (wF === 0) break;

            sumB += t * hist[t];
            const mB = sumB / wB;
            const mF = (sum - sumB) / wF;
            const variance = wB * wF * (mB - mF) ** 2;

            if (variance > maxVar) {
              maxVar = variance;
              threshold = t;
            }
          }
          return threshold;
        }
      }

      // Listen for messages from React Native (iOS & Android compatible)
      window.addEventListener("message", (event) => runOCR(event.data));
      document.addEventListener("message", (event) => runOCR(event.data));
    </script>
  </body>
</html>


`;

type PhotoTranslatorProps = {
  imageUri: string;
  setParentData: (data: string) => void;
};

export default function PhotoTranslator({ imageUri, setParentData }: PhotoTranslatorProps) {
  const webViewRef = useRef<WebView>(null);
  const [isWebViewReady, setIsWebViewReady] = useState(false);
  const [extractedText, setExtractedText] = useState("");

  // Replace this with your actual saved photo URI

  // 2. Your adapted test function
  const test = async () => {
    console.log("Working");

    if (!isWebViewReady) {
      console.warn("WebView is still loading Tesseract script, try again in a second.");
      return;
    }

    try {
      // WebViews cannot directly read local file:// URIs, so convert to base64
      const file = new File(getSavedUri());
      const base64 = await file.base64();
      const dataUri = `data:image/jpeg;base64,${base64}`;
      webViewRef.current?.postMessage(dataUri);
    } catch (error) {
      console.error("Failed to read image file:", error);
    }
  };

  // 3. Receive the OCR result back from the WebView
  const handleWebViewMessage = (event: WebViewMessageEvent) => {
    const result = JSON.parse(event.nativeEvent.data);
    if (result.status === "success") {
      console.log("Not stuck");
      console.log(result.text);
      setExtractedText(result.text);
      setParentData(result.text);
    } else {
      console.error("Tesseract error:", result.message);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
      <Button title="Run OCR Test" onPress={test} />
      <Text style={{ marginTop: 20 }}>{extractedText}</Text>

      <View style={{ height: 100, width: 100, overflow: "visible" }}>
        <WebView<{}>
          ref={webViewRef}
          source={{ html: TEMP_TESSERACT_HTML }}
          originWhitelist={["*"]}
          javaScriptEnabled={true}
          onLoadEnd={() => setIsWebViewReady(true)}
          onMessage={handleWebViewMessage}
        />
      </View>
    </View>
  );
}
