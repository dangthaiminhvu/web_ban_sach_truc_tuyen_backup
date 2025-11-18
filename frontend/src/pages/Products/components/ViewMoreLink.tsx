import { Box, Link } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

type ViewMoreLinkProps = {
  to: string;
  label?: string; // Mặc định là "Xem tất cả"
  sx?: object;
};

export default function ViewMoreLink({ to, label = "Xem tất cả", sx }: ViewMoreLinkProps) {
  const defaultSx = {
    textAlign: "right",
    p: "15px",
  };

  const mergedSx = sx ? { ...defaultSx, ...sx } : defaultSx;

  return (
    <Box sx={mergedSx}>
      <Link
        component={RouterLink}
        to={to}
        sx={{
          color: "#000000",
          textDecoration: "none",
          fontSize: 14,
          "&:hover": {
            color: "primary.main",
          },
        }}
      >
        {label} →
      </Link>
    </Box>
  );
}

