// src/components/common/BookDetail/BookImageGallery.tsx

import { Box, Paper } from "@mui/material";
import { useState } from "react";
import ImageCarousel from "./ImageCarousel";


type Props = {
  images: string[];
};

export default function BookImageGallery({ images }: Props) {
  const [selected, setSelected] = useState(0);

  if (!images || images.length === 0) return null;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        gap: 2,
      }}
    >
      {/* ẢNH LỚN */}
      <Paper elevation={0} sx={{ overflow: "hidden", width: "100%" }}>
        <Box
          component="img"
          src={images[selected]}
          alt="Ảnh sản phẩm lớn"
          sx={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </Paper>

      {/* THUMBNAIL CAROUSEL */}
      <ImageCarousel
        images={images}
        visibleCount={4}
        activeIndex={selected}
        onImageClick={setSelected}
      />
    </Box>
  );
}
