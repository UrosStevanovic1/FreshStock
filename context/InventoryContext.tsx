import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getFirestore,
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
} from 'firebase/firestore';
import app from '../firebaseConfig';
import { useAuth } from './AuthContext';

export interface FoodItem {
  id: string;
  name: string;
  category: string;
  quantity: string;
  location: string;
  expiryDate: string; // format: YYYY-MM-DD
  photoUri: string;
}

interface InventoryContextType {
  items: FoodItem[];
  loading: boolean;
  addItem: (item: Omit<FoodItem, 'id'>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
}

const CACHE_KEY = 'freshstock_items_cache';
const db = getFirestore(app);

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Load cached items immediately (offline-first: show something while Firestore connects)
  useEffect(() => {
    async function loadCache() {
      try {
        const cached = await AsyncStorage.getItem(CACHE_KEY);
        if (cached) setItems(JSON.parse(cached));
      } catch (error) {
        console.error('Failed to load cached items:', error);
      }
    }
    loadCache();
  }, []);

  // Subscribe to live Firestore data for the logged-in user
  useEffect(() => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const itemsQuery = query(collection(db, 'items'), where('ownerId', '==', user.uid));

    const unsubscribe = onSnapshot(
      itemsQuery,
      (snapshot) => {
        const liveItems: FoodItem[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            name: data.name,
            category: data.category,
            quantity: data.quantity,
            location: data.location,
            expiryDate: data.expiryDate,
            photoUri: data.photoUri || '',
          };
        });
        setItems(liveItems);
        setLoading(false);
        AsyncStorage.setItem(CACHE_KEY, JSON.stringify(liveItems)).catch((error) =>
          console.error('Failed to update cache:', error)
        );
      },
      (error) => {
        console.error('Firestore listener error:', error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  async function addItem(item: Omit<FoodItem, 'id'>) {
    if (!user) throw new Error('Must be logged in to add items');
    await addDoc(collection(db, 'items'), { ...item, ownerId: user.uid });
  }

  async function deleteItem(id: string) {
    await deleteDoc(doc(db, 'items', id));
  }

  return (
    <InventoryContext.Provider value={{ items, loading, addItem, deleteItem }}>
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used inside an InventoryProvider');
  }
  return context;
}