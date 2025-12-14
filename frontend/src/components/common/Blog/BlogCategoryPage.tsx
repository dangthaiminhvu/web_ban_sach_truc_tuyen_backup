
import { Box, Typography, Grid } from "@mui/material";
import BlogSidebarArea from "./BlogSidebarArea";
import BlogHeroBanner from "./BlogHeroBanner";
import BlogCardGrid from "./BlogCardGrid";
import Pagination from "../Pagination/Pagination";




type BlogItem = {
  id: number;
  title: string;
  author: string;
  desc: string;
  img: string;
};

type Props = {
  title: string;
  items: BlogItem[];
  activeMenu: "Review sách" | "Góc tác giả" | "Góc bạn đọc";
  logoSrc: string;
  brandName?: string;
  followers?: string;
  facebookUrl?: string;
  banners?: { src: string; alt: string }[];

  // Thêm props cho phân trang
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
};

export default function BlogCategoryPage({
  title,
  items,
  activeMenu,
  logoSrc,
  brandName,
  followers,
  facebookUrl,
  banners,
  currentPage = 1,
  totalPages = 1,
  onPageChange = () => {},
}: Props) {
  return (
    <Box sx={{ maxWidth: 1300, mx: "auto", py: { xs: 4, md: 8 }, px: { xs: 2, md: 4 } }}>
      <Grid container spacing={4}>
        {/* CỘT TRÁI */}
        <Grid size={{ xs: 12, lg: 3.5 }}>
          <BlogSidebarArea
            activeItem={activeMenu}
            logoSrc={logoSrc}
            brandName={brandName}
            followers={followers}
            facebookUrl={facebookUrl}
            banners={banners}
          />
        </Grid>

        {/* CỘT PHẢI */}
        <Grid size={{ xs: 12, lg: 8.5 }}>
          <BlogHeroBanner />
          <Typography variant="h4" fontWeight="bold" mb={4} color="#1b5e20">
            {title}
          </Typography>
          <BlogCardGrid items={items} />

          {/*PAGINATION */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
            maxVisiblePages={5}
            showNextButton={true}
            sx={{ mt: 6, justifyContent: "center" }} 
          />
        </Grid>
      </Grid>
    </Box>
  );
}