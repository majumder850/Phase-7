import React, { createContext, useState, useEffect, useContext } from "react";
import { toast } from "react-toastify";

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  const userId = "64f1b2c3e4d5a6b7c8d9e0f1";
  const API_URL = "https://e-commerce-back-end-rho.vercel.app/api/cart";

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/${userId}`);
      const result = await res.json();
      setCart(result.data?.cart?.items || []);
    } catch (error) {
      console.error("Error fetching cart:", error);
      toast.error("Failed to load cart.");
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId) => {
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, productId, quantity: 1 }),
      });
      const result = await res.json();
      setCart(result.data.cart.items);
      toast.success("Item added to cart!", {
        position: "bottom-right",
        autoClose: 2000,
      });
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast.error("Failed to add item to cart.");
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) return;

    try {
      const res = await fetch(API_URL, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, productId, quantity }),
      });

      const result = await res.json();
      setCart(result.data.cart.items);
      toast.info(`Item quantity updated to ${quantity}`, {
        position: "bottom-right",
        autoClose: 2000,
      });
    } catch (error) {
      console.error("Error updating quantity:", error);
      toast.error("Failed to update cart quantity.");
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const res = await fetch(`${API_URL}/${userId}/${productId}`, {
        method: "DELETE",
      });
      const result = await res.json();
      setCart(result.data.cart.items);
      toast.error("Item removed from cart.", {
        position: "bottom-right",
        autoClose: 2000,
      });
    } catch (error) {
      console.error("Error removing from cart:", error);
      toast.error("Failed to remove item from cart.");
    }
  };

  const clearCart = async () => {
    try {
      await fetch(`${API_URL}/${userId}`, {
        method: "DELETE",
      });
    } catch (error) {
      console.error("Error clearing cart on backend:", error);
    } finally {
      setCart([]);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
