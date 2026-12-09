import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  Delegate,
  MediapipeCamera,
  RunningMode,
  usePoseDetection,
} from "react-native-mediapipe";
import { useCameraPermission } from "react-native-vision-camera";

const POSE_MODEL = "pose_landmarker_lite.task";

export default function PoseSmokeTestScreen() {
  const { hasPermission, requestPermission } = useCameraPermission();
  const [noseCoords, setNoseCoords] = useState<string>("Sin detección aún");
  const [cameraPosition, setCameraPosition] = useState<"front" | "back">("front");

  const poseDetection = usePoseDetection(
    {
      onResults: (result) => {
        const nose = result.results[0]?.landmarks[0]?.[0];
        if (nose) {
          setNoseCoords(`X: ${nose.x.toFixed(2)} | Y: ${nose.y.toFixed(2)}`);
        }
      },
      onError: (error) => {
        console.error("MediaPipe Error:", error);
      },
    },
    RunningMode.LIVE_STREAM,
    POSE_MODEL,
    {
      delegate: Delegate.CPU, // En Samsung M12 (Exynos 850) CPU suele ser más estable que GPU
      numPoses: 1,
      minPoseDetectionConfidence: 0.5,
      minPosePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    }
  );

  if (!hasPermission) {
    return (
      <View style={styles.center}>
        <Text style={styles.text} onPress={requestPermission}>
          Tocar aquí para dar permiso de cámara
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MediapipeCamera
        style={StyleSheet.absoluteFill}
        solution={poseDetection}
        activeCamera={cameraPosition}
        resizeMode="cover"
      />
      <View style={styles.overlay}>
        <Text style={styles.badge}>Nariz: {noseCoords}</Text>
        <Text
          style={styles.button}
          onPress={() => setCameraPosition((prev) => (prev === "front" ? "back" : "front"))}
        >
          Cambiar cámara ({cameraPosition})
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#111" },
  overlay: { position: "absolute", bottom: 40, left: 20, right: 20, gap: 10 },
  badge: { backgroundColor: "rgba(0,0,0,0.75)", color: "#4ade80", padding: 12, borderRadius: 8, fontSize: 16, fontWeight: "bold", textAlign: "center" },
  button: { backgroundColor: "#2563eb", color: "#fff", padding: 12, borderRadius: 8, fontSize: 15, fontWeight: "600", textAlign: "center" },
  text: { color: "#fff", fontSize: 16, padding: 16, backgroundColor: "#2563eb", borderRadius: 8 },
});