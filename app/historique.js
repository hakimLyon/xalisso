/**
 * Écran Historique de BilletCheck.
 * Affiche la liste complète des scans avec swipe pour supprimer.
 */
import { useCallback, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import Animated, {
  FadeInDown,
  FadeInUp,
  SlideOutRight,
  Layout,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { getScans, deleteScan, clearScans } from "../lib/storage";

// Couleur selon le verdict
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

// Élément de scan avec swipe pour supprimer
function ScanItem({ item, index, onDelete }) {
  const translateX = useSharedValue(0);

  const date = new Date(item.date);
  const formattedDate = date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const color = getVerdictColor(item.verdict);

  // Geste de swipe
  const panGesture = Gesture.Pan()
    .activeOffsetX([-20, 20])
    .onUpdate((event) => {
      // Permettre uniquement le swipe vers la gauche
      if (event.translationX < 0) {
        translateX.value = event.translationX;
      }
    })
    .onEnd((event) => {
      if (event.translationX < -100) {
        // Seuil atteint -> supprimer
        translateX.value = withTiming(-400, { duration: 300 });
        runOnJS(onDelete)(item.id);
      } else {
        // Revenir en place
        translateX.value = withTiming(0, { duration: 200 });
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 80).duration(300)}
      layout={Layout.springify()}
    >
      {/* Fond rouge (visible lors du swipe) */}
      <View className="absolute right-0 top-0 bottom-0 w-full bg-red-500/20 rounded-2xl items-end justify-center pr-5">
        <Text className="text-red-400 text-sm font-medium">Supprimer</Text>
      </View>

      {/* Contenu de la carte */}
      <GestureDetector gesture={panGesture}>
        <Animated.View
          style={animatedStyle}
          className="bg-primary-light/30 rounded-2xl p-4 mb-3"
        >
          <View className="flex-row items-center">
            {/* Score */}
            <View
              className="w-14 h-14 rounded-2xl items-center justify-center mr-4"
              style={{ backgroundColor: color + "20" }}
            >
              <Text
                className="text-lg font-bold"
                style={{ color }}
              >
                {item.score}/5
              </Text>
            </View>

            {/* Infos */}
            <View className="flex-1">
              <Text
                className="text-lg font-semibold"
                style={{ color }}
              >
                {item.verdict}
              </Text>
              <Text className="text-gray-400 text-xs mt-0.5">
                {formattedDate}
              </Text>
            </View>

            {/* Indicateur swipe */}
            <Text className="text-gray-600 text-xs">← glisser</Text>
          </View>

          {/* Détails des checks */}
          {item.checks && (
            <View className="flex-row mt-3 gap-1">
              {item.checks.map((passed, i) => (
                <View
                  key={i}
                  className="flex-1 h-1.5 rounded-full"
                  style={{
                    backgroundColor: passed
                      ? "rgba(34, 197, 94, 0.5)"
                      : "rgba(239, 68, 68, 0.5)",
                  }}
                />
              ))}
            </View>
          )}
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}

export default function HistoriqueScreen() {
  const router = useRouter();
  const [scans, setScans] = useState([]);

  // Charger les scans à chaque focus
  useFocusEffect(
    useCallback(() => {
      getScans().then(setScans);
    }, [])
  );

  // Supprimer un scan
  async function handleDelete(id) {
    await deleteScan(id);
    setScans((prev) => prev.filter((s) => s.id !== id));
  }

  // Supprimer tout l'historique
  function handleClearAll() {
    Alert.alert(
      "Supprimer l'historique",
      "Voulez-vous vraiment supprimer tous les scans ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            await clearScans();
            setScans([]);
          },
        },
      ]
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-primary-dark">
      <View className="flex-1 px-6 pt-4">
        {/* En-tête */}
        <Animated.View
          entering={FadeInUp.duration(400)}
          className="flex-row items-center justify-between mb-6"
        >
          <TouchableOpacity
            onPress={() => router.back()}
            className="py-2 pr-4"
          >
            <Text className="text-gold text-base">← Retour</Text>
          </TouchableOpacity>

          <Text className="text-white text-xl font-bold">Historique</Text>

          {scans.length > 0 ? (
            <TouchableOpacity
              onPress={handleClearAll}
              className="py-2 pl-4"
            >
              <Text className="text-red-400 text-sm">Tout effacer</Text>
            </TouchableOpacity>
          ) : (
            <View className="w-20" />
          )}
        </Animated.View>

        {/* Statistiques rapides */}
        {scans.length > 0 && (
          <Animated.View
            entering={FadeInDown.delay(100).duration(400)}
            className="flex-row mb-6 gap-3"
          >
            <View className="flex-1 bg-green-500/10 rounded-2xl p-3 items-center">
              <Text className="text-green-400 text-xl font-bold">
                {scans.filter((s) => s.verdict === "Authentique").length}
              </Text>
              <Text className="text-gray-400 text-xs">Authentiques</Text>
            </View>
            <View className="flex-1 bg-yellow-500/10 rounded-2xl p-3 items-center">
              <Text className="text-yellow-400 text-xl font-bold">
                {scans.filter((s) => s.verdict === "Suspect").length}
              </Text>
              <Text className="text-gray-400 text-xs">Suspects</Text>
            </View>
            <View className="flex-1 bg-red-500/10 rounded-2xl p-3 items-center">
              <Text className="text-red-400 text-xl font-bold">
                {scans.filter((s) => s.verdict === "Faux").length}
              </Text>
              <Text className="text-gray-400 text-xs">Faux</Text>
            </View>
          </Animated.View>
        )}

        {/* Liste des scans */}
        {scans.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <Text className="text-gray-500 text-5xl mb-4">📋</Text>
            <Text className="text-gray-400 text-center text-base">
              Aucun scan dans l'historique
            </Text>
            <Text className="text-gray-600 text-center text-sm mt-1">
              Scannez un billet pour commencer
            </Text>

            <TouchableOpacity
              onPress={() => router.push("/scanner")}
              className="mt-6 bg-gold rounded-2xl px-8 py-3"
            >
              <Text className="text-primary-dark font-bold">
                Scanner un billet
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <Animated.FlatList
            data={scans}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => (
              <ScanItem
                item={item}
                index={index}
                onDelete={handleDelete}
              />
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
