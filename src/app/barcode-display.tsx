/**
 * Place PhotoTranslator webview component + image prop ->
 *
 *
 */

import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import PhotoTranslator from "../components/PhotoTranslator";

export default function BarcodeDisplay() {
  const params = useLocalSearchParams<{ uri: string }>();
  const decodedUri = decodeURIComponent(params.uri);
  const [readData, setReadData] = useState("");

  const handleChildData = (data: string) => {
    setReadData(data);
  };

  return (
    <View style={{ flex: 1 }}>
      <PhotoTranslator imageUri={params.uri} setParentData={handleChildData} />
      <Text>{readData}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    width: 200,
    height: 200,
  },
});
