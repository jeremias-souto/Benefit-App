import { Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from "expo-router";

export default function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 justify-center items-center bg-[#7cd1b8]">
      <Text className="tracking-widest text-6xl font-bold mb-3">Benefit App</Text>
      <Text className="text-2xl mb-6">La salud es lo primero!</Text>
      <Pressable
        onPress={() => router.push("/entrenamiento")}
        className="px-6 py-4 rounded-3xl bg-[#fff] active:bg-[#ddd]">
        <Text className="text-3xl">Sentadillas</Text>
      </Pressable>
    </SafeAreaView>
  );
}