// src/components/blog/BlogCard.tsx
import { Card, CardMedia, CardContent, Typography, Box } from "@mui/material";

type Props = {
  item: { title: string; author: string; desc: string; img: string };
};

export default function BlogCard({ item }: Props) {
  return (
    <Card
      elevation={0} // BỎ ĐỔ BÓNG HOÀN TOÀN
      sx={{
        borderRadius: 0,
        overflow: "hidden",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        transition: "transform 0.3s ease",
        "&:hover": {
          transform: "translateY(-8px)",
        },
      }}
    >
      {/* ẢNH – ĐỨNG TRÊN */}
      <CardMedia
        component="img"
        image={item.img}
        alt={item.title}
        sx={{
          width: "100%",
          height: { xs: 200, sm: 240, md: 280 },
          objectFit: "cover",
        }}
      />

      {/* NỘI DUNG – ĐỨNG DƯỚI */}
      <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
        {/* TIÊU ĐỀ – MÀU XANH LÁ ĐẬM */}
        <Typography
          variant="h6"
          fontWeight="bold"
          gutterBottom
          color="#1b5e20" // XANH LÁ ĐẬM
          sx={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            minHeight: 56,
          }}
        >
          {item.title}
        </Typography>

        {/* TÁC GIẢ */}
        <Typography variant="body2" color="text.secondary" mb={1.5}>
          Bởi: <Box component="span" fontWeight="bold">{item.author}</Box>
        </Typography>

        {/* MÔ TẢ – CẮT 3 DÒNG */}
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            lineHeight: 1.7,
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {item.desc}
        </Typography>
      </CardContent>
    </Card>
  );
}