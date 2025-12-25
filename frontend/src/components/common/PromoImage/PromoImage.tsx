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
          width: "100%",
          aspectRatio: "1 / 1",
          overflow: "hidden",
          borderRadius: 0,
          "&:hover .overlay": { opacity: 0.2 },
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
            objectFit: "cover",
            objectPosition: "50% 50%",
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
