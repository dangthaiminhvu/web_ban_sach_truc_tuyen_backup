import {
  Card,
  CardMedia,
  CardContent,
  Typography,
  Button,
  Box,
  styled,
} from "@mui/material";

import productImage from "../../../assets/test_product.png";

// Định nghĩa props
interface ProductCardProps {
  title: string;
  oldPrice: string;
  newPrice: string;
  discount: string;
}

// Thẻ Card
const StyledCard = styled(Card)(({ theme }) => ({
  maxWidth: 200,
  boxShadow: "none",
  textAlign: "center",
  position: "relative",
  backgroundColor: "transparent",
}));

// Nút "Mua ngay"
const BuyButton = styled(Button)(({ theme }) => ({
  backgroundColor: "rgb(237, 28, 36)",
  color: "white",
  fontWeight: "bold",
  borderRadius: "8px",
  padding: "8px 24px",
  fontSize: "1rem",
  textTransform: "uppercase", 
  "&:hover": {
    backgroundColor: "rgb(200, 20, 30)",
  },
}));

// Badge giảm giá "-20%"
const DiscountBadge = styled(Box)(({ theme }) => ({
  backgroundColor: "rgb(237, 28, 36)",
  color: "white",
  padding: "2px 6px",
  borderRadius: "4px",
  fontSize: "0.8rem",
  fontWeight: "bold",
}));

const FlashSaleProductCard = ({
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
            textAlign: "center",
            lineHeight: 1.3,
            px: 1,
            mb: 1,
          }}
        >
          {title}
        </Typography>

        {/* Khối chứa giá và badge */}
        <Box sx={{ 
          display: "flex", 
          justifyContent: "center",
          alignItems: "baseline",
          gap: 1,
          mt: 1,
        }}>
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

        {/* Nút Mua Ngay */}
        <Box sx={{ mt: 1.5 }}>
          <BuyButton>Mua ngay</BuyButton>
        </Box>
      </CardContent>
    </StyledCard>
  );
};

export default FlashSaleProductCard;