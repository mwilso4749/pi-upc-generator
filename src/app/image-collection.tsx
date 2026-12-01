import { CameraView, useCameraPermissions } from "expo-camera";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Button, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { setSavedBase64, setSavedUri } from "../photoStore";

export default function ImageCollection() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [photoUri, setPhotoUri] = useState("");
  const router = useRouter();

  if (!permission) {
    // Camera permissions are still loading.
    return <View />;
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet.
    return (
      <View style={styles.container}>
        <Text style={styles.message}>We need your permission to show the camera</Text>
        <Button onPress={requestPermission} title="grant permission" />
      </View>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8, // Optional: 0 to 1 (default is 1)
        base64: true,
      });

      if (photo?.uri) {
        setPhotoUri(photo.uri); // Saves temporary file path to state
      }

      if (photo?.base64) {
        setSavedBase64(photo.base64);
      }

      setSavedUri(photo.uri);
    }
  };

  return (
    //Verify image before sendoff
    //Send uri to page
    // router.push(pathname; params {uri: photoUri})
    <View style={styles.container}>
      {photoUri ? (
        <>
          <View>
            <Pressable
              onPress={() =>
                router.navigate({
                  pathname: "./barcode-display",
                  params: { uri: photoUri },
                })
              }
            >
              <Text>Verify image</Text>
            </Pressable>
            <Image style={styles.image} source={{ uri: photoUri }} />
            <Text>{photoUri}</Text>
          </View>
        </>
      ) : (
        <>
          <CameraView ref={cameraRef} style={styles.camera} facing={"back"} />
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.button} onPress={takePicture}>
              <Text style={styles.text}>Take picture</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
  },
  message: {
    textAlign: "center",
    paddingBottom: 10,
  },
  camera: {
    flex: 1,
  },
  buttonContainer: {
    position: "absolute",
    bottom: 64,
    flexDirection: "row",
    backgroundColor: "transparent",
    width: "100%",
    paddingHorizontal: 64,
  },
  button: {
    flex: 1,
    alignItems: "center",
  },
  text: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
  },
  image: {
    width: "40%",
    height: "40%",
    alignItems: "center",
    justifyContent: "center",
  },
});
