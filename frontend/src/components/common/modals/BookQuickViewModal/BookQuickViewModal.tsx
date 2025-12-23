import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Typography,
  Box,
  Button,
  InputBase,
  Divider,
  useTheme,
  useMediaQuery,
  Chip,
  Grid,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import { useNavigate } from "react-router-dom";
import type { Book } from "../../../../types/Book";
import BookImageGallery from "../../BookDetail/BookImageGallery";

interface BookQuickViewModalProps {
  open: boolean;
  onClose: () => void;
  book: Book | null;
}

const BookQuickViewModal: React.FC<BookQuickViewModalProps> = ({
  open,
  onClose,
  book,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);

  // Reset số lượng mỗi khi mở modal
  useEffect(() => {
    setQuantity(1);
  }, [book]);

  if (!book) return null;

  // Tổng hợp ảnh
  const allImages = [
    book.coverImageUrl,
    ...(book.reviewImageUrls ?? []),
  ].filter((img): img is string => !!img);

  // Handle quantity
  const handleQuantityChange = (type: "increase" | "decrease") => {
    if (type === "decrease" && quantity > 1) {
      setQuantity((prev) => prev - 1);
    } else if (type === "increase") {
      setQuantity((prev) => prev + 1);
    }
  };

  // Handle navigation
  const handleViewDetail = () => {
    onClose();
    navigate(`/books/${book._id}`);
  };

  // Handle Add to cart
  const handleAddToCart = () => {
    alert(`Đã thêm ${quantity} cuốn "${book.title}" vào giỏ hàng!`);
    onClose();
  };

  // Safe data
  const publisherName =
    book.publisher?.name || (book.publisherId as any)?.name || "NXB Giáo Dục";
  const productCode = book._id.substring(0, 10).toUpperCase();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      scroll="body"
      PaperProps={{
        sx: {
          borderRadius: 1,
          overflow: "hidden",
        },
      }}
    >
      {/* --- HEADER --- */}
      <DialogTitle
        sx={{
          bgcolor: "primary.main",
          color: "white",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          position: "relative",
          py: 1.5,
          typography: "h6",
          textTransform: "uppercase",
          fontWeight: "bold",
        }}
      >
        THÔNG TIN SẢN PHẨM
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            position: "absolute",
            right: 8,
            top: "50%",
            transform: "translateY(-50%)",
            color: "white",
            "&:hover": { bgcolor: "rgba(255,255,255,0.2)" },
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      {/* --- CONTENT --- */}
      <DialogContent sx={{ p: 0 }}>
        {/* Container Grid */}
        <Grid container>
          {/* CỘT TRÁI: ẢNH */}
          <Grid
            size={{ xs: 12, md: 5 }}
            sx={{
              p: 3,
              borderRight: { md: "1px solid #eee" },
            }}
          >
            <BookImageGallery images={allImages} />
          </Grid>

          {/* CỘT PHẢI: THÔNG TIN  */}
          <Grid
            size={{ xs: 12, md: 7 }}
            sx={{
              p: 3,
              display: "flex",
              flexDirection: "column",
              height: "100%",
            }}
          >
            {/* Tên sách */}
            <Typography
              variant="h5"
              component="h2"
              sx={{
                fontWeight: 600,
                mb: 2,
                color: "#333",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {book.title}
            </Typography>

            {/* Giá */}
            <Box
              sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2.5 }}
            >
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 700,
                  color: "primary.main",
                  lineHeight: 1,
                }}
              >
                {book.price?.toLocaleString()}đ
              </Typography>

              {(book.oldPrice ?? 0) > 0 && (
                <Typography
                  variant="h6"
                  sx={{
                    textDecoration: "line-through",
                    color: "#999",
                    fontWeight: 400,
                  }}
                >
                  {book.oldPrice?.toLocaleString()}đ
                </Typography>
              )}

              {(book.discount ?? 0) > 0 && (
                <Chip
                  label={`-${book.discount}%`}
                  color="error"
                  size="small"
                  sx={{ fontWeight: "bold", height: 24 }}
                />
              )}
            </Box>

            {/* Mô tả */}
            <Typography
              variant="body1"
              sx={{
                mb: 2.5,
                color: "#555",
                textAlign: "justify",
                display: "-webkit-box",
                WebkitLineClamp: 7,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                textOverflow: "ellipsis",
                lineHeight: 1.6,
              }}
            >
              {book.description ||
                "Chưa có mô tả cho sản phẩm này. Vui lòng xem chi tiết để biết thêm thông tin."}
            </Typography>

            <Divider sx={{ my: 2 }} />

            {/* Thông tin bổ sung */}
            <Box sx={{ mb: 2.5, "& > p": { mb: 0.8 } }}>
              <Typography variant="body1">
                <strong>Nhà cung cấp:</strong> {publisherName}
              </Typography>
              <Typography variant="body1">
                <strong>Mã sản phẩm:</strong> {productCode}
              </Typography>
            </Box>

            {/* Chọn số lượng */}
            <Box sx={{ mb: 3 }}>
              <Typography sx={{ fontWeight: 600, mb: 1 }}>Số lượng</Typography>
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  border: "1px solid #ddd",
                  borderRadius: 1,
                }}
              >
                <IconButton
                  onClick={() => handleQuantityChange("decrease")}
                  disabled={quantity <= 1}
                  size="small"
                  sx={{ p: 1 }}
                >
                  <RemoveIcon fontSize="small" />
                </IconButton>
                <InputBase
                  value={quantity}
                  readOnly
                  inputProps={{
                    style: { textAlign: "center", width: "50px" },
                  }}
                  sx={{ fontWeight: 500 }}
                />
                <IconButton
                  onClick={() => handleQuantityChange("increase")}
                  size="small"
                  sx={{ p: 1 }}
                >
                  <AddIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>

            {/* Nút hành động (Được đẩy xuống đáy) */}
            <Box
              sx={{
                display: "flex",
                gap: 2,
                flexDirection: isMobile ? "column" : "row",
                alignItems: "center",
                marginTop: "auto", // [QUAN TRỌNG] Đẩy box này xuống cuối cùng
              }}
            >
              {/* Nút THÊM VÀO GIỎ */}
              <Button
                variant="outlined"
                onClick={handleAddToCart}
                startIcon={<AddIcon />}
                sx={{
                  borderColor: "primary.main",
                  color: "primary.main",
                  borderRadius: "25px",
                  padding: "10px 24px",
                  textTransform: "uppercase",
                  fontWeight: "bold",
                  fontSize: "1rem",
                  width: isMobile ? "100%" : "auto",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    borderColor: "primary.main",
                    backgroundColor: "primary.main",
                    color: "#fff",
                  },
                }}
              >
                Thêm vào giỏ
              </Button>

              <Box sx={{ display: "flex", alignItems: "center" }}>
                <Typography variant="body1" sx={{ mr: 1, color: "#666" }}>
                  hoặc
                </Typography>
                {/* Nút XEM CHI TIẾT */}
                <Button
                  variant="text"
                  onClick={handleViewDetail}
                  sx={{
                    color: "#d32f2f",
                    fontWeight: 700,
                    textTransform: "none",
                    fontSize: "1rem",
                    padding: "6px 12px",
                    "&:hover": {
                      backgroundColor: "rgba(211, 47, 47, 0.04)",
                      textDecoration: "underline",
                    },
                  }}
                >
                  Xem chi tiết
                </Button>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  );
};

export default BookQuickViewModal;
