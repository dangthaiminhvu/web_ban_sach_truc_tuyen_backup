import { IconButton, useTheme } from "@mui/material";
import React from "react";

interface Props {
  children: React.ReactNode; // icon
  size?: number; // đường kính
  onClick?: () => void;
  component?: any;
  to?: string;
  sx?: object;
}

const CircleHoverButton: React.FC<Props> = ({
  children,
  size = 48,
  onClick,
  component,
  to,
  sx = {},
}) => {
  const theme = useTheme();

  return (
    <IconButton
      component={component}
      to={to}
      onClick={onClick}
      disableRipple
      sx={{
        width: size,
        height: size,
        borderRadius: "50%",
        position: "relative",
        overflow: "hidden",
        backgroundColor: "background.paper",
        color: theme.palette.text.primary,
        transition: "color 250ms ease",
        border: `1px solid ${theme.palette.primary.main}`,

        // ----- Hiệu ứng tô màu từ dưới lên -----
        backgroundImage: `linear-gradient(${theme.palette.primary.main}, ${theme.palette.primary.main})`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "bottom",
        backgroundSize: "100% 0%",
        transitionProperty: "background-size, color",
        transitionDuration: "300ms",
        transitionTimingFunction: "cubic-bezier(0.2,0.8,0.2,1)",

        "&:hover": {
          backgroundSize: "100% 100%",
          color: "#fff", // icon trắng
        },

        "& svg": {
          transition: "inherit",
        },

        ...sx,
      }}
    >
      {children}
    </IconButton>
  );
};

export default CircleHoverButton;
