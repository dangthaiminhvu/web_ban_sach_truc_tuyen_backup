import { Box, Typography, Rating, Chip } from "@mui/material";
import { useState } from "react";
import AddToCartSection from "./AddToCardSection";
import type { Book } from "../../../types/Book";

type Props = {
  book: Book;
};

export default function BookInfoPanel({ book }: Props) {
  const [quantity, setQuantity] = useState(1);

  // Lấy tên tác giả hợp lệ
  const authorName =
    book.author?.fullName ||
    `${book.author?.firstName ?? ""} ${book.author?.lastName ?? ""}`.trim();

  return (
    <Box
      sx={{
        p: 4,
        bgcolor: "white",
        borderRadius: 2,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        border: "none",
        boxShadow: "none",
      }}
    >
      {/* TITLE */}
      <Typography variant="h4" fontWeight="bold" color="#2c3e50" mb={2}>
        {book.title}
      </Typography>

      {/* RATING & SOLD */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
        <Rating value={book.averageRating} readOnly precision={0.1} />
        <Typography variant="body1" color="text.secondary">
          (
          {book.soldCount !== undefined && book.soldCount !== null
            ? book.soldCount
            : 0}{" "}
          lượt bán)
        </Typography>
      </Box>

      {/* PRICE BLOCK */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h3"
          color="#e74c3c"
          fontWeight="bold"
          component="span"
        >
          {book.price?.toLocaleString()}đ
        </Typography>

        {book.oldPrice ? (
          <Typography
            variant="h5"
            color="text.secondary"
            sx={{ textDecoration: "line-through", ml: 2 }}
            component="span"
          >
            {book.oldPrice.toLocaleString()}đ
          </Typography>
        ) : null}

        {book.discount ? (
          <Chip
            label={`Giảm ${book.discount}%`}
            color="error"
            size="medium"
            sx={{ ml: 2, fontWeight: "bold" }}
          />
        ) : null}
      </Box>

      {/* BOOK SPECS */}
      <Box sx={{ lineHeight: 2.2, mb: 4, flexGrow: 1 }}>
        <Typography>
          <strong>Ngôn ngữ:</strong> {book.language}
        </Typography>

        <Typography>
          <strong>Kích thước:</strong> {book.size}
        </Typography>

        <Typography>
          <strong>Số trang:</strong> {book.pageNumber}
        </Typography>

        <Typography>
          <strong>Khối lượng:</strong> {book.weight}g
        </Typography>

        {authorName && (
          <Typography>
            <strong>Tác giả:</strong> {authorName}
          </Typography>
        )}

        {book.publisher?.name && (
          <Typography>
            <strong>Nhà xuất bản:</strong> {book.publisher.name}
          </Typography>
        )}
      </Box>

      {/* ADD TO CART */}
      <AddToCartSection
        book={book}
        quantity={quantity}
        setQuantity={setQuantity}
      />

      {/* SERVICES */}
      <Box sx={{ color: "#555", fontSize: "0.95rem", lineHeight: 2, mt: 4 }}>
        <Typography fontWeight="bold" mb={1}>
          Dịch vụ & Khuyến mãi
        </Typography>
        <Typography>• Đổi trả trong 10 ngày</Typography>
        <Typography>• Tặng bookmark xinh</Typography>
        <Typography>• Freeship từ 500k</Typography>
      </Box>
    </Box>
  );
}
