/**
 * Écran d'accueil de Xalisso.
 * Affiche le logo, le bouton de scan et les derniers résultats.
 */
import { useCallback, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import Animated, {
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import { getRecentScans } from "../lib/storage";

// Détermine la couleur du verdict
function getVerdictColor(verdict) {
  switch (verdict) {
    case "Authentique":
      return "#22C55E";
    case "Suspect":
      return "#F59E0B";
    case "Faux":
      return "#EF4444";
    default:
      return "#9CA3AF";
  }
}

// Composant pour un élément de l'historique récent
function RecentScanItem({ item, index }) {
  const date = new Date(item.date);
  const formattedDate = date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 100).duration(400)}
      className="flex-row items-center bg-primary-light/30 rounded-2xl px-4 py-3 mb-2"
    >
      {/* Indicateur de score */}
      <View
        className="w-10 h-10 rounded-full items-center justify-center mr-3"
        style={{ backgroundColor: getVerdictColor(item.verdict) + "30" }}
      >
        <Text
          className="text-sm font-bold"
          style={{ color: getVerdictColor(item.verdict) }}
        >
          {item.score}/5
        </Text>
      </View>

      {/* Détails */}
      <View className="flex-1">
        <Text className="text-white font-semibold text-sm">
          {item.verdict}
        </Text>
        <Text className="text-gray-400 text-xs">{formattedDate}</Text>
      </View>

      {/* Devise */}
      <Text className="text-gold text-xs">FCFA</Text>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const [recentScans, setRecentScans] = useState([]);

  // Recharger les scans récents à chaque focus
  useFocusEffect(
    useCallback(() => {
      getRecentScans(5).then(setRecentScans);
    }, [])
  );

  return (
    <SafeAreaView className="flex-1 bg-primary-dark">
      <View className="flex-1 px-6 pt-8">
        {/* Logo et titre */}
        <Animated.View
          entering={FadeInUp.duration(600)}
          className="items-center mb-10"
        >
          {/* Icône billet stylisée */}
          <View className="w-20 h-20 bg-gold/20 rounded-3xl items-center justify-center mb-4">
            <Text className="text-4xl">💵</Text>
          </View>
          <Text className="text-gold text-3xl font-bold tracking-wider">
            Xalisso
          </Text>
          <Text className="text-gray-400 text-sm mt-1">
            Vérification de billets FCFA
          </Text>
        </Animated.View>

        {/* Bouton principal Scanner */}
        <Animated.View entering={FadeInUp.delay(200).duration(600)}>
          <TouchableOpacity
            onPress={() => router.push("/scanner")}
            activeOpacity={0.85}
            className="bg-gold rounded-2xl py-5 items-center mb-4"
            style={{
              shadowColor: "#D4A843",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 8,
            }}
          >
            <Text className="text-primary-dark text-lg font-bold">
              📷  Scanner un billet
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Bouton historique */}
        <Animated.View entering={FadeInUp.delay(300).duration(600)}>
          <TouchableOpacity
            onPress={() => router.push("/historique")}
            activeOpacity={0.7}
            className="border border-gold/40 rounded-2xl py-3 items-center mb-8"
          >
            <Text className="text-gold text-sm font-medium">
              📋  Voir l'historique complet
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Section derniers scans */}
        <Animated.View
          entering={FadeInUp.delay(400).duration(600)}
          className="flex-1"
        >
          <Text className="text-white text-lg font-semibold mb-3">
            Derniers scans
          </Text>

          {recentScans.length === 0 ? (
            <View className="flex-1 items-center justify-center opacity-50">
              <Text className="text-gray-400 text-center text-sm">
                Aucun scan effectué.{"\n"}Scannez votre premier billet !
              </Text>
            </View>
          ) : (
            <FlatList
              data={recentScans}
              keyExtractor={(item) => item.id}
              renderItem={({ item, index }) => (
                <RecentScanItem item={item} index={index} />
              )}
              showsVerticalScrollIndicator={false}
            />
          )}
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}
