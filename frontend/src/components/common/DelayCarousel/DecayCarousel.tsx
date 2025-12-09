import React, { useState, useEffect, useRef, type ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import type { Book } from "../../../types/Book";
import ViewMoreButton from "../ViewMoreButton/ViewMoreButton";
import DecayCard from "../DecayCard/DecayCard";

interface DelayCarouselProps {
  title?: string;
  subtitle?: string;
  books?: Book[];
  onViewMore?: () => void;
  actions?: ReactNode;
  backgroundImage?: string;
}

const DelayCarousel: React.FC<DelayCarouselProps> = ({
  title = "",
  subtitle = "",
  books = [],
  actions,
  backgroundImage = "",
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(2); // Bắt đầu từ giữa

  useEffect(() => {
    if (!books.length) return;

    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % books.length);
    }, 2500);

    return () => clearInterval(interval);
  }, [books.length]);

  return (
    <Box sx={{ width: "100%", py: 4 }}>
      <Box sx={{ maxWidth: "1600px", mx: "auto" }}>
        {/* --- LAYOUT 2 CỘT: TITLE + CAROUSEL --- */}
        <Box
          sx={{
            display: "flex",
            gap: 4,
            alignItems: "center",
            px: 5,
          }}
        >
          {/* CỘT TRÁI: TITLE & SUBTITLE */}
          <Box sx={{ flex: "0 0 300px" }}>
            <Typography
              variant="h5"
              sx={{
                fontSize: 40,
                fontWeight: 700,
                lineHeight: 1.2,
                mb: 1,
              }}
            >
              {title}
            </Typography>

            {subtitle && (
              <Typography
                variant="body1"
                sx={{
                  color: "rgba(0,0,0,0.55)",
                  fontSize: 15,
                  lineHeight: 1.6,
                }}
              >
                {subtitle}
              </Typography>
            )}

            {actions && <Box sx={{ mt: 2 }}>{actions}</Box>}
          </Box>

          {/* CỘT PHẢI: CAROUSEL */}
          <Box sx={{ flex: 1 }}>
            <Box
              sx={{
                py: 4,
                px: 3,
                backgroundColor: backgroundImage ? "transparent" : "#fff",
                backgroundImage: backgroundImage
                  ? `url(${backgroundImage})`
                  : "none",
                backgroundSize: "cover",
                backgroundPosition: "center",
                borderRadius: "14px",
                boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
                position: "relative",
              }}
            >
              {books.length > 0 ? (
                <Box
                  ref={scrollRef}
                  sx={{
                    display: "flex",
                    gap: 2,
                    justifyContent: "center",
                    alignItems: "center",
                    px: 6, // Margin 2 bên
                    minHeight: "400px",
                    overflow: "hidden", // Ẩn scrollbar
                  }}
                >
                  {books.slice(0, 5).map((b, index) => {
                    // Tính khoảng cách từ center (index 2)
                    const distanceFromCenter = Math.abs(index - 2);

                    // Scale: center=1, bên cạnh=0.75, ngoài cùng=0.5
                    const scale =
                      distanceFromCenter === 0
                        ? 1
                        : distanceFromCenter === 1
                        ? 0.75
                        : 0.5;

                    // Opacity: chỉ center rõ (1), còn lại mờ dần
                    const opacity =
                      distanceFromCenter === 0
                        ? 1
                        : distanceFromCenter === 1
                        ? 0.6
                        : 0.4;

                    // Z-index: center cao nhất
                    const zIndex = 5 - distanceFromCenter;

                    return (
                      <Box
                        key={b._id}
                        sx={{
                          flex: "0 0 auto",
                          display: "flex",
                          justifyContent: "center",
                          transform: `scale(${scale})`,
                          opacity: opacity,
                          transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
                          zIndex: zIndex,
                          filter:
                            distanceFromCenter === 0 ? "none" : "blur(1px)",
                          pointerEvents:
                            distanceFromCenter === 0 ? "auto" : "none",
                        }}
                      >
                        <DecayCard
                          width={260}
                          height={360}
                          image={b.coverImageUrl}
                        />
                      </Box>
                    );
                  })}
                </Box>
              ) : (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ py: 3, textAlign: "center" }}
                >
                  Hiện chưa có sản phẩm nào được thêm.
                </Typography>
              )}

              {/* Nút xem thêm */}
              <Box sx={{ mt: 3, display: "flex", justifyContent: "center" }}>
                <ViewMoreButton />
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default DelayCarousel;
