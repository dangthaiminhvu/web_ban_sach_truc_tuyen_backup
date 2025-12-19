import React, { useState } from "react";
import { Box, IconButton, Tooltip } from "@mui/material";
import {
  ZoomIn,
  Visibility,
  ShoppingCartCheckout,
  Add,
} from "@mui/icons-material";
import { keyframes, styled } from "@mui/material/styles";

interface FloatingExpandButtonsProps {
  onViewDetail?: () => void;
  onPreview?: () => void;
  onAddToCart?: () => void;
}

const FloatingExpandButtons: React.FC<FloatingExpandButtonsProps> = ({
  onViewDetail,
  onPreview,
  onAddToCart,
}) => {
  const [open, setOpen] = useState(false);

  const actions = [
    { Icon: ZoomIn, handler: onPreview },
    { Icon: Visibility, handler: onViewDetail },
    { Icon: ShoppingCartCheckout, handler: onAddToCart },
  ];

  const pulseRing = keyframes`
  0% { transform: scale(0.8); opacity: 0.5; }
  100% { transform: scale(2.4); opacity: 0; }
`;

  const mainSize = 44;
  const actionSize = 44;
  const gap = 3;
  const totalWidth = mainSize + (actionSize + gap) * 2;

  /* ------------------------------ STYLE BUTTONS ------------------------------ */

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

  const ActionButton = styled(IconButton)<{ "data-open"?: boolean }>(
    ({ theme }) => ({
      position: "relative",
      overflow: "visible",

      width: actionSize,
      height: actionSize,
      backgroundColor: "rgba(255,255,255,0.85)",
      border: `1px solid ${theme.palette.primary.main}`,
      boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
      transition: "all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)",

      transform: "scale(0.7) rotate(-90deg)",
      opacity: 0,

      '&[data-open="true"]': {
        transform: "scale(1) rotate(0deg)",
        opacity: 1,
      },

      "& svg": {
        width: 26,
        height: 26,
        color: theme.palette.primary.main,
        transition: "color 0.3s ease",
        zIndex: 2,
      },

      "&:hover": {
        backgroundColor: theme.palette.primary.main,
        boxShadow: "0 0 12px rgba(25,118,210,0.4)",

        transform: "scale(1.1) rotate(360deg)",

        "& svg": {
          color: "#fff",
        },

        "&::before": {
          content: '""',
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          border: `2px solid ${theme.palette.primary.main}`,
          animation: `${pulseRing} 1s cubic-bezier(0.215, 0.61, 0.355, 1) infinite`,
        },
      },
    })
  );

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
              data-open={open}
              onClick={() => handler?.()}
              sx={{
                pointerEvents: open ? "auto" : "none",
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
