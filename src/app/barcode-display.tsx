import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

export default function BarcodeDisplay() {
  const uri = useLocalSearchParams<{ uri: string }>();

  return (
    <View>
      <Text> "placeholder" </Text>
    </View>
  );
}
