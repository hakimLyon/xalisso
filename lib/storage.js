/**
 * Utilitaire de stockage local pour l'historique des scans.
 * Utilise AsyncStorage pour persister les données.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@xalisso_scans";

/**
 * Récupère tous les scans sauvegardés
 * @returns {Promise<Array>} Liste des scans
 */
export async function getScans() {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Erreur lecture scans:", error);
    return [];
  }
}

/**
 * Récupère les N derniers scans
 * @param {number} count - Nombre de scans à récupérer
 * @returns {Promise<Array>} Liste des derniers scans
 */
export async function getRecentScans(count = 5) {
  const scans = await getScans();
  return scans.slice(0, count);
}

/**
 * Sauvegarde un nouveau scan en tête de liste
 * @param {Object} scan - Données du scan { score, verdict, checks, date }
 */
export async function saveScan(scan) {
  try {
    const scans = await getScans();
    const newScan = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      ...scan,
    };
    scans.unshift(newScan);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(scans));
    return newScan;
  } catch (error) {
    console.error("Erreur sauvegarde scan:", error);
  }
}

/**
 * Supprime un scan par son ID
 * @param {string} id - Identifiant du scan
 */
export async function deleteScan(id) {
  try {
    const scans = await getScans();
    const filtered = scans.filter((s) => s.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error("Erreur suppression scan:", error);
  }
}

/**
 * Supprime tout l'historique
 */
export async function clearScans() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Erreur suppression historique:", error);
  }
}
