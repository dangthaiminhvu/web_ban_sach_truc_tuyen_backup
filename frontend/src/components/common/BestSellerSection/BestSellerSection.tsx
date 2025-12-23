import React, { useEffect, useState } from "react";
import { Typography, Box, Grid, Container, Divider } from "@mui/material";
import type { Book } from "../../../types/Book";
import DecayCarousel from "../DecayCarousel/DecayCarousel";
import "./BestSellerSection.css";
import { cartService } from "../../../services/cartService";
import { useNavigate } from "react-router-dom";
import BookQuickViewModal from "../modals/BookQuickViewModal/BookQuickViewModal";
import { useCart } from "../../../contexts/CartContext";

interface CarouselItem {
  image: string;
  title?: string;
  book: Book;
}

interface BestSellerSectionProps {
  title: string;
  books: Book[];
}

const BestSellerSection: React.FC<BestSellerSectionProps> = ({
  title,
  books,
}) => {
  const [activeBook, setActiveBook] = useState<Book | null>(books[0] || null);
  const navigate = useNavigate();
  const { refreshCart, setCartOpen } = useCart();

  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const DESCRIPTION_LINES = 10;
  const DESCRIPTION_LINE_HEIGHT = 1.6;

  const handleSlideChange = (swiper: any) => {
    setActiveBook(books[swiper.realIndex] || null);
  };

  useEffect(() => {
    if (books.length > 0) setActiveBook(books[0]);
  }, [books]);

  const carouselItems: CarouselItem[] = books.map((book) => ({
    image: book.coverImageUrl || "https://picsum.photos/300/400",
    book,
  }));

  const containerPadding = { xs: 2, sm: 3, md: 3, lg: 3 };

  const handleAddToCart = async () => {
    if (!activeBook) return;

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

      const finalPrice = activeBook.price || 0;

      const result = await cartService.addItem({
        cartId,
        bookId: activeBook._id,
        quantity: 1,
        price: finalPrice,
      });

      if (result.success) {
        refreshCart(); // Cập nhật số lượng Badge trên Header

        // CẬP NHẬT Ở ĐÂY: Mở Mini Cart Drawer từ bên trái
        setCartOpen(true);
      } else {
        alert("❌ Lỗi: " + result.message);
      }
    } catch (err) {
      console.error(err);
      alert("Có lỗi xảy ra khi thêm vào giỏ hàng.");
    }
  };

  const handleViewDetail = () => {
    if (activeBook) {
      navigate(`/books/${activeBook._id}`);
    }
  };

  const handlePreview = () => {
    if (activeBook) {
      setQuickViewOpen(true);
    }
  };

  return (
    <Box sx={{ width: "100%" }}>
      <Container maxWidth="lg" disableGutters>
        <Grid
          container
          sx={{
            width: "100%",
            alignItems: "stretch",
            minHeight: { xs: "auto", md: 480 },
          }}
        >
          {/* LEFT: nền xanh chiếm full chiều cao; nội dung bên trong có padding (Container có gutters) */}
          <Grid
            size={{ xs: 12, md: 4 }}
            sx={{ bgcolor: "green.700", display: "flex" }}
          >
            <Box
              sx={{
                color: "#fff",
                px: containerPadding,
                py: { xs: 2, md: 3 },
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                width: "100%",
              }}
            >
              <Typography variant="h4" sx={{ mb: 1 }}>
                {title}
              </Typography>
              <Divider sx={{ borderColor: "#fff", mb: 2 }}></Divider>

              {activeBook && (
                <>
                  {/* ...existing info markup... */}
                  <Typography
                    variant="h6"
                    sx={{
                      mb: 1,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {activeBook.title}
                  </Typography>

                  <Typography
                    variant="body1"
                    sx={{
                      mb: 1,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Tác giả: {activeBook.author?.firstName}{" "}
                    {activeBook.author?.lastName}
                  </Typography>

                  <Typography
                    variant="body1"
                    sx={{
                      mb: 2,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Nhà xuất bản: {activeBook.publisher?.name}
                  </Typography>

                  <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                    <Typography
                      variant="h5"
                      sx={{
                        mr: 2,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {activeBook.price?.toLocaleString("vi-VN")} đ
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{
                        color: "#ffeb3b",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      -{activeBook.discount}%
                    </Typography>
                  </Box>

                  <Typography
                    variant="body1"
                    sx={{
                      mb: 1,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Đã bán: {activeBook.soldCount}
                  </Typography>

                  <Typography
                    variant="body1"
                    sx={{
                      mb: 1,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Hiện còn: {activeBook.quantity}
                  </Typography>

                  <Typography sx={{ mb: 1 }}>Mô tả:</Typography>

                  <Typography
                    variant="body2"
                    sx={{
                      mb: 2,
                      display: "-webkit-box",
                      WebkitLineClamp: DESCRIPTION_LINES,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      lineHeight: DESCRIPTION_LINE_HEIGHT,
                      minHeight: `calc(${DESCRIPTION_LINE_HEIGHT}em * ${DESCRIPTION_LINES})`,
                    }}
                  >
                    {activeBook.description}
                  </Typography>
                </>
              )}
            </Box>
          </Grid>

          {/* RIGHT: nền trắng chiếm full chiều cao; nội dung carousel có padding riêng */}
          <Grid
            size={{ xs: 12, md: 8 }}
            sx={{
              bgcolor: "#fff",
              display: "flex",
              position: "relative", // QUAN TRỌNG: Để định vị Swiper
              overflow: "hidden", // QUAN TRỌNG: Cắt bỏ phần thừa nếu Swiper bị tràn
              alignItems: "center", // Căn giữa theo chiều dọc
              justifyContent: "center", // Căn giữa theo chiều ngang
            }}
          >
            <Box
              className="carousel-container"
              sx={{
                display: "flex",
                alignItems: "center",
                width: "100%",
                height: "100%",
                flex: 1,
              }}
            >
              <DecayCarousel
                items={carouselItems}
                onSlideChange={handleSlideChange}
                onAddToCart={handleAddToCart}
                onViewDetail={handleViewDetail}
                onPreview={handlePreview}
              />
            </Box>
          </Grid>
        </Grid>
      </Container>
      <BookQuickViewModal
        open={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
        book={activeBook}
      />
    </Box>
  );
};

export default BestSellerSection;
