import { Box } from "@mui/material";
import { Link } from "react-router-dom";
import logoDark from "../../../assets/logo_xanh_dam.png";
import logoLight from "../../../assets/logo_trang.png";

interface LogoProps {
  variant?: "dark" | "light";
  height?: number;
  widthRatio?: number; // 0.75 = 75%
}

const Logo = ({
  variant = "dark",
  height = 48,
  widthRatio = 0.75,
}: LogoProps) => {
  const logoSrc = variant === "light" ? logoLight : logoDark;

  return (
    <Box
      component={Link}
      to="/"
      sx={{
        display: "flex",
        alignItems: "center",
        textDecoration: "none",
        height, // giới hạn chiều cao tổng thể
      }}
    >
      <Box
        component="img"
        src={logoSrc}
        alt="Mùi Mực"
        sx={{
          height: "100%", // chiếm toàn bộ chiều cao cha
          width: `${widthRatio * 100}%`, // tỉ lệ chiều rộng (ví dụ 0.75 = 75%)
          objectFit: "contain",
        }}
      />
    </Box>
  );
};

export default Logo;
