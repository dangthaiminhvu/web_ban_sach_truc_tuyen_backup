import React, { useState } from "react";
import { Box, Card, CardMedia, Chip, Typography } from "@mui/material";
import BookActionButtons from "../BookActionButtons/BookActionButtons.tsx";
import type { Book } from "../../../types/Book.ts";
import baseImage from "../../../assets/test_product.png";
import { cartService } from "../../../services/cartService";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../../contexts/CartContext.tsx";
import BookQuickViewModal from "../modals/BookQuickViewModal/BookQuickViewModal.tsx";

const BookCard: React.FC<{ book: Book; onClick?: () => void }> = ({
  book,
  onClick,
}) => {
  const [hovered, setHovered] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const { refreshCart, setCartOpen } = useCart();
  const navigate = useNavigate();

  // --- Logic thêm giỏ hàng (Giữ nguyên) ---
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
        // Có thể dùng thông báo nhẹ nhàng hơn alert nếu bạn muốn
        alert("Lỗi: Không tìm thấy giỏ hàng.");
        return;
      }

      const finalPrice = book.price || 0;
      const result = await cartService.addItem({
        cartId: cartId,
        bookId: book._id,
        quantity: 1,
        price: finalPrice,
      });

      if (result.success) {
        refreshCart(); // Cập nhật số lượng trên Badge của Header
        setHovered(false);

        setCartOpen(true);
      } else {
        alert("❌ Lỗi: " + result.message);
      }
    } catch (error: any) {
      console.error("Lỗi handleAddToCart:", error);
      alert("Có lỗi xảy ra.");
    }
  };

  const handleViewDetail = () => {
    navigate(`/books/${book._id}`);
  };

  const handlePreview = () => {
    if (book) {
      setHovered(false);
      setQuickViewOpen(true);
    }
  };

  return (
    <>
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
        {/* --- KHUNG CHỨA VUÔNG (QUAN TRỌNG) --- */}
        <Box
          sx={{
            position: "relative",
            width: "100%",
            paddingTop: "100%", // Tạo khung vuông tỉ lệ 1:1
            overflow: "hidden",
          }}
        >
          {/* --- LAYER 1: ẢNH SẢN PHẨM --- 
              Nó được ghim chặt vào 4 góc (inset: 0), không ai đẩy nó được.
          */}
          <Box
            sx={{
              position: "absolute",
              inset: 0, // Top, Right, Bottom, Left đều bằng 0
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              p: 2, // Padding 16px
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
                transition: "transform 0.4s ease",
                transform: hovered ? "scale(1.1)" : "scale(1)",
                display: "block",
              }}
            />
          </Box>

          {/* --- LAYER 2: LỚP PHỦ MỜ --- 
              Nằm đè lên ảnh
          */}
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              backgroundColor: hovered
                ? "rgba(255,255,255,0.4)"
                : "transparent",
              transition: "background-color 0.3s ease",
              pointerEvents: "none",
            }}
          />

          {/* --- LAYER 3: BỘ NÚT ACTION --- 
              Nằm đè lên trên cùng, ghim vào đáy.
          */}
          <Box
            sx={{
              position: "absolute",
              bottom: "10%", // Cách đáy 10%
              left: 0,
              width: "100%", // Chiếm toàn bộ chiều ngang để căn giữa
              zIndex: 10, // Luôn nổi lên trên
              pointerEvents: hovered ? "auto" : "none",
            }}
          >
            <BookActionButtons
              className={hovered ? "show" : ""}
              onViewDetail={handleViewDetail}
              onPreview={handlePreview}
              onAddToCart={handleAddToCart}
            />
          </Box>
        </Box>

        {/* --- Thông tin sản phẩm --- */}
        <Box sx={{ p: 1.2 }}>
          {/* ... Giữ nguyên phần hiển thị Tên và Giá ... */}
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

      <BookQuickViewModal
        open={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
        book={book}
      />
    </>
  );
};

export default BookCard;
