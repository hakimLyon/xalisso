/**
 * Écran Scanner de Xalisso.
 * Affiche la caméra plein écran avec un cadre de guidage animé.
 * Capture une photo et navigue vers l'écran d'analyse.
 */
import { useRef, useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { CameraView, useCameraPermissions } from "expo-camera";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  FadeIn,
} from "react-native-reanimated";
import { useEffect } from "react";

export default function ScannerScreen() {
  const router = useRouter();
  const cameraRef = useRef(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [isCapturing, setIsCapturing] = useState(false);

  // Animation du cadre de guidage (pulsation)
  const borderOpacity = useSharedValue(0.5);

  useEffect(() => {
    borderOpacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1000 }),
        withTiming(0.5, { duration: 1000 })
      ),
      -1,
      false
    );
  }, []);

  const frameStyle = useAnimatedStyle(() => ({
    borderColor: `rgba(212, 168, 67, ${borderOpacity.value})`,
  }));

  // Capture de la photo
  async function handleCapture() {
    if (!cameraRef.current || isCapturing) return;
    setIsCapturing(true);

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.5,
        base64: false,
      });

      // Naviguer vers l'analyse avec l'URI de la photo
      router.push({
        pathname: "/analyse",
        params: { photoUri: photo.uri },
      });
    } catch (error) {
      console.error("Erreur capture:", error);
    } finally {
      setIsCapturing(false);
    }
  }

  // Gestion des permissions caméra
  if (!permission) {
    return (
      <View className="flex-1 bg-primary-dark items-center justify-center">
        <Text className="text-white">Chargement...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView className="flex-1 bg-primary-dark items-center justify-center px-8">
        <Text className="text-white text-xl font-bold text-center mb-4">
          Accès caméra requis
        </Text>
        <Text className="text-gray-400 text-center mb-8">
          Xalisso a besoin d'accéder à votre caméra pour scanner les
          billets.
        </Text>
        <TouchableOpacity
          onPress={requestPermission}
          className="bg-gold rounded-2xl px-8 py-4"
        >
          <Text className="text-primary-dark font-bold text-base">
            Autoriser la caméra
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.back()}
          className="mt-4 py-3"
        >
          <Text className="text-gray-400 text-sm">Retour</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <View className="flex-1 bg-black">
      {/* Caméra plein écran (sans enfants) */}
      <CameraView ref={cameraRef} style={{ flex: 1 }} facing="back" />

      {/* Overlay superposé en position absolue */}
      <View className="absolute inset-0 flex-1">
        {/* Zone sombre en haut */}
        <View className="flex-1 bg-black/50" />

        {/* Zone du cadre */}
        <View className="flex-row">
          <View className="flex-1 bg-black/50" />

          {/* Cadre de guidage animé - format billet */}
          <Animated.View
            style={[frameStyle]}
            className="w-72 h-44 border-2 rounded-xl"
          >
            {/* Coins décoratifs */}
            <View className="absolute -top-0.5 -left-0.5 w-6 h-6 border-t-2 border-l-2 border-gold rounded-tl-xl" />
            <View className="absolute -top-0.5 -right-0.5 w-6 h-6 border-t-2 border-r-2 border-gold rounded-tr-xl" />
            <View className="absolute -bottom-0.5 -left-0.5 w-6 h-6 border-b-2 border-l-2 border-gold rounded-bl-xl" />
            <View className="absolute -bottom-0.5 -right-0.5 w-6 h-6 border-b-2 border-r-2 border-gold rounded-br-xl" />
          </Animated.View>

          <View className="flex-1 bg-black/50" />
        </View>

        {/* Texte d'instruction */}
        <Animated.View
          entering={FadeIn.delay(300)}
          className="items-center mt-6"
        >
          <Text className="text-white text-base font-medium text-center">
            Placez le billet dans le cadre
          </Text>
          <Text className="text-gray-400 text-xs mt-1">
            FCFA - BCEAO
          </Text>
        </Animated.View>

        {/* Zone sombre en bas */}
        <View className="flex-1 bg-black/50" />
      </View>

      {/* Barre inférieure avec bouton capture */}
      <SafeAreaView className="absolute bottom-0 left-0 right-0">
        <View className="items-center pb-8 pt-4">
          {/* Bouton retour */}
          <TouchableOpacity
            onPress={() => router.back()}
            className="absolute left-6 top-4"
          >
            <Text className="text-white text-base">✕ Fermer</Text>
          </TouchableOpacity>

          {/* Bouton capture */}
          <TouchableOpacity
            onPress={handleCapture}
            disabled={isCapturing}
            activeOpacity={0.7}
            className="w-20 h-20 rounded-full border-4 border-white items-center justify-center"
            style={{ opacity: isCapturing ? 0.5 : 1 }}
          >
            <View className="w-16 h-16 rounded-full bg-gold" />
          </TouchableOpacity>

          <Text className="text-gray-400 text-xs mt-2">
            {isCapturing ? "Capture en cours..." : "Appuyez pour capturer"}
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}
