import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";

const FavoritesContext = createContext();

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);

  // kai keičiasi user — perkrauti favorites iš serverio
  const loadFavorites = () => {
    if (user) {
      fetch("http://localhost:3000/api/favorites", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
        .then((res) => res.json())
        .then((data) => setFavorites(data))
        .catch((err) => {
          console.error("Klaida gaunant favorites:", err);
          setFavorites([]);
        });
    } else {
      setFavorites([]);
    }
  };

  useEffect(() => {
    loadFavorites();
  }, [user]);

  const addFavorite = (productId) => {
    fetch("http://localhost:3000/api/favorites", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ productId }),
    })
      .then((res) => res.json())
      .then(() => {
        // po pridėjimo — persikrauti
        loadFavorites();
      })
      .catch((err) => {
        console.error("Klaida pridedant favorite:", err);
      });
  };

  const removeFavorite = (productId) => {
    fetch(`http://localhost:3000/api/favorites/${productId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then((res) => res.json())
      .then(() => {
        // po šalinimo — persikrauti
        loadFavorites();
      })
      .catch((err) => {
        console.error("Klaida šalinant favorite:", err);
      });
  };

  const isFavorite = (productId) => {
    return favorites.some((item) => item.id === productId);
  };

  return (
    <FavoritesContext.Provider
      value={{ favorites, addFavorite, removeFavorite, isFavorite }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  return useContext(FavoritesContext);
}
