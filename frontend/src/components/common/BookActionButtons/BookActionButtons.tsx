import React from "react";
import { Box, IconButton, Tooltip } from "@mui/material";
import { ZoomIn } from "lucide-react";
import { ShoppingCartCheckout, Visibility } from "@mui/icons-material";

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
      sx={{
        position: "absolute",
        bottom: 0,
        left: "50%",
        transform: "translate(-50%, 100%)",
        display: "flex",
        gap: 1.5,
        opacity: 0,
        transformOrigin: "bottom",
        transition: "opacity 0.3s ease, transform 0.3s ease",
        "&.show": {
          opacity: 1,
          transform: "translate(-50%, 0)",
        },
      }}
      className={`product-action-buttons ${className || ""}`}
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
                  marginBottom: "- 4px",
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
              transition: "all 0.75s ease",
              "&:hover": {
                backgroundColor: "primary.main",
                "& svg": { color: "#fff" },
                transform: "scale(1.1) rotate(360deg)",
                boxShadow: "0 0 12px rgba(25,118,210,0.4)",
                animation: "pulseRing 0.8s ease-out",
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
