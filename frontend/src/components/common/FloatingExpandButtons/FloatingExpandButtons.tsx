import React, { useState } from "react";
import { Box, IconButton, Tooltip } from "@mui/material";
import {
  ZoomIn,
  Visibility,
  ShoppingCartCheckout,
  Add,
} from "@mui/icons-material";
import { styled } from "@mui/material/styles";

interface FloatingExpandButtonsProps {
  onSearch?: () => void;
  onPreview?: () => void;
  onAddToCart?: () => void;
}

const FloatingExpandButtons: React.FC<FloatingExpandButtonsProps> = ({
  onSearch,
  onPreview,
  onAddToCart,
}) => {
  const [open, setOpen] = useState(false);

  const actions = [
    { Icon: ZoomIn, handler: onSearch },
    { Icon: Visibility, handler: onPreview },
    { Icon: ShoppingCartCheckout, handler: onAddToCart },
  ];

  // Kích thước
  const mainSize = 44; // nút +
  const actionSize = 38;
  const gap = 2;
  const totalWidth = mainSize + (actionSize + gap) * 2;

  /* ------------------------------ STYLE BUTTONS ------------------------------ */

  /** ✔ Nút + với style giống ArrowButton */
  const PlusButton = styled(IconButton)(({ theme }) => ({
    width: mainSize,
    height: mainSize,
    borderRadius: "50%",
    backgroundColor: "#fff",
    border: `1px solid ${theme.palette.primary.main}`,
    color: theme.palette.primary.main,
    transition: "all 0.25s ease",
    boxShadow: "none",
    "&:hover": {
      backgroundColor: theme.palette.primary.main,
      color: "#fff",
    },
    "& svg": { width: 24, height: 24 },
  }));

  /** Nút action*/
  const ActionButton = styled(IconButton)(({ theme }) => ({
    width: actionSize,
    height: actionSize,
    backgroundColor: "rgba(255,255,255,0.8)",
    border: `1px solid ${theme.palette.primary.main}`,
    boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
    transition: "all 0.3s ease",

    "& svg": {
      width: 20,
      height: 20,
      color: "#222",
      transition: "transform 0.75s ease, color 0.3s ease",
    },

    "&:hover": {
      backgroundColor: theme.palette.primary.main,
      boxShadow: "0 0 12px rgba(25,118,210,0.4)",

      "& svg": {
        color: "#fff",
        transform: "rotate(360deg)",
      },
    },
  }));

  /* ------------------------------ RETURN VIEW ------------------------------ */

  return (
    <Box
      sx={{
        position: "absolute",
        top: 16,
        left: 16,
        width: totalWidth,
        height: mainSize,
        zIndex: 50,
      }}
      onMouseLeave={() => setOpen(false)}
    >
      {/* 3 NÚT ACTION */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          gap,
          paddingRight: 1,
        }}
      >
        {actions.map(({ Icon, handler }, i) => (
          <Tooltip
            key={i}
            title={
              i === 0 ? "Xem nhanh" : i === 1 ? "Chi tiết" : "Thêm vào giỏ"
            }
            placement="bottom"
            enterDelay={150}
            slotProps={{
              popper: {
                sx: {
                  "& .MuiTooltip-tooltip": {
                    marginTop: "-8px", // kéo tooltip lên gần nút
                  },
                },
              },
            }}
          >
            <ActionButton
              onClick={handler}
              sx={{
                width: "44px",
                height: "44px",
                opacity: open ? 1 : 0,
                pointerEvents: open ? "auto" : "none",
                transform: open ? "translateX(0)" : "translateX(-10px)",
                transition: `opacity 0.22s ease ${
                  i * 0.04
                }s, transform 0.22s ease ${i * 0.04}s`,
              }}
            >
              <Icon />
            </ActionButton>
          </Tooltip>
        ))}
      </Box>

      {/* NÚT + */}
      <PlusButton
        onMouseEnter={() => setOpen(true)}
        sx={{
          position: "absolute",
          left: 0,
          top: "50%",
          transform: open
            ? "translateY(-50%) scale(0.7)"
            : "translateY(-50%) scale(1)",
          opacity: open ? 0 : 1,
          pointerEvents: open ? "none" : "auto",
        }}
      >
        <Add />
      </PlusButton>
    </Box>
  );
};

export default FloatingExpandButtons;
