/**
 * Écran d'Analyse de BilletCheck.
 * Simule une analyse séquentielle du billet avec animations.
 * Les 3 premiers checks sont toujours OK, les 2 derniers sont aléatoires.
 */
import { useEffect, useState, useRef } from "react";
import { View, Text, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import Animated, {
  FadeInLeft,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";

// Liste des vérifications simulées
const CHECKS = [
  { label: "Vérification des dimensions...", alwaysPass: true },
  { label: "Analyse du filigrane...", alwaysPass: true },
  { label: "Détection du fil de sécurité...", alwaysPass: true },
  { label: "Vérification de l'encre OVI...", alwaysPass: false },
  { label: "Analyse des micro-impressions...", alwaysPass: false },
];

// Composant pour une ligne de vérification
function CheckLine({ label, status, index }) {
  // status: "pending" | "loading" | "pass" | "fail"
  const icon =
    status === "pass" ? "✓" : status === "fail" ? "✗" : status === "loading" ? "⟳" : "○";
  const color =
    status === "pass"
      ? "#22C55E"
      : status === "fail"
        ? "#EF4444"
        : status === "loading"
          ? "#D4A843"
          : "#6B7280";

  return (
    <Animated.View
      entering={FadeInLeft.delay(index * 800).duration(400)}
      className="flex-row items-center mb-4"
    >
      <Text
        className="text-2xl w-10 text-center mr-3"
        style={{ color }}
      >
        {icon}
      </Text>
      <Text
        className="text-base flex-1"
        style={{
          color: status === "pending" ? "#6B7280" : "#FFFFFF",
          fontWeight: status === "loading" ? "600" : "400",
        }}
      >
        {label}
      </Text>
    </Animated.View>
  );
}

export default function AnalyseScreen() {
  const router = useRouter();
  const { photoUri } = useLocalSearchParams();
  const [checkStatuses, setCheckStatuses] = useState(
    CHECKS.map(() => "pending")
  );

  // Résultats aléatoires pour les 2 derniers checks (calculés une seule fois)
  const randomResults = useRef(
    CHECKS.map((check) => {
      if (check.alwaysPass) return true;
      return Math.random() > 0.4; // 60% de chance de réussir
    })
  ).current;

  // Barre de progression animée
  const progress = useSharedValue(0);
  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  useEffect(() => {
    // Lancer les vérifications séquentiellement
    let currentIndex = 0;

    function runNextCheck() {
      if (currentIndex >= CHECKS.length) {
        // Toutes les vérifications sont terminées, naviguer vers le résultat
        const score = randomResults.filter(Boolean).length;
        const verdict =
          score >= 4 ? "Authentique" : score === 3 ? "Suspect" : "Faux";

        setTimeout(() => {
          router.replace({
            pathname: "/resultat",
            params: {
              photoUri: photoUri || "",
              score: score.toString(),
              verdict,
              checks: JSON.stringify(randomResults),
            },
          });
        }, 600);
        return;
      }

      // Passer en mode "loading"
      setCheckStatuses((prev) => {
        const next = [...prev];
        next[currentIndex] = "loading";
        return next;
      });

      // Après un délai, afficher le résultat
      setTimeout(() => {
        const passed = randomResults[currentIndex];

        setCheckStatuses((prev) => {
          const next = [...prev];
          next[currentIndex] = passed ? "pass" : "fail";
          return next;
        });

        // Mettre à jour la progression
        progress.value = withTiming(((currentIndex + 1) / CHECKS.length) * 100, {
          duration: 300,
        });

        currentIndex++;
        setTimeout(runNextCheck, 400);
      }, 600);
    }

    // Démarrer après un court délai
    const timer = setTimeout(runNextCheck, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View className="flex-1 bg-black">
      {/* Photo capturée en fond */}
      {photoUri ? (
        <Image
          source={{ uri: photoUri }}
          className="absolute inset-0 w-full h-full"
          resizeMode="cover"
        />
      ) : null}

      {/* Overlay sombre */}
      <View className="absolute inset-0 bg-black/80" />

      {/* Contenu de l'analyse */}
      <SafeAreaView className="flex-1 justify-center px-8">
        {/* Titre */}
        <Animated.View entering={FadeInLeft.duration(400)} className="mb-10">
          <Text className="text-gold text-2xl font-bold mb-1">
            Analyse en cours
          </Text>
          <Text className="text-gray-400 text-sm">
            Vérification du billet FCFA - BCEAO
          </Text>
        </Animated.View>

        {/* Liste des vérifications */}
        <View className="mb-10">
          {CHECKS.map((check, index) => (
            <CheckLine
              key={index}
              label={check.label}
              status={checkStatuses[index]}
              index={index}
            />
          ))}
        </View>

        {/* Barre de progression */}
        <View className="bg-gray-800 rounded-full h-2 overflow-hidden">
          <Animated.View
            style={progressStyle}
            className="h-full bg-gold rounded-full"
          />
        </View>
        <Text className="text-gray-500 text-xs text-center mt-2">
          Analyse de l'authenticité...
        </Text>
      </SafeAreaView>
    </View>
  );
}
