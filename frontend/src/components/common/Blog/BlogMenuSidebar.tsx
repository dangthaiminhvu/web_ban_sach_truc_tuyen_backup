// src/components/blog/BlogMenuSidebar.tsx
import { Box, Paper, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

type Props = {
  activeItem?: string;
  items: string[];
  title?: string; // thêm title động
  onSelectItem?: (item: string) => void;
};

const defaultRouteMap: Record<string, string> = {
  "Review sách": "/book-reviews",
  "Góc tác giả": "/author-corner",
  "Góc bạn đọc": "/reader-corner",
  "Hoạt động nội bộ": "/internal-activities",
  "Hoạt động khác": "/other-activities",
  "Sách mới": "/new-books",
  "Khuyến mãi": "/promotions",
  "Sự kiện & Cuộc thi": "/events-contests",
  "Tuyển dụng": "/recruitment",
};

export default function BlogMenuSidebar({ activeItem, items, title, onSelectItem }: Props) {
  const navigate = useNavigate();

  return (
    <Paper elevation={4} sx={{ p: 3, borderRadius: 0, boxShadow: "none" }}>
      {/* Title động */}
      {title && (
        <Typography variant="h5" fontWeight="bold" gutterBottom color="#1b5e20">
          {title}
        </Typography>
      )}

      <Box sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 1.5 }}>
        {items.map((item) => {
          const isActive = activeItem === item;
          return (
            <Typography
              key={item}
              onClick={() => {
                if (onSelectItem) onSelectItem(item);
                else navigate(defaultRouteMap[item] || "/");
              }}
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
    </Paper>
  );
}
