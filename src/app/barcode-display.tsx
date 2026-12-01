/**
 * Place PhotoTranslator webview component + image prop ->
 *
 *
 */

// import PhotoTranslator from "@/components/PhotoTranslator";
import { useLocalSearchParams } from "expo-router";
import { StyleSheet, View } from "react-native";

export default function BarcodeDisplay() {
  const params = useLocalSearchParams<{ uri: string }>();
  const decodedUri = decodeURIComponent(params.uri);

  return (
    <View style={{ flex: 1 }}>
      {/* <Pressable onPress={() => PhotoTranslator}>
        <Text>Testing</Text>
        <Image style={styles.image} source={{ uri: getSavedUri() }} />
      </Pressable> */}
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    width: 200,
    height: 200,
  },
});
