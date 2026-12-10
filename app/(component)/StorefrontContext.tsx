"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@clerk/nextjs";
import {
  AddProductToCart,
  GetCartProduct,
  RemoveProductFromCart,
} from "@/app/fetchers/cart/fetchGetFromCard";
import { updateQuantity } from "@/app/fetchers/cart/fetchUpadatequantity";
import {
  addFavoriteProduct,
  getFavoriteProduct,
  removeFavoriteProduct,
} from "@/app/fetchers/favorite/fetchFavoriteProduct";
import { getProduct } from "@/app/fetchers/product/fetchgetproduct";
import type { Product } from "@/lib/types/product";
import CartDrawer from "@/app/(component)/CartDrawer";
import CartToast from "@/app/(component)/CartToast";

export type StorefrontProduct = Product & {
  unavailable?: boolean;
  in_stock?: boolean;
  stock?: number | null;
};
type CartRow = { product_id: number; quantity: number };
type FavoriteRow = { product_id: number };

type StorefrontContextValue = {
  bagCount: number;
  bagItems: StorefrontProduct[];
  catalogProducts: StorefrontProduct[];
  catalogLoading: boolean;
  catalogError: string | null;
  bagLoading: boolean;
  bagError: string | null;
  bagActionError: string | null;
  savingProductIds: Set<number>;
  isBagOpen: boolean;
  favoriteProductIds: Set<number>;
  favoriteCount: number;
  favoritesLoading: boolean;
  favoritesError: string | null;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  openBag: () => void;
  closeBag: () => void;
  refreshBag: () => Promise<void>;
  refreshFavorites: () => Promise<void>;
  addToBag: (product: Product, quantity?: number) => Promise<void>;
  updateBagItemQuantity: (productId: number, quantity: number) => void;
  removeBagItem: (productId: number) => Promise<void>;
  restoreBagItem: (product: Product, quantity: number) => Promise<void>;
  toggleFavorite: (productId: number, nextFavorite: boolean) => Promise<void>;
  setFavoriteLocal: (productId: number, favorite: boolean) => void;
  removingProductIds: Set<number>;
  notifyAddedToBag: (productName: string) => void;
};

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

function joinCartRows(rows: CartRow[], products: Product[]): StorefrontProduct[] {
  const productsById = new Map(products.map((product) => [product.id, product]));
  return rows.map(({ product_id, quantity }) => {
    const product = productsById.get(product_id);
    return product
      ? { ...product, quantity }
      : {
          id: product_id,
          name: "No longer available",
          price: 0,
          description: "This chocolate is no longer in the collection.",
          category_id: null,
          Category: null,
          image_url: null,
          quantity,
          unavailable: true,
        };
  });
}

export function StorefrontProvider({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth();
  const [bagItems, setBagItems] = useState<StorefrontProduct[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<StorefrontProduct[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [bagLoading, setBagLoading] = useState(false);
  const [bagError, setBagError] = useState<string | null>(null);
  const [bagActionError, setBagActionError] = useState<string | null>(null);
  const [savingProductIds, setSavingProductIds] = useState<Set<number>>(new Set());
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [favoriteProductIds, setFavoriteProductIds] = useState<Set<number>>(new Set());
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  const [favoritesError, setFavoritesError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [toastProductName, setToastProductName] = useState<string | null>(null);
  const [removingProductIds, setRemovingProductIds] = useState<Set<number>>(new Set());
  const quantityTimers = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  const quantityOriginals = useRef(new Map<number, number>());

  const visibleBagItems = isSignedIn ? bagItems : [];
  const bagCount = visibleBagItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const favoriteCount = isSignedIn ? favoriteProductIds.size : 0;

  const refreshBag = useCallback(async () => {
    if (!isLoaded || !isSignedIn) {
      setBagItems([]);
      setBagLoading(false);
      setCatalogProducts([]);
      if (isLoaded) setCatalogLoading(false);
      return;
    }
    setBagLoading(true);
    setBagError(null);
    try {
      setCatalogLoading(true);
      setCatalogError(null);
      const [rows, products] = await Promise.all([
        GetCartProduct() as Promise<CartRow[]>,
        getProduct(),
      ]);
      setCatalogProducts(products);
      setCatalogError(null);
      setBagItems(joinCartRows(rows, products));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not load your bag.";
      setBagError(message);
      setCatalogError(message);
    } finally {
      setBagLoading(false);
      setCatalogLoading(false);
    }
  }, [isLoaded, isSignedIn]);

  const refreshFavorites = useCallback(async () => {
    if (!isLoaded || !isSignedIn) {
      setFavoriteProductIds(new Set());
      setFavoritesLoading(false);
      setFavoritesError(null);
      return;
    }
    setFavoritesLoading(true);
    setFavoritesError(null);
    try {
      const favorites: FavoriteRow[] = await getFavoriteProduct();
      setFavoriteProductIds(new Set(favorites.map(({ product_id }) => product_id)));
    } catch (err) {
      setFavoritesError(err instanceof Error ? err.message : "Could not load your wishlist.");
      throw err;
    } finally {
      setFavoritesLoading(false);
    }
  }, [isLoaded, isSignedIn]);

  useEffect(() => {
    if (!isLoaded) return;
    const timer = setTimeout(() => {
      void refreshBag();
      void refreshFavorites().catch(() => undefined);
    }, 0);
    return () => clearTimeout(timer);
  }, [isLoaded, isSignedIn, refreshBag, refreshFavorites]);

  useEffect(() => {
    const timers = quantityTimers.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const notifyAddedToBag = useCallback((productName: string) => setToastProductName(productName), []);
  const dismissToast = useCallback(() => setToastProductName(null), []);

  const addToBag = useCallback(async (product: Product, quantity = 1) => {
    await AddProductToCart(product.id, quantity);
    setBagItems((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) return current.map((item) => item.id === product.id
        ? { ...item, quantity: Number(item.quantity || 0) + quantity }
        : item);
      return [...current, { ...product, quantity }];
    });
    setToastProductName(product.name);
  }, []);

  const updateBagItemQuantity = useCallback((productId: number, quantity: number) => {
    if (quantity < 1) return;
    setBagItems((current) => {
      const item = current.find((entry) => entry.id === productId);
      if (item && !quantityOriginals.current.has(productId)) {
        quantityOriginals.current.set(productId, item.quantity);
      }
      return current.map((entry) => entry.id === productId ? { ...entry, quantity } : entry);
    });
    setBagActionError(null);
    setSavingProductIds((current) => new Set(current).add(productId));
    const oldTimer = quantityTimers.current.get(productId);
    if (oldTimer) clearTimeout(oldTimer);
    quantityTimers.current.set(productId, setTimeout(async () => {
      try {
        await updateQuantity({ product_id: productId, account_id: 0, quantity });
        quantityOriginals.current.delete(productId);
      } catch (err) {
        const restoreQuantity = quantityOriginals.current.get(productId);
        if (restoreQuantity !== undefined) setBagItems((current) => current.map((entry) =>
          entry.id === productId ? { ...entry, quantity: restoreQuantity } : entry));
        setBagActionError(err instanceof Error ? err.message : "Failed to update quantity.");
      } finally {
        quantityOriginals.current.delete(productId);
        quantityTimers.current.delete(productId);
        setSavingProductIds((current) => {
          const next = new Set(current);
          next.delete(productId);
          return next;
        });
      }
    }, 450));
  }, []);

  const removeBagItem = useCallback(async (productId: number) => {
    const timer = quantityTimers.current.get(productId);
    if (timer) clearTimeout(timer);
    quantityTimers.current.delete(productId);
    quantityOriginals.current.delete(productId);
    setRemovingProductIds((current) => new Set(current).add(productId));
    setBagActionError(null);
    try {
      await RemoveProductFromCart(productId);
      setBagItems((current) => current.filter((item) => item.id !== productId));
    } catch (err) {
      setBagActionError(err instanceof Error ? err.message : "Failed to remove item from bag.");
      throw err;
    } finally {
      setRemovingProductIds((current) => {
        const next = new Set(current);
        next.delete(productId);
        return next;
      });
    }
  }, []);

  const restoreBagItem = useCallback(async (product: Product, quantity: number) => {
    await AddProductToCart(product.id, quantity);
    setBagItems((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) return current.map((item) => item.id === product.id ? { ...item, quantity } : item);
      return [...current, { ...product, quantity }];
    });
  }, []);

  const setFavoriteLocal = useCallback((productId: number, favorite: boolean) => {
    setFavoriteProductIds((current) => {
      const next = new Set(current);
      if (favorite) next.add(productId);
      else next.delete(productId);
      return next;
    });
  }, []);

  const toggleFavorite = useCallback(async (productId: number, nextFavorite: boolean) => {
    const wasFavorite = favoriteProductIds.has(productId);
    setFavoriteLocal(productId, nextFavorite);
    try {
      if (nextFavorite) await addFavoriteProduct(productId);
      else await removeFavoriteProduct(productId);
    } catch (err) {
      setFavoriteLocal(productId, wasFavorite);
      throw err;
    }
  }, [favoriteProductIds, setFavoriteLocal]);

  const openBag = useCallback(() => {
    setIsBagOpen(true);
    if (isSignedIn) void refreshBag();
  }, [isSignedIn, refreshBag]);
  const closeBag = useCallback(() => setIsBagOpen(false), []);

  return (
    <StorefrontContext.Provider value={{
      bagCount, bagItems: visibleBagItems, bagLoading, bagError, bagActionError,
      catalogProducts, catalogLoading, catalogError,
      savingProductIds, isBagOpen, favoriteProductIds, favoriteCount, favoritesLoading, favoritesError,
      searchQuery, setSearchQuery, openBag, closeBag, refreshBag, refreshFavorites,
      addToBag, updateBagItemQuantity, removeBagItem, restoreBagItem, toggleFavorite,
      setFavoriteLocal, removingProductIds, notifyAddedToBag,
    }}>
      {children}
      <CartDrawer />
      <CartToast productName={toastProductName} onDismiss={dismissToast} onOpenBag={openBag} />
    </StorefrontContext.Provider>
  );
}

export function useStorefront() {
  const ctx = useContext(StorefrontContext);
  if (!ctx) throw new Error("useStorefront must be used inside StorefrontProvider");
  return ctx;
}
