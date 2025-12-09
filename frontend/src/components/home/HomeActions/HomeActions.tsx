import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Box, Tooltip, Zoom } from "@mui/material";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import GlowingButton from "../../common/GlowingButton/GlowingButton";
import CircleHoverButton from "../../common/CircleHoverButton/CircleHoverButton";
import { ShoppingCartCheckout } from "@mui/icons-material";

// Config cho các nút (dễ mở rộng sau này)
const actionButtons = [
  {
    id: "cart",
    icon: <ShoppingCartCheckout />,
    to: "/cart",
    tooltip: "Giỏ hàng",
    size: "medium" as const,
    color: "primary" as const,
  },
  // Đoạn này tôi để ở đay mọi người có thể thêm nút mới nếu muốn, ví dụ:
  // {
  //   id: "wishlist",
  //   icon: <FavoriteIcon />,
  //   to: "/wishlist",
  //   tooltip: "Danh sách yêu thích",
  //   size: "medium",
  //   color: "error",
  // },
] as const;

const HomeActions: React.FC = () => {
  const [scrolledPastTop, setScrolledPastTop] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);
  const lastScrollY = useRef(0);
  const scrollOffsetRef = useRef(0);

  const handleScroll = () => {
    const currentY = window.scrollY;
    const delta = currentY - lastScrollY.current;

    // Tạo offset tích lũy, nhỏ dần về 0
    scrollOffsetRef.current += delta > 0 ? -10 : 10;

    lastScrollY.current = currentY;
    setScrolledPastTop(currentY > 100);
  };

  useEffect(() => {
    const animate = () => {
      // easing: giảm offset về 0
      scrollOffsetRef.current *= 0.85;
      setScrollOffset(scrollOffsetRef.current);
      requestAnimationFrame(animate);
    };
    animate();
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* Các nút action (giỏ hàng, liên hệ) - Luôn hiện */}
      <Box
        sx={{
          position: "fixed",
          bottom: 50,
          right: 16,
          zIndex: 1300, // Cao hơn các element khác
          display: { xs: "flex", md: "flex" }, // Hiện trên mobile
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 2,
          transform: `translateY(${scrollOffset}px)`,
          transition: "transform 0.1s linear",
        }}
      >
        <Tooltip
          title={scrolledPastTop ? "Lên đầu trang" : "Xuống cuối trang"}
          arrow
          TransitionComponent={Zoom}
        >
          <CircleHoverButton
            size={40}
            onClick={() => {
              if (scrolledPastTop) {
                window.scrollTo({ top: 0, behavior: "smooth" });
              } else {
                const target =
                  document.documentElement.scrollHeight -
                  window.innerHeight -
                  100;

                window.scrollTo({
                  top: target > 0 ? target : 0,
                  behavior: "smooth",
                });
              }
            }}
            sx={{
              "& svg": {
                transform: scrolledPastTop ? "rotate(0deg)" : "rotate(180deg)",
                transition: "transform 0.25s ease",
              },
            }}
          >
            <KeyboardArrowUpIcon />
          </CircleHoverButton>
        </Tooltip>

        {/* Các nút còn lại */}
        {actionButtons.map((btn) => (
          <Tooltip
            key={btn.id}
            title={btn.tooltip}
            arrow
            TransitionComponent={Zoom}
          >
            <CircleHoverButton
              component={Link}
              to={btn.to}
              size={40}
              sx={{
                bgcolor: "background.paper",
                "& svg": {
                  fontSize: 22,
                },
              }}
            >
              {btn.icon}
            </CircleHoverButton>
          </Tooltip>
        ))}

        <GlowingButton />
      </Box>
    </>
  );
};

export default HomeActions;
