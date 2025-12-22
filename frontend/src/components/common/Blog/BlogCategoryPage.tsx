// src/components/common/Blog/BlogCategoryPage.tsx
import { Box, Typography, Grid } from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import BlogSidebarArea from "./BlogSidebarArea";
import BlogCardGrid from "./BlogCardGrid";
import Pagination from "../Pagination/Pagination";
import type { Post } from "../../../types/Post";

type MenuType = "bookGroup" | "activityGroup" | "newsGroup" ;

type Props = {
  title: string;
  items: Post[];
  activeMenu: string;

  logoSrc: string;
  brandName?: string;
  followers?: string;
  facebookUrl?: string;

  sidebarBanners?: { src: string; alt: string }[];
  topBanner?: { src: string; alt: string };

  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;

  menuType?: MenuType;
};

export default function BlogCategoryPage({
  title,
  items,
  activeMenu,
  logoSrc,
  brandName,
  followers,
  facebookUrl,
  sidebarBanners,
  topBanner,
  currentPage,
  totalPages,
  onPageChange,
  menuType = "bookGroup",
}: Props) {
  const navigate = useNavigate();
  const location = useLocation();

  const handlePostClick = (slug?: string) => {
    if (!slug) return;
    navigate(`/article/${slug}`, {
      state: {
        fromPage: currentPage,
        fromPath: location.pathname,
        fromLabel: activeMenu,
      },
    });
  };

  return (
    <Box sx={{ maxWidth: 1300, mx: "auto", py: 6, px: { xs: 2, md: 4 } }}>
      <Grid container spacing={4}>
        {/* ===== SIDEBAR ===== */}
        <Grid size={{ xs: 12, lg: 3.5 }}>
          <BlogSidebarArea
            activeItem={activeMenu}
            logoSrc={logoSrc}
            brandName={brandName}
            followers={followers}
            facebookUrl={facebookUrl}
            banners={sidebarBanners}
            menuType={menuType} 
          />
        </Grid>

        {/* ===== CONTENT ===== */}
        <Grid size={{ xs: 12, lg: 8.5 }}>
          {topBanner && (
            <Box mb={4}>
              <Box
                component="img"
                src={topBanner.src}
                alt={topBanner.alt}
                sx={{ width: "100%", maxHeight: 280, objectFit: "cover" }}
              />
            </Box>
          )}

          <Typography variant="h4" fontWeight="bold" mb={4} color="#1b5e20">
            {title}
          </Typography>

          <BlogCardGrid items={items} onPostClick={handlePostClick} />

          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={onPageChange}
              maxVisiblePages={5}
              showNextButton
              sx={{ mt: 6, justifyContent: "center" }}
            />
          )}
        </Grid>
      </Grid>
    </Box>
  );
}