import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { cartService } from "../services/cartService";

interface CartContextType {
  cartCount: number;
  refreshCart: () => void; // Hàm này để gọi khi bấm "Thêm vào giỏ"
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType>({
  cartCount: 0,
  refreshCart: () => {},
  isCartOpen: false,
  setCartOpen: () => {},
});

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [cartCount, setCartCount] = useState<number>(0);
  const [currentUser, setCurrentUser] = useState<any>(null); // Quản lý user nội bộ hoặc lấy từ AuthContext nếu có
  const [isCartOpen, setCartOpen] = useState(false);

  // Lấy user hiện tại (để biết có nên fetch cart không)
  useEffect(() => {
    const user = localStorage.getItem("user");
    if (user) {
      setCurrentUser(JSON.parse(user));
    }
  }, []);

  // Hàm fetch dữ liệu giỏ hàng
  const fetchCartCount = useCallback(async () => {
    if (!currentUser) {
      setCartCount(0);
      return;
    }

    try {
      const res = await cartService.getMe();
      if (res.success && res.data) {
        const productList = res.data.items || [];
        const total = productList.reduce(
          (sum: number, item: any) => sum + (item.quantity || 0),
          0
        );
        setCartCount(total);
      }
    } catch (error) {
      console.error("Lỗi cập nhật giỏ hàng:", error);
    }
  }, [currentUser]);

  // Fetch lần đầu khi user thay đổi
  useEffect(() => {
    fetchCartCount();
  }, [fetchCartCount]);

  return (
    <CartContext.Provider
      value={{
        cartCount,
        refreshCart: fetchCartCount,
        isCartOpen,
        setCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
