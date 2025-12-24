import { useState } from "react";
import {
  Box,
  IconButton,
  InputBase,
  Button,
} from "@mui/material";
import { Add, Remove } from "@mui/icons-material";
import { toast } from "react-toastify";
import { cartService } from "../../../services/cartService";
import { useCart } from "../../../contexts/CartContext";
import type { Book } from "../../../types/Book";

type Props = {
  book: Book;
  quantity: number;
  setQuantity: (value: number) => void;
};

export default function AddToCartSection({
  book,
  quantity,
  setQuantity,
}: Props) {
  const [loading, setLoading] = useState(false);
  const { refreshCart } = useCart();

  const handleAddToCart = async () => {
    if (!book) return;

    setLoading(true);
    try {
      // 1. Lấy cartId
      const cartId = await cartService.getMyCartId();

      if (!cartId) {
        toast.error("Vui lòng đăng nhập để thêm vào giỏ hàng!");
        return;
      }

      // 2. Gọi API thêm vào giỏ
      const result = await cartService.addItem({
        cartId,
        bookId: book._id,
        quantity,
        price: book.price || 0,
      });

      if (result.success) {
        toast.success(
          `Đã thêm ${quantity} cuốn "${book.title}" vào giỏ hàng!`,
          {
            position: "top-right",
            autoClose: 3000,
          }
        );
      } else {
        toast.error(result.message || "Có lỗi khi thêm vào giỏ hàng.");
      }
    } catch (error) {
      console.error("Lỗi handleAddToCart:", error);
      toast.error("Đã có lỗi xảy ra. Vui lòng thử lại!");
    } finally {
      setLoading(false);
      refreshCart();
    }
  };

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
      {/* Chọn số lượng */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          border: "1px solid #ddd",
          borderRadius: 1,
          height: 40,
        }}
      >
        <IconButton
          size="small"
          onClick={() => setQuantity(Math.max(1, quantity - 1))}
        >
          <Remove fontSize="small" />
        </IconButton>

        <InputBase
          value={quantity}
          readOnly
          inputProps={{
            style: { textAlign: "center", width: 40 },
          }}
        />

        <IconButton
          size="small"
          onClick={() => setQuantity(quantity + 1)}
        >
          <Add fontSize="small" />
        </IconButton>
      </Box>

      {/* Nút thêm vào giỏ */}
      <Button
        variant="contained"
        onClick={handleAddToCart}
        disabled={loading}
        startIcon={loading ? null : <Add />}
        sx={{
          borderRadius: 1,
          px: 3,
          height: 40,
          fontWeight: 700,
          textTransform: "none",
        }}
      >
        {loading ? "Đang xử lý..." : "Thêm vào giỏ"}
      </Button>
    </Box>
  );
}
