// src/components/blog/BlogMenuSidebar.tsx
import { Box, Paper, Typography } from "@mui/material";

const menuItems = ["Review sách", "Góc tác giả", "Góc bạn đọc"] as const;

type Props = {
  activeItem?: typeof menuItems[number];
};

export default function BlogMenuSidebar({ activeItem }: Props = {}) {
  return (
    <Paper
      elevation={4}
      sx={{
        p: 3,
        borderRadius: 0,          // ← BỎ BO TRÒN
        boxShadow: "none",        // ← nếu bạn muốn bỏ cả shadow luôn
      }}
    >
      <Typography
        variant="h5"
        fontWeight="bold"
        gutterBottom
        color="#1b5e20"
        sx={{ borderRadius: 0 }}  // ← đảm bảo tiêu đề cũng không bo góc
      >
        ĐIỂM SÁCH
      </Typography>

      <Box
        sx={{
          mt: 2,
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
          borderRadius: 0,        // ← không bo góc
        }}
      >
        {menuItems.map((item) => {
          const isActive = activeItem === item;
          return (
            <Typography
              key={item}
              sx={{
                cursor: "pointer",
                pl: 2,
                py: 1,
                borderLeft: "4px solid transparent",
                borderRadius: 0, // ← BỎ BO GÓC HOÀN TOÀN
                fontWeight: isActive ? 700 : 500,
                color: isActive ? "#2e7d32" : "text.primary",
                bgcolor: isActive ? "#f1f8e9" : "transparent",
                borderLeftColor: isActive ? "#4caf50" : "transparent",
                transition: "all 0.2s",
                "&:hover": {
                  color: "#2e7d32",
                  bgcolor: "#f1f8e9",
                  borderLeftColor: "#4caf50",
                  borderRadius: 0, // ← đảm bảo hover cũng không bo góc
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
