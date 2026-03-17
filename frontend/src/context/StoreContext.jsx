import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  addToCartApi,
  fetchCart,
  getSessionId,
  removeCartItemApi,
  trackEventApi,
  updateCartItemApi,
} from "@/lib/api";

const StoreContext = createContext(null);

const getOrCreateCartId = () => {
  const key = "arcloom-cart-id";
  const existing = localStorage.getItem(key);
  if (existing) return existing;
  const newId = `cart-${crypto.randomUUID()}`;
  localStorage.setItem(key, newId);
  return newId;
};

export const StoreProvider = ({ children }) => {
  const [cartId, setCartId] = useState("");
  const [cart, setCart] = useState({ items: [], subtotal: 0, total_items: 0 });
  const [loadingCart, setLoadingCart] = useState(false);

  useEffect(() => {
    setCartId(getOrCreateCartId());
  }, []);

  useEffect(() => {
    const loadCart = async () => {
      if (!cartId) return;
      setLoadingCart(true);
      try {
        const response = await fetchCart(cartId);
        setCart(response);
      } catch {
        toast.error("Could not load your cart.");
      } finally {
        setLoadingCart(false);
      }
    };
    loadCart();
  }, [cartId]);

  const addToCart = async (productId, quantity = 1) => {
    if (!cartId) return;
    try {
      const response = await addToCartApi(cartId, productId, quantity);
      setCart(response);
      await trackEventApi({
        session_id: getSessionId(),
        path: window.location.pathname,
        event_type: "add_to_cart",
        value: quantity,
      });
      toast.success("Added to cart");
    } catch {
      toast.error("Unable to add product to cart.");
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (!cartId) return;
    try {
      const response = await updateCartItemApi(cartId, productId, quantity);
      setCart(response);
    } catch {
      toast.error("Unable to update quantity.");
    }
  };

  const removeItem = async (productId) => {
    if (!cartId) return;
    try {
      const response = await removeCartItemApi(cartId, productId);
      setCart(response);
      toast.success("Item removed");
    } catch {
      toast.error("Unable to remove item.");
    }
  };

  const value = useMemo(
    () => ({
      cart,
      cartId,
      loadingCart,
      addToCart,
      updateQuantity,
      removeItem,
    }),
    [cart, cartId, loadingCart],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
};
