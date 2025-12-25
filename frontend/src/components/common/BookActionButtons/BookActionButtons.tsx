import React from "react";
import { Box, IconButton, Tooltip, keyframes } from "@mui/material"; // Import thêm keyframes
import { ZoomIn } from "lucide-react";
import { ShoppingCartCheckout, Visibility } from "@mui/icons-material";

const pulseRing = keyframes`
  0% {
    transform: scale(0.8);
    opacity: 0.5;
  }
  100% {
    transform: scale(2);
    opacity: 0;
  }
`;

interface BookActionButtonsProps {
  onViewDetail?: () => void;
  onPreview?: () => void;
  onAddToCart?: () => void;
  className?: string;
}

const icons = [
  { Icon: ZoomIn, key: "search" },
  { Icon: Visibility, key: "view" },
  { Icon: ShoppingCartCheckout, key: "cart" },
];

const BookActionButtons: React.FC<BookActionButtonsProps> = ({
  onViewDetail,
  onPreview,
  onAddToCart,
  className,
}) => {
  const handlers = {
    search: onPreview,
    view: onViewDetail,
    cart: onAddToCart,
  };

  return (
    <Box
      className={`product-action-buttons ${className || ""}`}
      sx={{
        display: "flex",
        gap: 1.5,
        justifyContent: "center",
        opacity: 0,
        transition: "all 0.3s ease",
        transform: "translateY(20px)",
        "&.show": {
          opacity: 1,
          transform: "translateY(0)",
        },
      }}
    >
      {icons.map(({ Icon, key }) => (
        <Tooltip
          key={key}
          title={
            key === "search"
              ? "Xem nhanh"
              : key === "view"
              ? "Chi tiết"
              : "Thêm vào giỏ"
          }
          placement="top"
          slotProps={{
            popper: {
              sx: {
                "& .MuiTooltip-tooltip": {
                  marginBottom: "-4px",
                },
              },
            },
          }}
        >
          <IconButton
            onClick={handlers[key as keyof typeof handlers]}
            sx={{
              width: 38,
              height: 38,
              backgroundColor: "#fff",
              border: "1px solid rgba(0,0,0,0.1)",
              boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
              "& svg": { width: 20, height: 20, color: "#222" },

              // Transition mượt mà
              transition: "all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
              position: "relative",
              overflow: "visible",
              "&:hover": {
                backgroundColor: "primary.main",
                "& svg": { color: "#fff" },

                transform: "scale(1.1) rotate(360deg)",

                boxShadow: "0 0 12px rgba(25,118,210,0.4)",

                "&::before": {
                  content: '""',
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  borderRadius: "50%",
                  border: "2px solid",
                  borderColor: "primary.main",
                  animation: `${pulseRing} 1s cubic-bezier(0.215, 0.61, 0.355, 1) infinite`,
                },
              },
            }}
          >
            <Icon />
          </IconButton>
        </Tooltip>
      ))}
    </Box>
  );
};

export default BookActionButtons;
