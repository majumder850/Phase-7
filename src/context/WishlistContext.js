import React, { createContext, useState, useEffect, useContext } from "react";
import { toast } from "react-toastify";

const WishlistContext = createContext();

export const useWishlist = () => useContext(WishlistContext);

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  // Using a dummy user ID for now. Will replace it after implementing login.
  const userId = "64f1b2c3e4d5a6b7c8d9e0f1";
  const API_URL = "https://e-commerce-back-end-rho.vercel.app/api/wishlist";

  // Loading wishlist once when the app starts
  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/${userId}`);
      const result = await res.json();
      // Store only the products array in state
      setWishlist(result.data?.wishlist?.products || []);
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      toast.error("Failed to load wishlist.");
    } finally {
      setLoading(false);
    }
  };

  const addToWishlist = async (productId) => {
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, productId }),
      });
      const result = await res.json();

      // Update state with the latest wishlist returned by the backend
      setWishlist(result.data.wishlist.products);

      toast.success("Item added to wishlist!", {
        position: "bottom-right",
        autoClose: 2000,
      });
    } catch (error) {
      console.error("Error adding to wishlist:", error);
      toast.error("Failed to add item to wishlist.");
    }
  };

  const removeFromWishlist = async (productId) => {
    try {
      const res = await fetch(`${API_URL}/${userId}/${productId}`, {
        method: "DELETE",
      });
      const result = await res.json();

      // Update state after removing the product
      setWishlist(result.data.wishlist.products);

      // Added removal toast
      toast.info("Item removed from wishlist.", {
        position: "bottom-right",
        autoClose: 2000,
      });
    } catch (error) {
      console.error("Error removing from wishlist:", error);
      toast.error("Failed to remove item from wishlist.");
    }
  };

  return (
    <WishlistContext.Provider
      value={{ wishlist, loading, addToWishlist, removeFromWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
};
