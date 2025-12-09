import { useEffect, useRef, useState } from "react";
import { Box, Typography } from "@mui/material";

import type { Book } from "../../../types/Book";
import BookCard from "../BookCard/BookCard";
import ArrowButton from "../ArrowButton/ArrowButton";

interface BookCarouselNoTitleProps {
  books: Book[];
}

const BookCarouselNoTitle: React.FC<BookCarouselNoTitleProps> = ({ books }) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = () => {
    const c = scrollRef.current;
    if (!c) return;
    const maxScrollLeft = c.scrollWidth - c.clientWidth;
    setCanScrollLeft(c.scrollLeft > 5);
    setCanScrollRight(c.scrollLeft < maxScrollLeft - 5);
  };

  useEffect(() => {
    updateScrollState();
    const c = scrollRef.current;
    if (!c) return;
    const onScroll = () => updateScrollState();
    c.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      c.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateScrollState);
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
    <Box sx={{ backgroundColor: "#fff", px: 2.5, position: "relative" }}>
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
          }}
        >
          {books.length > 0 ? (
            books.map((b) => (
              <Box
                key={b._id}
                sx={{
                  flex: "0 0 calc((100% - 64px) / 5)",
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
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ pl: 1, py: 3 }}
            >
              Hiện chưa có sản phẩm nào được thêm.
            </Typography>
          )}
        </Box>

        {/* Nút trái */}
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: 0,
            transform: hovered
              ? "translate(-10px, -50%)"
              : "translate(-30px, -50%)",
            opacity: hovered && canScrollLeft ? 1 : 0,
            transition: "all 0.4s ease",
            zIndex: 5,
            pointerEvents: canScrollLeft ? "auto" : "none",
          }}
        >
          <ArrowButton
            direction="left"
            size={28}
            onClick={() => scrollPage("left")}
          />
        </Box>

        {/* Nút phải */}
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            right: 0,
            transform: hovered
              ? "translate(10px, -50%)"
              : "translate(30px, -50%)",
            opacity: hovered && canScrollRight ? 1 : 0,
            transition: "all 0.4s ease",
            zIndex: 5,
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
    </Box>
  );
};

export default BookCarouselNoTitle;
