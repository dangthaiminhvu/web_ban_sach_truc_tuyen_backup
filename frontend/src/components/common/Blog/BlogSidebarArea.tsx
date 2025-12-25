// src/components/common/Blog/BlogSidebarArea.tsx
import { Box, Paper, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import logoTrang from "../../../assets/logo_xanh_dam.png"; // Ví dụ đường dẫn

type Banner = {
  src: string;
  alt: string;
};

// Các nhóm menu hợp lệ
export type MenuGroup = "bookGroup" | "activityGroup" | "newsGroup";

type Props = {
  activeItem?: string;
  banners?: Banner[];
  logoSrc: string;
  brandName?: string;
  followers?: string;
  facebookUrl?: string;
  menuType?: MenuGroup; // nhóm menu
};

export default function BlogSidebarArea({
  activeItem,
  banners = [],
  brandName = "Mùi Mực",
  followers = "5K+ người đang theo dõi",
  facebookUrl = "#",
  menuType = "bookGroup",
}: Props) {
  const navigate = useNavigate();

  // Định nghĩa menu theo nhóm
  const MENU_MAP: Record<MenuGroup, { title: string; items: string[] }> = {
    bookGroup: {
      title: "Điểm sách",
      items: ["Review sách", "Góc tác giả", "Góc bạn đọc"],
    },
    activityGroup: {
      title: "Hoạt động",
      items: ["Hoạt động nội bộ", "Hoạt động khác"],
    },
    newsGroup: {
      title: "Tin tức",
      items: ["Sách mới", "Khuyến mãi", "Sự kiện & Cuộc thi", "Tuyển dụng"],
    },
  };

  // Map menu item sang route
  const ROUTE_MAP: Record<string, string> = {
    "Review sách": "/book-reviews",
    "Góc tác giả": "/author-corner",
    "Góc bạn đọc": "/reader-corner",
    "Hoạt động nội bộ": "/activities/internal",
    "Hoạt động khác": "/activities/other",
    "Sách mới": "/new-books",
    "Khuyến mãi": "/promotions",
    "Sự kiện & Cuộc thi": "/events",
    "Tuyển dụng": "/recruitment",
  };

  const { title: menuTitle, items: itemsToShow } = MENU_MAP[menuType];

  // Lọc banner trùng
  const uniqueBanners = banners.filter(
    (banner, index, self) =>
      index === self.findIndex((b) => b.src === banner.src)
  );

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {/* Title + Menu Sidebar */}
      <Box>
        {/* Title nhóm menu */}
        <Typography variant="h5" fontWeight="bold" gutterBottom color="#1b5e20">
          {menuTitle}
        </Typography>

        {/* Menu items */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          {itemsToShow.map((item) => {
            const isActive = activeItem === item;
            return (
              <Typography
                key={item}
                onClick={() => navigate(ROUTE_MAP[item] || "/")}
                sx={{
                  cursor: "pointer",
                  pl: 2,
                  py: 1,
                  borderLeft: "4px solid transparent",
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? "#2e7d32" : "text.primary",
                  bgcolor: isActive ? "#f1f8e9" : "transparent",
                  borderLeftColor: isActive ? "#4caf50" : "transparent",
                  transition: "all 0.2s",
                  "&:hover": {
                    color: "#2e7d32",
                    bgcolor: "#f1f8e9",
                    borderLeftColor: "#4caf50",
                  },
                }}
              >
                ▸ {item}
              </Typography>
            );
          })}
        </Box>
      </Box>

      {/* Render Banners */}
      {uniqueBanners.map((banner, index) => (
        <Paper
          key={index}
          elevation={0}
          sx={{ borderRadius: 0, overflow: "hidden", boxShadow: "none" }}
        >
          <img
            src={banner.src}
            alt={banner.alt}
            style={{ width: "100%", display: "block", borderRadius: 0 }}
          />
        </Paper>
      ))}

      {/* Logo + Info + Button */}
      <Box sx={{ textAlign: "center" }}>
        <Box sx={{ mb: 2 }}>
          <Box
            component="img"
            src={logoTrang}
            alt={brandName}
            sx={{
              height: 70,
              width: "100%",
              objectFit: "contain",
              mx: "auto",
              bgcolor: "white",
              p: 1,
              borderRadius: 0,
            }}
          />
        </Box>

        <Typography variant="h6" fontWeight="bold" gutterBottom>
          {brandName}
        </Typography>

        <Typography variant="body2" color="text.secondary" mb={2}>
          {followers}
        </Typography>

        <a
          href={facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ textDecoration: "none" }}
        >
          <button
            style={{
              borderRadius: 0,
              backgroundColor: "#1877f2",
              border: "none",
              padding: "12px 24px",
              fontWeight: "bold",
              fontSize: "1rem",
              cursor: "pointer",
              width: "100%",
              boxShadow: "none",
            }}
          >
            Theo dõi Trang
          </button>
        </a>
      </Box>
    </Box>
  );
}
