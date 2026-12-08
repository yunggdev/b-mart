import { getCart } from "./api";

export const loadCart = async (setCartCount) => {
  const token = localStorage.getItem("access_token");

  if (!token) {
    setCartCount(0);
    return;
  }

  try {
    const result = await getCart();
    const cartItems = result?.data || [];

    const total = cartItems.reduce(
      (sum, item) => sum + (Number(item.quantity) || 0),
      0
    );

    setCartCount(total);
  } catch (error) {
    console.error("Gagal mengambil data cart:", error);
    setCartCount(0);
  }
};