import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { createWorker } from "tesseract.js";
import { getSavedUri } from "../photoStore";

export default function BarcodeDisplay() {
  const params = useLocalSearchParams<{ uri: string }>();
  const decodedUri = decodeURIComponent(params.uri);

  const test = () => {
    console.log("Working");
    async () => {
      const worker = await createWorker("eng");
      const {
        data: { text },
      } = await worker.recognize(getSavedUri);

      console.log(text);
    };
  };

  return (
    <View style={{ flex: 1 }}>
      <Pressable onPress={() => test()}>
        <Text>Testing</Text>
        <Image style={styles.image} source={{ uri: getSavedUri() }} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    width: 200,
    height: 200,
  },
});
