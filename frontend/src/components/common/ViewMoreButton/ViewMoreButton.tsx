import React from "react";
import { Box, Button } from "@mui/material";

interface ViewMoreButtonProps {
  onClick?: () => void;
}

const ViewMoreButton: React.FC<ViewMoreButtonProps> = ({ onClick }) => {
  return (
    <Box sx={{ textAlign: "right" }}>
      <Button
        variant="text"
        onClick={onClick}
        sx={{
          textTransform: "none",
          color: "#000",
          position: "relative",
          overflow: "hidden",
          p: 0,
          minWidth: "auto",
          "&:hover": {
            backgroundColor: "transparent",
          },
          // Định nghĩa keyframes cho hiệu ứng bập bênh
          "@keyframes tilt-shaking": {
            "0%": { transform: "rotate(0deg)" },
            "5%": { transform: "rotate(3deg)" },
            "10%": { transform: "rotate(-3deg)" },
            "15%": { transform: "rotate(3deg)" },
            "20%": { transform: "rotate(-3deg)" },
            "25%": { transform: "rotate(0deg)" },
            "100%": { transform: "rotate(0deg)" },
          },
          "& span": {
            display: "inline-block",
            background: "linear-gradient(to right, red 50%, black 50%)",
            backgroundSize: "200% 100%",
            backgroundPosition: "100% 0",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            transition: "background-position 0.3s ease",
          },
          "&:hover span": {
            backgroundPosition: "0 0",
            // Áp dụng animation: rung 0.5s đầu, sau đó im lặng đến hết chu kỳ 1s
            animation: "tilt-shaking 1s infinite ease-in-out",
          },
        }}
      >
        <span>Xem tất cả</span>
      </Button>
    </Box>
  );
};

export default ViewMoreButton;
