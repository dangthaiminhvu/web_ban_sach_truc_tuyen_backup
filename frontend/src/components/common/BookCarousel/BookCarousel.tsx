import React, { useRef, useState, useEffect, type ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import type { Book } from "../../../types/Book";
import BookCard from "../BookCard/BookCard";
import ViewMoreButton from "../ViewMoreButton/ViewMoreButton";
import ArrowButton from "../ArrowButton/ArrowButton";
import theme from "../../../themes/theme";

interface BookCarouselProps {
  title?: string;
  books?: Book[];
  onViewMore?: () => void;
  actions?: ReactNode;
}

const BookCarousel: React.FC<BookCarouselProps> = ({
  title = "",
  books = [],
  actions,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // --- LOGIC TÍNH TOÁN (ĐÃ TỐI ƯU) ---
  const updateScrollState = () => {
    const c = scrollRef.current;
    if (!c) return;

    requestAnimationFrame(() => {
      const maxScrollLeft = c.scrollWidth - c.clientWidth;

      // Kiểm tra có thực sự cuộn được không (dung sai 1px)
      const isScrollable = c.scrollWidth > c.clientWidth + 1;

      setCanScrollLeft(c.scrollLeft > 5);
      setCanScrollRight(isScrollable && c.scrollLeft < maxScrollLeft - 5);
    });
  };

  useEffect(() => {
    // Chạy ngay và chạy sau một khoảng trễ nhỏ để chờ MUI v7 render layout
    updateScrollState();
    const timer = setTimeout(updateScrollState, 300);

    const c = scrollRef.current;
    if (!c) return;

    const onScroll = () => updateScrollState();
    c.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateScrollState);
    window.addEventListener("load", updateScrollState); // Khi ảnh load xong

    return () => {
      clearTimeout(timer);
      c.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateScrollState);
      window.removeEventListener("load", updateScrollState);
    };
  }, [books]);

  const scrollPage = (direction: "left" | "right") => {
    const c = scrollRef.current;
    if (!c) return;
    const page = c.clientWidth;
    const delta = direction === "left" ? -page : page;
    c.scrollBy({ left: delta, behavior: "smooth" });
  };

  return (
    <Box borderRadius={1}>
      {/* --- TIÊU ĐỀ --- */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: 2.5,
          py: 0.5,
          backgroundColor: theme.palette.primary.main,
          borderTopRightRadius: 12,
          borderTopLeftRadius: 12,
        }}
      >
        <Typography
          variant="subtitle1"
          fontWeight={700}
          sx={{ fontSize: 16, color: "#fff" }}
        >
          {title}
        </Typography>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {actions}
        </Box>
      </Box>

      {/* --- NỘI DUNG --- */}
      <Box
        sx={{
          backgroundColor: "#fff",
          px: 2.5,
          position: "relative",
          borderBottomRightRadius: 12,
          borderBottomLeftRadius: 12,
        }}
      >
        <Box
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          sx={{ position: "relative" }}
        >
          {/* Scroll container */}
          <Box
            ref={scrollRef}
            sx={{
              display: "flex",
              gap: "16px",
              overflowX: "auto",
              scrollBehavior: "smooth",
              scrollSnapType: "x mandatory",
              "&::-webkit-scrollbar": { display: "none" },
              msOverflowStyle: "none",
              scrollbarWidth: "none",
              py: 2, // Thêm chút padding cho thoáng Card
            }}
          >
            {books.length > 0 ? (
              books.map((b) => (
                <Box
                  key={b._id}
                  sx={{
                    // Chú ý: Ở file này bạn chia cho 4 thay vì 5 như file NoTitle
                    flex: "0 0 calc((100% - 48px) / 4)",
                    scrollSnapAlign: "start",
                  }}
                >
                  <BookCard
                    book={b}
                    onClick={() => console.log("Click", b.title)}
                  />
                </Box>
              ))
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                Hiện chưa có sản phẩm nào được thêm.
              </Typography>
            )}
          </Box>

          {/* Nút điều hướng (Nâng zIndex lên 100 và thêm visibility) */}
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: 0,
              transform:
                hovered && canScrollLeft
                  ? "translate(-10px, -50%)"
                  : "translate(-30px, -50%)",
              opacity: hovered && canScrollLeft ? 1 : 0,
              visibility: hovered && canScrollLeft ? "visible" : "hidden",
              transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
              zIndex: 100,
              pointerEvents: canScrollLeft ? "auto" : "none",
            }}
          >
            <ArrowButton
              direction="left"
              size={28}
              onClick={() => scrollPage("left")}
            />
          </Box>

          <Box
            sx={{
              position: "absolute",
              top: "50%",
              right: 0,
              transform:
                hovered && canScrollRight
                  ? "translate(10px, -50%)"
                  : "translate(30px, -50%)",
              opacity: hovered && canScrollRight ? 1 : 0,
              visibility: hovered && canScrollRight ? "visible" : "hidden",
              transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
              zIndex: 100,
              pointerEvents: canScrollRight ? "auto" : "none",
            }}
          >
            <ArrowButton
              direction="right"
              size={28}
              onClick={() => scrollPage("right")}
            />
          </Box>
        </Box>

        <ViewMoreButton />
      </Box>
    </Box>
  );
};

export default BookCarousel;
