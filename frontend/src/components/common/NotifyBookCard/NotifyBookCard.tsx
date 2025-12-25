import {
  Card,
  CardMedia,
  CardContent,
  Typography,
  Box,
  styled,
} from "@mui/material";

import productImage from "../../../assets/test_product.png";

interface ProductCardProps {
  title: string;
  oldPrice: string;
  newPrice: string;
  discount: string;
}

// Thẻ Card
const StyledCard = styled(Card)(({ theme }) => ({
  boxShadow: "none",
  textAlign: "center",
  position: "relative",
  backgroundColor: "transparent",
  maxWidth: 200,
  margin: "0 auto",
}));

// Badge giảm giá
const DiscountBadge = styled(Box)(({ theme }) => ({
  backgroundColor: "rgb(237, 28, 36)",
  color: "white",
  padding: "2px 6px",
  borderRadius: "4px",
  fontSize: "0.8rem",
  fontWeight: "bold",
}));

const NotifyBookCard = ({
  title,
  oldPrice,
  newPrice,
  discount,
}: ProductCardProps) => {
  return (
    <StyledCard>
      <CardMedia
        component="img"
        image={productImage}
        alt={title}
        sx={{
          height: 220,
          objectFit: "contain",
          margin: "0 auto",
        }}
      />
      <CardContent sx={{ padding: 1 }}>
        <Typography
          variant="body1"
          sx={{
            height: "40px",
            overflow: "hidden",
            textOverflow: "ellipsis",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            textAlign: "center",
            lineHeight: 1.3,
            px: 1,
            mb: 1,
          }}
        >
          {title}
        </Typography>

        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "baseline",
            gap: 1,
            mt: 1,
          }}
        >
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ textDecoration: "line-through" }}
          >
            {oldPrice}
          </Typography>
          <Typography
            variant="body1"
            fontWeight="bold"
            sx={{ color: "rgb(237, 28, 36)" }}
          >
            {newPrice}
          </Typography>
          <DiscountBadge>{discount}</DiscountBadge>
        </Box>
      </CardContent>
    </StyledCard>
  );
};

export default NotifyBookCard;