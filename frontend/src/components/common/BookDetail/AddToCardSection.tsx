import { Box, IconButton, TextField, Button } from "@mui/material";
import { Add, Remove, ShoppingCart } from "@mui/icons-material";
import { cartService } from "../../../services/cartService";
import { useNavigate } from "react-router-dom";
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
  const navigate = useNavigate();

  const handleAddToCart = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        if (window.confirm("Bạn cần đăng nhập để mua hàng. Đăng nhập ngay?")) {
          navigate("/login");
        }
        return;
      }

      const cartId = await cartService.getMyCartId();
      if (!cartId) {
        alert("Lỗi: Không tìm thấy giỏ hàng.");
        return;
      }

      const finalPrice = book.price || 0;

      const result = await cartService.addItem({
        cartId,
        bookId: book._id,
        quantity,
        price: finalPrice,
      });

      if (result.success) {
      } else {
        alert("❌ Lỗi: " + result.message);
      }
    } catch (error) {
      console.error("Lỗi handleAddToCart:", error);
      alert("Có lỗi xảy ra.");
    }
  };

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 12 }}>
      {/* Bộ chọn số lượng */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          border: "1px solid #ddd",
          borderRadius: 1,
        }}
      >
        <IconButton onClick={() => setQuantity(Math.max(1, quantity - 1))}>
          <Remove />
        </IconButton>
        <TextField
          value={quantity}
          onChange={(e) =>
            setQuantity(Math.max(1, parseInt(e.target.value) || 1))
          }
          size="small"
          sx={{ width: 60, "& input": { textAlign: "center" } }}
        />
        <IconButton onClick={() => setQuantity(quantity + 1)}>
          <Add />
        </IconButton>
      </Box>

      {/* Nút thêm vào giỏ */}
      <Button
        variant="contained"
        startIcon={<ShoppingCart fontSize="small" />}
        sx={{
          bgcolor: "#27ae60",
          fontSize: "0.9rem",
          px: 12.0,
          py: 1.2,
          borderRadius: 2,
          textTransform: "none",
          "&:hover": { bgcolor: "#219653" },
        }}
        onClick={handleAddToCart}
      >
        Thêm vào giỏ
      </Button>
    </Box>
  );
}
