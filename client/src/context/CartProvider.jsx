import { useState } from "react";
import CartContext from "./CartState";

function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  const addToCart = (product) => {
    setItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.id === product.id && item.marketId === product.marketId,
      );

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === product.id && item.marketId === product.marketId
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [...currentItems, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId, marketId) => {
    setItems((currentItems) =>
      currentItems.filter(
        (item) => item.id !== productId || item.marketId !== marketId,
      ),
    );
  };

  return (
    <CartContext.Provider
      value={{ items, itemCount, addToCart, removeFromCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export default CartProvider;
