// src/components/blog/BlogMenuSidebar.tsx
import { Box, Paper, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

const menuItems = ["Review sách", "Góc tác giả", "Góc bạn đọc"] as const;

type MenuItem = typeof menuItems[number];

type Props = {
  activeItem?: MenuItem;
};


const menuRouteMap: Record<MenuItem, string> = {
  "Review sách": "/book-reviews",
  "Góc tác giả": "/author-corner",
  "Góc bạn đọc": "/reader-corner",
};

export default function BlogMenuSidebar({ activeItem }: Props = {}) {
  const navigate = useNavigate();

  return (
    <Paper
      elevation={4}
      sx={{
        p: 3,
        borderRadius: 0,
        boxShadow: "none",
      }}
    >
      <Typography variant="h5" fontWeight="bold" gutterBottom color="#1b5e20">
        ĐIỂM SÁCH
      </Typography>

      <Box sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 1.5 }}>
        {menuItems.map((item) => {
          const isActive = activeItem === item;

          return (
            <Typography
              key={item}
              onClick={() => navigate(menuRouteMap[item])}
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
