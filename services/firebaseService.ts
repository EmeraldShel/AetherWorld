
import { getAuth, getDb } from '../firebaseConfig';
import { collection, addDoc, query, where, orderBy, getDocs, deleteDoc, doc, limit } from "firebase/firestore";
import { UniverseData } from '../types';

// LOCAL STORAGE KEYS FOR DEMO MODE
const LS_KEY = 'aether_demo_universes';

// Helper to get local data
const getLocalData = (): UniverseData[] => {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || '[]');
  } catch {
    return [];
  }
};

// Helper to set local data
const setLocalData = (data: UniverseData[]) => {
  localStorage.setItem(LS_KEY, JSON.stringify(data));
};

export const saveToHistory = async (universeData: UniverseData) => {
  const auth = getAuth();
  const db = getDb();

  // DEMO MODE CHECK
  if (auth?.currentUser?.uid === 'demo-archivist') {
    const history = getLocalData();
    const newItem: UniverseData = {
        ...universeData,
        id: `demo-${Date.now()}`,
        userId: 'demo-archivist',
        createdAt: Date.now(),
        type: 'history'
    };
    // Add to front, limit to 20
    const updated = [newItem, ...history].filter(i => i.type === 'history').slice(0, 20);
    // Merge with saved items
    const savedItems = history.filter(i => i.type === 'saved');
    setLocalData([...savedItems, ...updated]);
    return;
  }

  if (!db || !auth?.currentUser) return;

  try {
    const dataToSave = {
        ...universeData,
        userId: auth.currentUser.uid,
        createdAt: Date.now(),
        type: 'history'
    };
    await addDoc(collection(db, "universes"), dataToSave);
  } catch (e) {
    console.error("Error saving history:", e);
  }
};

export const saveToFavorites = async (universeData: UniverseData) => {
    const auth = getAuth();
    const db = getDb();

    // DEMO MODE CHECK
    if (auth?.currentUser?.uid === 'demo-archivist') {
        const current = getLocalData();
        const newItem: UniverseData = {
            ...universeData,
            id: `demo-save-${Date.now()}`,
            userId: 'demo-archivist',
            createdAt: Date.now(),
            type: 'saved'
        };
        setLocalData([...current, newItem]);
        return;
    }

    if (!db || !auth?.currentUser) throw new Error("User not logged in");

    try {
      const dataToSave = {
          ...universeData,
          userId: auth.currentUser.uid,
          createdAt: Date.now(),
          type: 'saved'
      };

      await addDoc(collection(db, "universes"), dataToSave);
    } catch (e) {
      console.error("Error saving favorite:", e);
      throw e;
    }
};

export const fetchUserHistory = async (): Promise<UniverseData[]> => {
    const auth = getAuth();
    const db = getDb();

    // DEMO MODE CHECK
    if (auth?.currentUser?.uid === 'demo-archivist') {
        const all = getLocalData();
        return all
            .filter(item => item.type === 'history')
            .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }

    if (!db || !auth?.currentUser) return [];

    try {
        const q = query(
            collection(db, "universes"),
            where("userId", "==", auth.currentUser.uid),
            where("type", "==", "history"),
            orderBy("createdAt", "desc"),
            limit(20)
        );

        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as UniverseData));
    } catch (e) {
        console.error("Error fetching history:", e);
        return [];
    }
};

export const fetchUserSaved = async (): Promise<UniverseData[]> => {
    const auth = getAuth();
    const db = getDb();

    // DEMO MODE CHECK
    if (auth?.currentUser?.uid === 'demo-archivist') {
        const all = getLocalData();
        return all
            .filter(item => item.type === 'saved')
            .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }

    if (!db || !auth?.currentUser) return [];

    try {
        const q = query(
            collection(db, "universes"),
            where("userId", "==", auth.currentUser.uid),
            where("type", "==", "saved"),
            orderBy("createdAt", "desc")
        );

        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as UniverseData));
    } catch (e) {
        console.error("Error fetching saved:", e);
        return [];
    }
};

export const deleteUniverse = async (docId: string) => {
    const db = getDb();

    // DEMO MODE CHECK
    if (docId.startsWith('demo-')) {
        const all = getLocalData();
        const filtered = all.filter(item => item.id !== docId);
        setLocalData(filtered);
        return;
    }

    if (!db) return;
    await deleteDoc(doc(db, "universes", docId));
};
