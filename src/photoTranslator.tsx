// import { createWorker } from "tesseract.js";
// import { getSavedUri } from "./photoStore";

// export const extractText = () => {
//   async () => {
//     const worker = await createWorker("eng");
//     const {
//       data: { text },
//     } = await worker.recognize(getSavedUri);

//     console.log(text);
//   };
// };
import * as FileSystem from "expo-file-system";
import { useRef, useState } from "react";
import { Button, Text, View } from "react-native";
import { WebView, WebViewMessageEvent } from "react-native-webview";
import { getSavedUri } from "./photoStore";

// 1. Embedded HTML/JS that runs inside the hidden browser engine
const TESSERACT_HTML = `
<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <script src="https://jsdelivr.net"></script>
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

export default function photoTranslator() {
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
      const base64 = await FileSystem.readAsStringAsync(getSavedUri(), {
        encoding: FileSystem.EncodingType.Base64,
      });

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
    } else {
      console.error("Tesseract error:", result.message);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
      <Button title="Run OCR Test" onPress={test} />
      <Text style={{ marginTop: 20 }}>{extractedText}</Text>

      {/* 4. Hidden WebView container */}
      <View style={{ height: 0, width: 0, overflow: "hidden" }}>
        <WebView
          ref={webViewRef}
          source={{ html: TESSERACT_HTML }}
          originWhitelist={["*"]}
          javaScriptEnabled={true}
          onLoadEnd={() => setIsWebViewReady(true)}
          onMessage={handleWebViewMessage}
        />
      </View>
    </View>
  );
}
