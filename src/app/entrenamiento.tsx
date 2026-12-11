import { useRef, useState } from "react";
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from "expo-router";
import {
    MediapipeCamera,
    RunningMode,
    usePoseDetection,
} from "react-native-mediapipe";
import {
    MotorRepeticiones,
    CATALOGO_EJERCICIOS,
} from "../domain/MotorRepeticiones";

export default function EntrenamientoScreen() {
  const configuracionSentadilla = CATALOGO_EJERCICIOS.SENTADILLA;
  const objetivoRepeticiones = configuracionSentadilla.niveles.FACIL;

  const motorRef = useRef<MotorRepeticiones>(
    new MotorRepeticiones(configuracionSentadilla)
  );

  const [repeticiones, setRepeticiones] = useState<number>(0);
  const [serieCompletada, setSerieCompletada] = useState<boolean>(false);

  function manejarResultadosPose(resultado: any) {
    const primeraDeteccion = resultado.results[0];
    if (!primeraDeteccion) { // si no detecta una persona
      return;
    }

    const puntosDelCuerpo = primeraDeteccion.landmarks[0];
    if (!puntosDelCuerpo) { // si no detecta puntos del cuerpo
      return;
    }

    const estadoActualizado = motorRef.current.procesar(puntosDelCuerpo);

    if (estadoActualizado.repeticiones !== repeticiones) {
      setRepeticiones(estadoActualizado.repeticiones);
    }

    if (estadoActualizado.completado !== serieCompletada) {
      setSerieCompletada(estadoActualizado.completado);
    }
  }

  function manejarErrorMediaPipe(error: unknown) {
    console.error("Error al procesar la pose con MediaPipe:", error);
  }

  const detectorDePose = usePoseDetection(
    {
      onResults: manejarResultadosPose,
      onError: manejarErrorMediaPipe,
    },
    RunningMode.LIVE_STREAM,
    "pose_landmarker_lite.task"
  );

  function reiniciarSerie() {
    motorRef.current.reiniciar();
    setRepeticiones(0);
    setSerieCompletada(false);
  }

  if (serieCompletada) {
    return (
      <SafeAreaView className="flex-1 bg-black items-center justify-center px-6">
        <View className="bg-[#7cd1b8] rounded-3xl p-8 w-full items-center">
          <Text className="text-3xl font-bold mb-2">
            ¡Felicitaciones!
          </Text>
          <Text className="text-base mb-8">
            Completaste las {objetivoRepeticiones} sentadillas
          </Text>

          <Pressable
            onPress={reiniciarSerie}
            className="py-4 rounded-2xl w-full items-center mb-3 bg-[#fff] active:bg-[#ddd]"
          >
            <Text className="font-bold text-lg">
              Repetir Serie
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.replace("/")}
            className="py-4 rounded-2xl w-full items-center mb-3 bg-[#fff] active:bg-[#ddd]"
          >
            <Text className="font-bold text-lg">
              Volver al Inicio
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View className="flex-1 bg-black">
      {/* Cámara frontal ocupando toda la pantalla */}
      <MediapipeCamera
        style={{ flex: 1 }}
        solution={detectorDePose}
        activeCamera="front"
      />

      {/* Panel superior protegido con SafeAreaView para no chocar con el notch */}
      <SafeAreaView className="absolute top-0 left-0 right-0 px-6 pt-2">
        <View className="flex-row justify-between items-center bg-black/75 px-5 py-4 rounded-2xl border border-neutral-800">
          <View>
            <Text className="text-neutral-400 text-xs uppercase tracking-wider">
              Sentadillas
            </Text>
            <Text className="text-white text-4xl font-bold">
              {repeticiones} / {objetivoRepeticiones}
            </Text>
          </View>

          <Pressable
            onPress={() => router.replace("/")}
            className="bg-neutral-800 px-4 py-2 rounded-xl"
          >
            <Text className="text-white font-semibold">Salir</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}