import photoTranslator from "@/photoTranslator";
import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { getSavedUri } from "../photoStore";

export default function BarcodeDisplay() {
  const params = useLocalSearchParams<{ uri: string }>();
  const decodedUri = decodeURIComponent(params.uri);

  return (
    <View style={{ flex: 1 }}>
      <Pressable onPress={() => photoTranslator}>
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
