import React, { useRef, useState, useEffect, useMemo } from "react";
import { Box, Typography, Stack, IconButton } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import type { Book } from "../../../types/Book";
import type { BookTypeTree } from "../../../services/bookTypeService";
import { bookService } from "../../../services/bookService";
import BookCard from "../BookCard/BookCard";
import ViewMoreButton from "../ViewMoreButton/ViewMoreButton";
import ArrowButton from "../ArrowButton/ArrowButton";
import theme from "../../../themes/theme";

interface BookCarouselProps {
  type: BookTypeTree;
  books: Book[];
}

const BookCarousel: React.FC<BookCarouselProps> = ({
  type,
  books: initialBooks = [],
}) => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const tabScrollRef = useRef<HTMLDivElement | null>(null);

  const [currentBooks, setCurrentBooks] = useState<Book[]>(initialBooks);
  const [activeTabId, setActiveTabId] = useState<string>("all");
  const [loading, setLoading] = useState(false);
  const [hovered, setHovered] = useState(false);

  // State điều hướng cho Sách (Logic cũ bạn gửi)
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const allTabs = useMemo(
    () => [
      { _id: "all", name: "Tất cả", slug: type?.slug },
      ...(type?.children || []),
    ],
    [type]
  );

  const activeIndex = allTabs.findIndex((t) => t._id === activeTabId);

  // --- LOGIC TÍNH TOÁN SCROLL SÁCH (COPY TỪ LOGIC CŨ CỦA BẠN) ---
  const updateScrollState = () => {
    const c = scrollRef.current;
    if (!c) return;
    requestAnimationFrame(() => {
      const maxScrollLeft = c.scrollWidth - c.clientWidth;
      const isScrollable = c.scrollWidth > c.clientWidth + 1;
      setCanScrollLeft(c.scrollLeft > 5);
      setCanScrollRight(isScrollable && c.scrollLeft < maxScrollLeft - 5);
    });
  };

  useEffect(() => {
    updateScrollState();
    const timer = setTimeout(updateScrollState, 300);
    const c = scrollRef.current;
    if (!c) return;
    const onScroll = () => updateScrollState();
    c.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateScrollState);
    window.addEventListener("load", updateScrollState);
    return () => {
      clearTimeout(timer);
      c.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateScrollState);
      window.removeEventListener("load", updateScrollState);
    };
  }, [currentBooks]);

  const scrollPage = (direction: "left" | "right") => {
    const c = scrollRef.current;
    if (!c) return;
    const page = c.clientWidth;
    const delta = direction === "left" ? -page : page;
    c.scrollBy({ left: delta, behavior: "smooth" });
  };

  // --- LOGIC TAB ---
  const handleTabClick = async (tabId: string, slug: string) => {
    if (activeTabId === tabId || loading) return;
    setActiveTabId(tabId);
    setLoading(true);
    try {
      const res = await bookService.getByParentType(slug, 12);
      if (res?.success) {
        setCurrentBooks(res.data);
        if (scrollRef.current) scrollRef.current.scrollLeft = 0;
      }
    } catch (error) {
      console.error("Lỗi lọc sách:", error);
    } finally {
      setLoading(false);
    }
  };

  const TAB_WIDTH = 150; // Kích thước cố định cho mỗi tab con
  const VISIBLE_TABS = 3;
  const CONTAINER_WIDTH = TAB_WIDTH * VISIBLE_TABS;

  const scrollTabs = (direction: "left" | "right") => {
    if (tabScrollRef.current) {
      const scrollAmount = direction === "left" ? -TAB_WIDTH : TAB_WIDTH;
      tabScrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <Box sx={{ mb: 4 }}>
      {/* --- HEADER --- */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: 2.5,
          backgroundColor: theme.palette.primary.main,
          borderTopRightRadius: 12,
          borderTopLeftRadius: 12,
          height: 38,
          position: "relative",
        }}
      >
        <Typography
          variant="subtitle1"
          fontWeight={700}
          onClick={() => navigate(`/products/${type?.slug}`)}
          sx={{
            fontSize: 16,
            color: "#fff",
            cursor: "pointer",
            textTransform: "uppercase",
            zIndex: 2,
            mr: 2,
          }}
        >
          {type?.name}
        </Typography>

        <Stack direction="row" alignItems="center" sx={{ height: "100%" }}>
          {/* Nút điều hướng Tab */}
          <IconButton
            size="small"
            onClick={() => scrollTabs("left")}
            sx={{ color: "#fff", p: 0.5 }}
          >
            <ChevronLeft fontSize="small" />
          </IconButton>

          <Box
            sx={{
              width: CONTAINER_WIDTH,
              height: "100%",
              overflow: "hidden",
              position: "relative",
            }}
          >
            <Box
              ref={tabScrollRef}
              sx={{
                display: "flex",
                height: "100%",
                overflowX: "auto",
                scrollBehavior: "smooth",
                "&::-webkit-scrollbar": { display: "none" },
                alignItems: "flex-end",
                position: "relative",
              }}
            >
              {/* Underline Indicator */}
              <Box
                sx={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  width: TAB_WIDTH,
                  height: 3,
                  backgroundColor: "#fff",
                  transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  transform: `translateX(${activeIndex * TAB_WIDTH}px)`,
                  zIndex: 1,
                }}
              />

              {allTabs.map((tab) => {
                const isActive = activeTabId === tab._id;
                return (
                  <Box
                    key={tab._id}
                    onClick={() => handleTabClick(tab._id, tab.slug)}
                    sx={{
                      minWidth: TAB_WIDTH,
                      width: TAB_WIDTH,
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      position: "relative",
                      zIndex: 2,
                      color: isActive ? "#fff" : "rgba(255,255,255,0.7)",
                      fontWeight: isActive ? 700 : 500,
                      transition: "color 0.3s",
                      px: 1,
                      "&:hover": {
                        color: "#fff",
                      },
                    }}
                  >
                    <Typography
                      noWrap
                      sx={{
                        fontSize: 12,
                        textAlign: "center",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                      title={tab.name}
                    >
                      {tab.name}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>

          <IconButton
            size="small"
            onClick={() => scrollTabs("right")}
            sx={{ color: "#fff", p: 0.5 }}
          >
            <ChevronRight fontSize="small" />
          </IconButton>
        </Stack>
      </Box>

      {/* --- CONTENT --- */}
      <Stack
        sx={{
          backgroundColor: "#fff",
          px: 2.5,
          position: "relative",
          borderBottomRightRadius: 12,
          borderBottomLeftRadius: 12,
          borderTop: "none",
        }}
      >
        <Box
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          sx={{ position: "relative" }}
        >
          {/* Scroll container cho Sách */}
          <Box
            ref={scrollRef}
            sx={{
              display: "flex",
              gap: "16px",
              overflowX: "auto",
              scrollBehavior: "smooth",
              scrollSnapType: "x mandatory",
              "&::-webkit-scrollbar": { display: "none" },
              opacity: loading ? 0.3 : 1,
            }}
          >
            {currentBooks.length > 0 ? (
              currentBooks.map((b) => (
                <Box
                  key={b._id}
                  sx={{
                    flex: "0 0 calc((100% - 48px) / 4)",
                    scrollSnapAlign: "start",
                  }}
                >
                  <BookCard book={b} />
                </Box>
              ))
            ) : (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ py: 10, width: "100%", textAlign: "center" }}
              >
                Hiện chưa có sản phẩm nào.
              </Typography>
            )}
          </Box>

          {/* NÚT ĐIỀU HƯỚNG SÁCH (LOGIC CŨ CỦA BẠN) */}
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

        <Box sx={{ display: "flex", justifyContent: "flex-end", pb: 1 }}>
          <ViewMoreButton
            onClick={() => {
              const activeTab = allTabs.find((t) => t._id === activeTabId);
              const path =
                activeTabId === "all"
                  ? type?.slug
                  : `${type?.slug}/${activeTab?.slug}`;
              navigate(`/products/${path}`);
            }}
          />
        </Box>
      </Stack>
    </Box>
  );
};

export default BookCarousel;
