import { IconButton } from "@mui/material";
import ContactPhoneIcon from "@mui/icons-material/ContactPhone";
import { Link } from "react-router-dom";

const GlowingButton = () => {
  return (
    <IconButton
      component={Link}
      to="/contact"
      sx={(theme) => ({
        width: 62,
        height: 62,
        borderRadius: "50%",
        bgcolor: "primary.main", // màu từ theme
        position: "relative",
        transition: "transform 0.25s ease, opacity 0.25s ease",
        animation: "pulseGlow 2s infinite",

        // Tạo glow dùng màu từ theme (secondary.main)
        boxShadow: `0 0 12px 4px ${theme.palette.primary.main}55`,

        "@keyframes pulseGlow": {
          "0%": {
            boxShadow: `0 0 6px 2px ${theme.palette.primary.main}55`,
          },
          "50%": {
            boxShadow: `0 0 18px 6px ${theme.palette.primary.main}DD`,
          },
          "100%": {
            boxShadow: `0 0 6px 2px ${theme.palette.primary.main}55`,
          },
        },

        // HOVER: chỉ to lên và nhạt *nhẹ* (opacity giảm 5%)
        "&:hover": {
          transform: "scale(1.08)",
          opacity: 0.95, // nhạt 1 chút đúng yêu cầu
          bgcolor: "primary.main", // KHÔNG đổi màu
        },
      })}
    >
      <ContactPhoneIcon sx={{ color: "#fff", fontSize: 28 }} />
    </IconButton>
  );
};

export default GlowingButton;
