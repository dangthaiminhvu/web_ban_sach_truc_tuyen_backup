// src/components/common/ImageCarousel/ImageCarousel.tsx

import { Box } from "@mui/material";
import { useState } from "react";
import ArrowButton from "../ArrowButton/ArrowButton";

type Props = {
  images: string[];
  visibleCount?: number;
  onImageClick?: (index: number) => void;
  activeIndex?: number;
};

export default function ImageCarousel({
  images,
  visibleCount = 4,
  onImageClick,
  activeIndex,
}: Props) {
  const [startIndex, setStartIndex] = useState(0);

  if (!images || images.length === 0) return null;

  const maxStartIndex = Math.max(images.length - visibleCount, 0);

  const handlePrev = () => {
    if (startIndex === 0) return;
    setStartIndex((prev) => prev - 1);
  };

  const handleNext = () => {
    if (startIndex === maxStartIndex) return;
    setStartIndex((prev) => prev + 1);
  };

  const visibleImages = images.slice(
    startIndex,
    startIndex + visibleCount
  );

  const showArrows = images.length > visibleCount;

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
      {/* Arrow trái */}
      {showArrows && startIndex > 0 && (
        <ArrowButton direction="left" onClick={handlePrev} size={20} />
      )}

      {/* Thumbnails */}
      <Box sx={{ display: "flex", gap: 1.5 }}>
        {visibleImages.map((img, index) => {
          const realIndex = startIndex + index;
          const isActive = activeIndex === realIndex;

          return (
            <Box
              key={realIndex}
              onClick={() => onImageClick?.(realIndex)}
              sx={{
                width: { xs: 75, sm: 85 },
                height: { xs: 75, sm: 85 },
                cursor: "pointer",
                border: isActive
                  ? "2px solid #27ae60"
                  : "2px solid transparent",
                transition: "all 0.25s ease",
                "&:hover": { transform: "scale(1.05)" },
              }}
            >
              <Box
                component="img"
                src={img}
                alt={`thumb-${realIndex}`}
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

      {/* Arrow phải */}
      {showArrows && startIndex < maxStartIndex && (
        <ArrowButton direction="right" onClick={handleNext} size={20} />
      )}
    </Box>
  );
}
