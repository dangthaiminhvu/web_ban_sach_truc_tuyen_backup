import React, { useState } from "react";
import { Box, Card, CardMedia, Chip, Typography } from "@mui/material";
import BookActionButtons from "../BookActionButtons/BookActionButtons.tsx";
import type { Book } from "../../../types/Book.ts";
import baseImage from "../../../assets/test_product.png";

const BookCard: React.FC<{ book: Book; onClick?: () => void }> = ({
  book,
  onClick,
}) => {
  const [hovered, setHovered] = useState(false);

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
            onAddToCart={() => console.log("Thêm vào giỏ")}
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
            minHeight: 36,
          }}
        >
          {book.title}
        </Typography>

        <Box
          sx={{
            mt: 0.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between", // chia đều 3 phần
          }}
        >
          {/* Giá cũ */}
          {book.oldPrice && book.oldPrice > book.price && (
            <Typography
              sx={{
                fontSize: 13,
                color: "text.secondary",
                textDecoration: "line-through",
              }}
            >
              {book.oldPrice.toLocaleString()}₫
            </Typography>
          )}

          {/* Giá hiện tại luôn hiển thị ở giữa */}
          <Typography
            sx={{
              fontSize: 15,
              fontWeight: 700,
              color: "primary.main",
            }}
          >
            {book.price.toLocaleString()}₫
          </Typography>

          {/* Chip giảm giá */}
          {book.discount && book.discount > 0 && (
            <Chip
              label={`${book.discount}%`}
              size="small"
              sx={{
                color: "#fff",
                backgroundColor: "#d32f2f",
                fontSize: 11,
                height: 18,
              }}
            />
          )}
        </Box>
      </Box>
    </Card>
  );
};

export default BookCard;
