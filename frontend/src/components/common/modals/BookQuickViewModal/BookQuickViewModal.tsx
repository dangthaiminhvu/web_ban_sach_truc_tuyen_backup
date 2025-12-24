import React, { useState, useEffect } from "react";
import {
  Dialog,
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
import { toast } from "react-toastify";
import { cartService } from "../../../../services/cartService";
import { useCart } from "../../../../contexts/CartContext";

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
  const [loading, setLoading] = useState(false);
  const { refreshCart } = useCart();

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

  // Handle navigation
  const handleViewDetail = () => {
    onClose();
    navigate(`/books/${book._id}`);
  };

  const handleAddToCart = async () => {
    if (!book) return;

    setLoading(true);
    try {
      // 1. Lấy Cart ID của người dùng (từ service của bạn)
      const cartId = await cartService.getMyCartId();

      if (!cartId) {
        toast.error("Không thể xác định giỏ hàng. Vui lòng đăng nhập lại!");
        return;
      }

      // 2. Gọi API thêm vào giỏ hàng
      const result = await cartService.addItem({
        cartId: cartId,
        bookId: book._id,
        quantity: quantity,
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
        onClose(); // Đóng modal sau khi thêm thành công
      } else {
        toast.error(result.message || "Có lỗi xảy ra khi thêm vào giỏ hàng.");
      }
    } catch (error) {
      console.error("Lỗi add to cart:", error);
      toast.error("Đã có lỗi xảy ra. Vui lòng thử lại!");
    } finally {
      setLoading(false);
      refreshCart();
    }
  };

  // Safe data
  const publisherName =
    book.publisher?.name || (book.publisherId as any)?.name || "NXB Giáo Dục";
  const productCode = book._id.substring(0, 10).toUpperCase();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={isMobile ? "xs" : "md"}
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "8px",
          overflow: "hidden",
          height: "auto",
          maxHeight: "95vh",
        },
      }}
    >
      {/* HEADER */}
      <Box
        sx={{
          bgcolor: "primary.main",
          color: "white",
          py: isMobile ? 1 : 1.5,
          px: isMobile ? 2 : 3,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="subtitle1" fontWeight={700}>
          THÔNG TIN SẢN PHẨM
        </Typography>
        <IconButton onClick={onClose} size="small" sx={{ color: "white" }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* CONTENT */}
      <Box sx={{ p: 0 }}>
        <Grid container>
          {/* CỘT TRÁI: ẢNH - Dùng size */}
          <Grid
            size={{ xs: 12, md: 5 }}
            sx={{
              p: 3,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRight: { md: "1px solid #eee" },
            }}
          >
            <Box sx={{ width: "100%" }}>
              <BookImageGallery images={allImages} />
            </Box>
          </Grid>

          {/* CỘT PHẢI: THÔNG TIN - Dùng size */}
          <Grid
            size={{ xs: 12, md: 7 }}
            sx={{
              p: 3,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }}
          >
            <Typography
              variant="h5"
              fontWeight={700}
              sx={{ mb: 1.5, color: "#333", fontSize: "1.4rem" }}
            >
              {book.title}
            </Typography>

            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
              <Typography variant="h5" fontWeight={700} color="primary.main">
                {book.price?.toLocaleString()}₫
              </Typography>
              {(book.oldPrice ?? 0) > 0 && (
                <Typography
                  variant="body1"
                  sx={{ textDecoration: "line-through", color: "#999" }}
                >
                  {book.oldPrice?.toLocaleString()}₫
                </Typography>
              )}
              <Chip
                label={`-${book.discount}%`}
                color="error"
                size="small"
                sx={{ fontWeight: "bold", height: 24 }}
              />
            </Box>

            <Typography
              variant="body2"
              sx={{
                mb: 2,
                color: "#666",
                display: "-webkit-box",
                WebkitLineClamp: 4,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                lineHeight: 1.6,
              }}
            >
              {book.description || "Chưa có mô tả."}
            </Typography>

            <Divider sx={{ mb: 2 }} />

            <Box sx={{ mb: 2, "& p": { fontSize: "0.9rem", mb: 0.5 } }}>
              <Typography>
                <strong>Nhà cung cấp:</strong> {publisherName}
              </Typography>
              <Typography>
                <strong>Mã sản phẩm:</strong> {productCode}
              </Typography>
            </Box>

            {/* CHỌN SỐ LƯỢNG & NÚT BẤM */}
            <Box sx={{ mt: 1 }}>
              <Typography
                variant="caption"
                fontWeight={700}
                sx={{ mb: 1, display: "block" }}
              >
                SỐ LƯỢNG
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 2,
                  alignItems: "center",
                }}
              >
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
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    size="small"
                  >
                    <RemoveIcon fontSize="small" />
                  </IconButton>
                  <InputBase
                    value={quantity}
                    readOnly
                    inputProps={{
                      style: { textAlign: "center", width: "40px" },
                    }}
                  />
                  <IconButton
                    onClick={() => setQuantity((q) => q + 1)}
                    size="small"
                  >
                    <AddIcon fontSize="small" />
                  </IconButton>
                </Box>

                <Button
                  variant="contained"
                  onClick={handleAddToCart}
                  disabled={loading}
                  startIcon={loading ? null : <AddIcon />}
                  sx={{
                    borderRadius: "4px",
                    px: 3,
                    height: 40,
                    textTransform: "none",
                    fontWeight: 700,
                  }}
                >
                  {loading ? "Đang xử lý..." : "Thêm vào giỏ"}
                </Button>

                <Button
                  onClick={handleViewDetail}
                  sx={{
                    color: "error.main",
                    fontWeight: 700,
                    textTransform: "none",
                  }}
                >
                  Xem chi tiết
                </Button>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Dialog>
  );
};

export default BookQuickViewModal;
