import React, { useState } from "react";
import { Box, Card, CardMedia, Chip, Typography } from "@mui/material";
import BookActionButtons from "../BookActionButtons/BookActionButtons.tsx";
import type { Book } from "../../../types/Book.ts";
import baseImage from "../../../assets/test_product.png";
// [NEW] Import Service
import { cartService } from "../../../services/cartService";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../../contexts/CartContext.tsx";

const BookCard: React.FC<{ book: Book; onClick?: () => void }> = ({
  book,
  onClick,
}) => {
  const [hovered, setHovered] = useState(false);
  const { refreshCart } = useCart();

  // Logic xử lý thêm giỏ hàng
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

      // book.price có thể undefined, fallback về 0
      const finalPrice = book.price || 0;

      const result = await cartService.addItem({
        cartId: cartId,
        bookId: book._id,
        quantity: 1,
        price: finalPrice,
      });

      if (result.success) {
        alert("✅ Đã thêm sản phẩm vào giỏ!");
        refreshCart();
      } else {
        alert("❌ Lỗi: " + result.message);
      }
    } catch (error: any) {
      console.error("Lỗi handleAddToCart:", error);
      alert("Có lỗi xảy ra.");
    }
  };
  // --------------------------------

  return (
    <Card
      sx={{
        position: "relative",
        overflow: "hidden",
        boxShadow: "none",
        background: "transparent",
        cursor: "pointer",
      }}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* --- Ảnh sản phẩm --- */}
      <Box
        sx={{
          width: "100%",
          aspectRatio: "1 / 1",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <CardMedia
          component="img"
          image={book.coverImageUrl || baseImage}
          alt={book.title}
          sx={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            transition: "all 0.3s ease",
            padding: hovered ? "5%" : "10%",
          }}
        />

        {/* --- Bộ nút hiển thị khi hover --- */}
        <Box
          sx={{
            position: "absolute",
            left: "50%",
            bottom: hovered ? "12%" : "-20%",
            transform: "translate(-50%, 50%)",
            opacity: hovered ? 1 : 0,
            transition: "all 0.4s ease",
            zIndex: 3,
            pointerEvents: hovered ? "auto" : "none",
          }}
        >
          <BookActionButtons
            className={hovered ? "show" : ""}
            onViewDetail={() => console.log("Xem chi tiết")}
            onPreview={() => console.log("Xem nhanh")}
            // [NEW] GẮN HÀM XỬ LÝ VÀO ĐÂY
            onAddToCart={handleAddToCart}
          />
        </Box>
      </Box>

      {/* --- Lớp phủ trắng mờ toàn card --- */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          backgroundColor: hovered ? "rgba(255,255,255,0.5)" : "transparent",
          transition: "background-color 0.3s ease",
          zIndex: 2, // < 3 để nút nổi lên trên
          pointerEvents: "none", // cho phép click xuyên qua nếu cần
        }}
      />

      {/* --- Thông tin sản phẩm --- */}
      <Box sx={{ p: 1.2 }}>
        <Typography
          variant="body2"
          sx={{
            color: "#222",
            fontWeight: 500,
            fontSize: 14,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            textOverflow: "ellipsis",
            minHeight: 38,
            lineHeight: 1.3,
          }}
        >
          {book.title}
        </Typography>

        {/* --- Thông tin giá --- */}
        <Box
          sx={{
            mt: 0.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {(() => {
            const oldPrice = book.oldPrice ?? 0;
            const discount = book.discount ?? 0;
            const hasOldPrice = oldPrice > book.price && oldPrice > 0;
            const hasDiscount = discount > 0;

            if (hasOldPrice && hasDiscount) {
              return (
                <>
                  <Typography
                    sx={{
                      fontSize: 13,
                      color: "text.secondary",
                      textDecoration: "line-through",
                    }}
                  >
                    {oldPrice.toLocaleString()}₫
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: "primary.main",
                    }}
                  >
                    {book.price > 0
                      ? `${book.price.toLocaleString()}₫`
                      : "Miễn phí"}
                  </Typography>
                  <Chip
                    label={`-${discount}%`}
                    size="small"
                    sx={{
                      color: "#fff",
                      backgroundColor: "#d32f2f",
                      fontSize: 11,
                      height: 18,
                    }}
                  />
                </>
              );
            } else if (hasOldPrice) {
              return (
                <>
                  <Typography
                    sx={{
                      fontSize: 13,
                      color: "text.secondary",
                      textDecoration: "line-through",
                    }}
                  >
                    {oldPrice.toLocaleString()}₫
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: "primary.main",
                    }}
                  >
                    {book.price > 0
                      ? `${book.price.toLocaleString()}₫`
                      : "Miễn phí"}
                  </Typography>
                </>
              );
            } else if (hasDiscount) {
              return (
                <>
                  <Typography
                    sx={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: "primary.main",
                    }}
                  >
                    {book.price > 0
                      ? `${book.price.toLocaleString()}₫`
                      : "Miễn phí"}
                  </Typography>
                  <Chip
                    label={`-${discount}%`}
                    size="small"
                    sx={{
                      color: "#fff",
                      backgroundColor: "#d32f2f",
                      fontSize: 11,
                      height: 18,
                    }}
                  />
                </>
              );
            } else {
              return (
                <Typography
                  sx={{
                    fontSize: 15,
                    fontWeight: 700,
                    color: "primary.main",
                    width: "100%",
                    textAlign: "center",
                  }}
                >
                  {book.price > 0
                    ? `${book.price.toLocaleString()}₫`
                    : "Miễn phí"}
                </Typography>
              );
            }
          })()}
        </Box>
      </Box>
    </Card>
  );
};

export default BookCard;
