// src/components/blog/BlogHeroBanner.tsx

import { Paper } from "@mui/material";

type Props = {
  imageSrc?: string;      // ← Đổi thành optional (có thể không truyền)
  alt?: string;
};

export default function BlogHeroBanner({ imageSrc, alt = "Banner" }: Props) {
  // Nếu không có ảnh → không render gì cả
  if (!imageSrc) return null;

  return (
    <Paper elevation={4} sx={{ borderRadius: 0, overflow: "hidden", mb: { xs: 4, md: 6 } }}>
      <img
        src={imageSrc}
        alt={alt}
        style={{ width: "100%", height: "auto", display: "block" }}
      />
    </Paper>
  );
}