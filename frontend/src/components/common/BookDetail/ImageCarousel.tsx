import { useEffect, useRef, useState } from "react";
import { Box } from "@mui/material";
import ArrowButton from "../ArrowButton/ArrowButton";

type Props = {
  images: string[];
  onImageClick?: (index: number) => void;
  activeIndex?: number;
  visibleCount?: number;
};

export default function ImageCarousel({
  images,
  onImageClick,
  activeIndex,
  visibleCount = 4,
}: Props) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const GAP_UNIT = 1.5;
  const GAP_PX = 12;
  const CONTAINER_PADDING_X = 1;

  if (!images || images.length === 0) return null;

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
    const timer = setTimeout(updateScrollState, 300); // Hỗ trợ MUI v7 render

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
  }, [images]);

  const scroll = (direction: "left" | "right") => {
    const c = scrollRef.current;
    if (!c) return;
    const scrollAmount = c.clientWidth;
    const delta = direction === "left" ? -scrollAmount : scrollAmount;
    c.scrollBy({ left: delta, behavior: "smooth" });
  };

  const arrowWrapperStyle = (side: "left" | "right") => {
    const isVisible =
      hovered && (side === "left" ? canScrollLeft : canScrollRight);

    return {
      position: "absolute",
      top: "50%",
      [side]: 4, // Cách biên một chút để đẹp hơn
      transform: `translate(${
        isVisible ? "0px" : side === "left" ? "-15px" : "15px"
      }, -50%)`,
      opacity: isVisible ? 1 : 0,
      visibility: isVisible ? "visible" : "hidden",
      pointerEvents: isVisible ? "auto" : "none",
      zIndex: 100, // Nâng cao để nút luôn nằm trên ảnh
      transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
      filter: "drop-shadow(0px 4px 8px rgba(0,0,0,0.2))",
    };
  };

  const totalGapSpace = (visibleCount - 1) * GAP_PX;
  const itemWidthCalc = `calc((100% - ${totalGapSpace}px) / ${visibleCount})`;

  return (
    <Box
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      sx={{
        position: "relative",
        width: "100%",
        py: 1,
        px: CONTAINER_PADDING_X,
        overflow: "visible", // Quan trọng để nút có thể "bay" mượt mà
        boxSizing: "border-box",
      }}
    >
      <Box sx={arrowWrapperStyle("left")}>
        <ArrowButton
          direction="left"
          onClick={() => scroll("left")}
          size={20}
        />
      </Box>

      <Box
        ref={scrollRef}
        sx={{
          display: "flex",
          gap: GAP_UNIT,
          width: "100%",
          overflowX: "auto",
          scrollBehavior: "smooth",
          scrollSnapType: "x mandatory",
          "&::-webkit-scrollbar": { display: "none" },
          msOverflowStyle: "none",
          scrollbarWidth: "none",
        }}
      >
        {images.map((img, index) => {
          const isActive = activeIndex === index;
          return (
            <Box
              key={index}
              onClick={() => onImageClick?.(index)}
              sx={{
                flex: "0 0 auto",
                width: itemWidthCalc,
                aspectRatio: "1/1",
                cursor: "pointer",
                scrollSnapAlign: "start",
                border: isActive
                  ? "2px solid #27ae60"
                  : "2px solid transparent",
                borderRadius: 1,
                overflow: "hidden",
                transition: "all 0.2s ease",
                opacity: isActive ? 1 : 0.7,
                "&:hover": { opacity: 1, transform: "scale(0.98)" },
                boxSizing: "border-box",
              }}
            >
              <Box
                component="img"
                src={img}
                alt={`thumb-${index}`}
                sx={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </Box>
          );
        })}
      </Box>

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
