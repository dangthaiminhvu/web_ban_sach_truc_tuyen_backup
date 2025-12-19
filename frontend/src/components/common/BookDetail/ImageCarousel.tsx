// src/components/common/BookDetail/ImageCarousel.tsx
import { useEffect, useRef, useState } from "react";
import { Box } from "@mui/material";
import ArrowButton from "../ArrowButton/ArrowButton";

type Props = {
  images: string[];
  onImageClick?: (index: number) => void;
  activeIndex?: number;
  visibleCount?: number; // Số lượng ảnh muốn hiện
};

export default function ImageCarousel({
  images,
  onImageClick,
  activeIndex,
  visibleCount = 4, // Mặc định hiện 4 ảnh
}: Props) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // --- CẤU HÌNH KHOẢNG CÁCH (Bạn chỉnh ở đây) ---
  const GAP_UNIT = 1.5; // Đơn vị của MUI (1.5 = 12px)
  const GAP_PX = 12; // Giá trị Pixel tương ứng để tính toán (1.5 * 8 = 12)
  const CONTAINER_PADDING_X = 1; // Padding 2 bên của cả khung to (đơn vị MUI -> 8px)

  if (!images || images.length === 0) return null;

  const updateScrollState = () => {
    const c = scrollRef.current;
    if (!c) return;
    // Cho phép sai số nhỏ (1px) để tránh lỗi làm tròn
    setCanScrollLeft(c.scrollLeft > 1);
    setCanScrollRight(c.scrollLeft < c.scrollWidth - c.clientWidth - 1);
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
  }, [images]);

  const scroll = (direction: "left" | "right") => {
    const c = scrollRef.current;
    if (!c) return;
    const scrollAmount = c.clientWidth;
    const delta = direction === "left" ? -scrollAmount : scrollAmount;
    c.scrollBy({ left: delta, behavior: "smooth" });
  };

  const arrowWrapperStyle = (side: "left" | "right") => ({
    position: "absolute",
    top: "50%",
    [side]: 0,
    transform: `translate(${
      hovered ? "0px" : side === "left" ? "-40px" : "40px"
    }, -50%)`,
    opacity:
      hovered && (side === "left" ? canScrollLeft : canScrollRight) ? 1 : 0,
    pointerEvents: (side === "left" ? canScrollLeft : canScrollRight)
      ? "auto"
      : "none",
    zIndex: 5,
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    filter: "drop-shadow(0px 2px 4px rgba(0,0,0,0.15))",
  });

  // --- CÔNG THỨC TÍNH WIDTH ITEM ---
  // (100% chiều rộng cha) - (Tổng khoảng cách gap) / Số lượng item
  // Ví dụ: 4 ảnh thì có 3 khoảng gap
  const totalGapSpace = (visibleCount - 1) * GAP_PX;
  const itemWidthCalc = `calc((100% - ${totalGapSpace}px) / ${visibleCount})`;

  return (
    <Box
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      sx={{
        position: "relative",
        width: "100%",
        py: 1, // Padding trên dưới cho thoáng
        px: CONTAINER_PADDING_X, // Padding 2 bên cho Wrapper để nút có chỗ bay vào
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      {/* Nút trái */}
      <Box sx={arrowWrapperStyle("left")}>
        <ArrowButton
          direction="left"
          onClick={() => scroll("left")}
          size={20}
        />
      </Box>

      {/* Container chứa thumbnails */}
      <Box
        ref={scrollRef}
        sx={{
          display: "flex",
          gap: GAP_UNIT, // Khoảng cách giữa các ảnh (MUI spacing)
          width: "100%",
          overflowX: "auto",
          scrollBehavior: "smooth",
          scrollSnapType: "x mandatory",
          "&::-webkit-scrollbar": { display: "none" },
          msOverflowStyle: "none",
          scrollbarWidth: "none",
          // Quan trọng: Không set padding trong này nữa để tính toán width chuẩn xác
        }}
      >
        {images.map((img, index) => {
          const isActive = activeIndex === index;
          return (
            <Box
              key={index}
              onClick={() => onImageClick?.(index)}
              sx={{
                flex: "0 0 auto", // Không cho co giãn
                width: itemWidthCalc, // Width được tính tự động

                // Tỉ lệ khung hình (vuông)
                aspectRatio: "1/1",

                cursor: "pointer",
                scrollSnapAlign: "start",
                border: isActive
                  ? "2px solid #27ae60"
                  : "2px solid transparent",
                borderRadius: 1,
                overflow: "hidden",
                transition: "all 0.2s ease",
                opacity: isActive ? 1 : 0.6,
                "&:hover": { opacity: 1 },
                boxSizing: "border-box", // Đảm bảo border không làm lệch kích thước
              }}
            >
              <Box
                component="img"
                src={img}
                alt={`thumb-${index}`}
                sx={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            </Box>
          );
        })}
      </Box>

      {/* Nút phải */}
      <Box sx={arrowWrapperStyle("right")}>
        <ArrowButton
          direction="right"
          onClick={() => scroll("right")}
          size={20}
        />
      </Box>
    </Box>
  );
}
