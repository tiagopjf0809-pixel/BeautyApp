import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "../api";

export type VanityItem = {
  id: string;
  image_url?: string;
  image_base64?: string;
  brand?: string;
  product_name: string;
  category: string;
  shade?: string;
  attributes?: any;
  created_at: string;
};

type VanityContextValue = {
  items: VanityItem[];
  loading: boolean;
  refresh: () => Promise<void>;
  addItem: (item: VanityItem) => void;
  removeItem: (id: string) => Promise<void>;
  getUserInventory: () => VanityItem[];
};

const VanityContext = createContext<VanityContextValue>({
  items: [],
  loading: false,
  refresh: async () => {},
  addItem: () => {},
  removeItem: async () => {},
  getUserInventory: () => [],
});

export function VanityProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<VanityItem[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/vanity");
      setItems(res.data.items ?? []);
    } catch {
      // silently fail — keep existing items in state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addItem = useCallback((item: VanityItem) => {
    setItems((prev) => [item, ...prev]);
  }, []);

  const removeItem = useCallback(async (id: string) => {
    await api.delete(`/api/vanity/${id}`);
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const getUserInventory = useCallback(() => items, [items]);

  return (
    <VanityContext.Provider value={{ items, loading, refresh, addItem, removeItem, getUserInventory }}>
      {children}
    </VanityContext.Provider>
  );
}

export function useVanity() {
  return useContext(VanityContext);
}
