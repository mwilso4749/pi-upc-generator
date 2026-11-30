import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { StyleSheet, View } from "react-native";
import { getSavedUri } from "../photoStore";

export default function BarcodeDisplay() {
  const params = useLocalSearchParams<{ uri: string }>();
  const decodedUri = decodeURIComponent(params.uri);

  return (
    <View style={{ flex: 1 }}>
      <Image style={styles.image} source={{ uri: getSavedUri() }} />
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    width: 200,
    height: 200,
  },
});
