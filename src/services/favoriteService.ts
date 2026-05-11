import { db } from "../firebase";
import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";

export const favoriteService = {
  async getFavorites(userId: string): Promise<string[]> {
    try {
      const favDoc = await getDoc(doc(db, "favorites", userId));
      if (favDoc.exists()) {
        return favDoc.data().braiderIds || [];
      }
      return [];
    } catch (error) {
      console.error("Error getting favorites:", error);
      return [];
    }
  },

  async toggleFavorite(userId: string, braiderId: string): Promise<boolean> {
    try {
      const favRef = doc(db, "favorites", userId);
      const favDoc = await getDoc(favRef);

      if (!favDoc.exists()) {
        await setDoc(favRef, {
          braiderIds: [braiderId],
          updatedAt: new Date().toISOString()
        });
        return true;
      }

      const braiderIds = favDoc.data().braiderIds || [];
      const isFavorite = braiderIds.includes(braiderId);

      if (isFavorite) {
        await updateDoc(favRef, {
          braiderIds: arrayRemove(braiderId),
          updatedAt: new Date().toISOString()
        });
        return false;
      } else {
        await updateDoc(favRef, {
          braiderIds: arrayUnion(braiderId),
          updatedAt: new Date().toISOString()
        });
        return true;
      }
    } catch (error) {
      console.error("Error toggling favorite:", error);
      throw error;
    }
  },

  async isFavorite(userId: string, braiderId: string): Promise<boolean> {
    const favorites = await this.getFavorites(userId);
    return favorites.includes(braiderId);
  }
};
