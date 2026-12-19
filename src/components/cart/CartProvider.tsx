"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  ReactNode,
} from "react";
import { STORE_CONFIG } from "@/config/store";

export interface CartItem {
  variant_id: string;
  product_id: string;
  product_name: string;
  product_slug: string;
  sku: string;
  size: string;
  color_name: string;
  image: string;
  unit_price_paise: number;
  quantity: number;
  max_stock: number;
  is_preorder: boolean;
}

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  itemCount: number;
  subtotalPaise: number;
  shippingFeePaise: number;
  amountToFreeShippingPaise: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
const STORAGE_KEY = "apparel_store_cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Load cart from localStorage on client mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setItems(JSON.parse(saved));
      }
    } catch {
      // Ignore corrupt storage
    }
    setHydrated(true);
  }, []);

  // Persist cart to localStorage whenever it changes
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated]);

  function addItem(newItem: Omit<CartItem, "quantity">, qty = 1) {
    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (i) => i.variant_id === newItem.variant_id
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        const nextQty = Math.min(
          updated[existingIndex].quantity + qty,
          newItem.max_stock
        );
        updated[existingIndex] = { ...updated[existingIndex], quantity: nextQty };
        return updated;
      }
      return [...prev, { ...newItem, quantity: Math.min(qty, newItem.max_stock) }];
    });
    setIsOpen(true);
  }

  function updateQuantity(variantId: string, quantity: number) {
    if (quantity <= 0) {
      removeItem(variantId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.variant_id === variantId
          ? { ...item, quantity: Math.min(quantity, item.max_stock) }
          : item
      )
    );
  }

  function removeItem(variantId: string) {
    setItems((prev) => prev.filter((item) => item.variant_id !== variantId));
  }

  function clearCart() {
    setItems([]);
  }

  const totals = useMemo(() => {
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotalPaise = items.reduce(
      (sum, i) => sum + i.unit_price_paise * i.quantity,
      0
    );
    const threshold = STORE_CONFIG.defaults.freeShippingThresholdPaise;
    const shippingFeePaise =
      subtotalPaise === 0 || subtotalPaise >= threshold
        ? 0
        : STORE_CONFIG.defaults.shippingFeePaise;
    const amountToFreeShippingPaise = Math.max(0, threshold - subtotalPaise);

    return {
      itemCount,
      subtotalPaise,
      shippingFeePaise,
      amountToFreeShippingPaise,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        ...totals,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside a CartProvider");
  }
  return ctx;
}