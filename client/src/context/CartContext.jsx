import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);

  const fetchCart = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const res = await fetch("http://localhost:3000/api/cart", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setCart(data);
      } catch (err) {
        console.error("Krepšelio klaida:", err);
      }
    } else {
      setCart([]);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const value = {
    cart,
    setCart,
    fetchCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
