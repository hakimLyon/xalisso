/**
 * Écran Résultat de BilletCheck.
 * Affiche le score, le verdict et le récapitulatif des vérifications.
 * Sauvegarde automatiquement le résultat dans AsyncStorage.
 */
import { useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import Animated, {
  FadeInDown,
  FadeInUp,
  ZoomIn,
} from "react-native-reanimated";
import { saveScan } from "../lib/storage";

// Labels des vérifications
const CHECK_LABELS = [
  "Dimensions du billet",
  "Filigrane",
  "Fil de sécurité",
  "Encre OVI",
  "Micro-impressions",
];

// Couleur et message selon le verdict
function getVerdictStyle(verdict) {
  switch (verdict) {
    case "Authentique":
      return { color: "#22C55E", bg: "rgba(34, 197, 94, 0.15)", emoji: "✓" };
    case "Suspect":
      return { color: "#F59E0B", bg: "rgba(245, 158, 11, 0.15)", emoji: "⚠" };
    case "Faux":
      return { color: "#EF4444", bg: "rgba(239, 68, 68, 0.15)", emoji: "✗" };
    default:
      return { color: "#9CA3AF", bg: "rgba(156, 163, 175, 0.15)", emoji: "?" };
  }
}

export default function ResultatScreen() {
  const router = useRouter();
  const { score, verdict, checks } = useLocalSearchParams();
  const hasSaved = useRef(false);

  const scoreNum = parseInt(score, 10) || 0;
  const checksArray = checks ? JSON.parse(checks) : [];
  const style = getVerdictStyle(verdict);

  // Sauvegarder le résultat (une seule fois)
  useEffect(() => {
    if (hasSaved.current) return;
    hasSaved.current = true;

    saveScan({
      score: scoreNum,
      verdict,
      checks: checksArray,
    });
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-primary-dark">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
        className="flex-1 px-6"
      >
        {/* Grand cercle avec score */}
        <Animated.View
          entering={ZoomIn.duration(600)}
          className="items-center mt-10 mb-6"
        >
          <View
            className="w-36 h-36 rounded-full items-center justify-center border-4"
            style={{
              borderColor: style.color,
              backgroundColor: style.bg,
            }}
          >
            <Text
              className="text-4xl font-bold"
              style={{ color: style.color }}
            >
              {scoreNum}/5
            </Text>
          </View>
        </Animated.View>

        {/* Verdict */}
        <Animated.View
          entering={FadeInUp.delay(300).duration(500)}
          className="items-center mb-2"
        >
          <Text
            className="text-3xl font-bold"
            style={{ color: style.color }}
          >
            {verdict}
          </Text>
        </Animated.View>

        {/* Devise */}
        <Animated.View
          entering={FadeInUp.delay(400).duration(500)}
          className="items-center mb-8"
        >
          <View className="bg-primary-light/40 rounded-full px-4 py-1.5">
            <Text className="text-gold text-sm font-medium">
              FCFA - BCEAO
            </Text>
          </View>
        </Animated.View>

        {/* Récapitulatif des vérifications */}
        <Animated.View
          entering={FadeInDown.delay(500).duration(500)}
          className="bg-primary/50 rounded-3xl p-5 mb-8"
        >
          <Text className="text-white text-lg font-semibold mb-4">
            Détail des vérifications
          </Text>

          {CHECK_LABELS.map((label, index) => {
            const passed = checksArray[index];
            return (
              <Animated.View
                key={index}
                entering={FadeInDown.delay(600 + index * 100).duration(300)}
                className="flex-row items-center py-3 border-b border-gray-700/30"
              >
                <View
                  className="w-8 h-8 rounded-full items-center justify-center mr-3"
                  style={{
                    backgroundColor: passed
                      ? "rgba(34, 197, 94, 0.2)"
                      : "rgba(239, 68, 68, 0.2)",
                  }}
                >
                  <Text
                    className="text-base font-bold"
                    style={{ color: passed ? "#22C55E" : "#EF4444" }}
                  >
                    {passed ? "✓" : "✗"}
                  </Text>
                </View>
                <Text className="text-white text-sm flex-1">{label}</Text>
                <Text
                  className="text-xs font-medium"
                  style={{ color: passed ? "#22C55E" : "#EF4444" }}
                >
                  {passed ? "OK" : "ÉCHEC"}
                </Text>
              </Animated.View>
            );
          })}
        </Animated.View>

        {/* Boutons d'action */}
        <Animated.View entering={FadeInDown.delay(900).duration(500)}>
          {/* Nouveau scan */}
          <TouchableOpacity
            onPress={() => router.replace("/scanner")}
            activeOpacity={0.85}
            className="bg-gold rounded-2xl py-4 items-center mb-3"
            style={{
              shadowColor: "#D4A843",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 8,
            }}
          >
            <Text className="text-primary-dark text-base font-bold">
              📷  Nouveau scan
            </Text>
          </TouchableOpacity>

          {/* Retour accueil */}
          <TouchableOpacity
            onPress={() => router.replace("/")}
            activeOpacity={0.7}
            className="border border-gold/40 rounded-2xl py-3 items-center"
          >
            <Text className="text-gold text-sm font-medium">
              🏠  Retour à l'accueil
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
