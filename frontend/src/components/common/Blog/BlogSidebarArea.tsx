// src/components/blog/BlogSidebarArea.tsx
import { Box, Paper, Typography } from "@mui/material";
import BlogMenuSidebar from "./BlogMenuSidebar";

type Props = {
  activeItem?: "Review sách" | "Góc tác giả" | "Góc bạn đọc";
  banners?: { src: string; alt: string }[];
  logoSrc: string;
  brandName?: string;
  followers?: string;
  facebookUrl?: string;
};

export default function BlogSidebarArea({
  activeItem,
  banners = [],
  logoSrc,
  brandName = "Mùi Mực",
  followers = "5K người đang theo dõi",
  facebookUrl = "#",
}: Props) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <BlogMenuSidebar activeItem={activeItem} />

     
      {banners.map((banner, index) => (
        <Paper
          key={index}
          elevation={0}
          sx={{
            borderRadius: 0,
            overflow: "hidden",
            boxShadow: "none",
          }}
        >
          <img
            src={banner.src}
            alt={banner.alt}
            style={{ width: "100%", display: "block", borderRadius: 0 }}
          />
        </Paper>
      ))}

    
      {banners.length > 0 && (
        <Paper
          elevation={0}
          sx={{
            borderRadius: 0,
            overflow: "hidden",
            boxShadow: "none",
          }}
        >
          <img
            src={banners[0].src}
            alt={banners[0].alt + " copy"}
            style={{ width: "100%", display: "block", borderRadius: 0 }}
          />
        </Paper>
      )}

      
      <Box sx={{ textAlign: "center" }}>
        <Box sx={{ mb: 2 }}>
          <Box
            component="img"
            src={logoSrc}
            alt={brandName}
            sx={{
              width: 70,
              height: 70,
              objectFit: "contain",
              mx: "auto",
              bgcolor: "white",
              p: 1,
              borderRadius: 0,
            }}
          />
        </Box>

        <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ borderRadius: 0 }}>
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
