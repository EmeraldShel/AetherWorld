import { collection, addDoc, query, where, orderBy, getDocs, deleteDoc, doc, limit } from 'firebase/firestore';
import { getAuth, getDb } from '../firebaseConfig';
import type { UniverseData } from '../types';
import { appSession } from './session';
import {
  deleteLocalUniverse,
  listLocalHistory,
  listLocalSaved,
  saveLocalFavorite,
  saveLocalHistory,
} from './persistence/localUniverses';

/**
 * Persistence router: demo → localStorage; firebase → Firestore; no session → no-op / empty.
 * Never keys off auth.currentUser for demo access.
 */
export const saveToHistory = async (universeData: UniverseData) => {
  const session = appSession.getSession();
  if (!session) return;

  if (session.kind === 'demo') {
    saveLocalHistory(session.userId, universeData);
    return;
  }

  const auth = getAuth();
  const db = getDb();
  if (!db || !auth?.currentUser) return;

  try {
    await addDoc(collection(db, 'universes'), {
      ...universeData,
      userId: auth.currentUser.uid,
      createdAt: Date.now(),
      type: 'history',
    });
  } catch (e) {
    console.error('Error saving history:', e);
  }
};

export const saveToFavorites = async (universeData: UniverseData) => {
  const session = appSession.getSession();
  if (!session) throw new Error('User not logged in');

  if (session.kind === 'demo') {
    saveLocalFavorite(session.userId, universeData);
    return;
  }

  const auth = getAuth();
  const db = getDb();
  if (!db || !auth?.currentUser) throw new Error('User not logged in');

  try {
    await addDoc(collection(db, 'universes'), {
      ...universeData,
      userId: auth.currentUser.uid,
      createdAt: Date.now(),
      type: 'saved',
    });
  } catch (e) {
    console.error('Error saving favorite:', e);
    throw e;
  }
};

export const fetchUserHistory = async (): Promise<UniverseData[]> => {
  const session = appSession.getSession();
  if (!session) return [];

  if (session.kind === 'demo') {
    return listLocalHistory(session.userId);
  }

  const auth = getAuth();
  const db = getDb();
  if (!db || !auth?.currentUser) return [];

  try {
    const q = query(
      collection(db, 'universes'),
      where('userId', '==', auth.currentUser.uid),
      where('type', '==', 'history'),
      orderBy('createdAt', 'desc'),
      limit(20),
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((d) => ({ id: d.id, ...d.data() } as UniverseData));
  } catch (e) {
    console.error('Error fetching history:', e);
    return [];
  }
};

export const fetchUserSaved = async (): Promise<UniverseData[]> => {
  const session = appSession.getSession();
  if (!session) return [];

  if (session.kind === 'demo') {
    return listLocalSaved(session.userId);
  }

  const auth = getAuth();
  const db = getDb();
  if (!db || !auth?.currentUser) return [];

  try {
    const q = query(
      collection(db, 'universes'),
      where('userId', '==', auth.currentUser.uid),
      where('type', '==', 'saved'),
      orderBy('createdAt', 'desc'),
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((d) => ({ id: d.id, ...d.data() } as UniverseData));
  } catch (e) {
    console.error('Error fetching saved:', e);
    return [];
  }
};

export const deleteUniverse = async (docId: string) => {
  const session = appSession.getSession();
  if (!session) return;

  if (session.kind === 'demo') {
    deleteLocalUniverse(session.userId, docId);
    return;
  }

  const db = getDb();
  if (!db) return;
  await deleteDoc(doc(db, 'universes', docId));
};
