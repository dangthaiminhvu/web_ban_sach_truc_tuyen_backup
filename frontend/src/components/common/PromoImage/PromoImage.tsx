import { Box } from "@mui/material";
import { Link } from "react-router-dom";

interface PromoImageProps {
  src: string;
  alt: string;
  to?: string;
}

const PromoImage: React.FC<PromoImageProps> = ({
  src,
  alt,
  to = "/products/detail",
}) => {
  return (
    <Link to={to}>
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          display: "inline-block", // Để fit với img
          width: "100%", // Giả sử chiếm hết width container, có thể chỉnh
          "&:hover .overlay": {
            opacity: 0.2, // Che trắng mờ khi hover
          },
          pb: 1.5,
        }}
      >
        <Box
          component="img"
          src={src}
          alt={alt}
          sx={{
            width: "100%",
            height: "auto",
            display: "block",
          }}
        />
        <Box
          className="overlay"
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            bgcolor: "white",
            opacity: 0,
            transition: "opacity 0.3s ease",
          }}
        />
      </Box>
    </Link>
  );
};

export default PromoImage;
