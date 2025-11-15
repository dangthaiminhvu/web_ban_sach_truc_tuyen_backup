import {
  Card,
  CardMedia,
  CardContent,
  Typography,
  Button,
  Box,
  styled,
} from "@mui/material";

// Đường dẫn ảnh mẫu bạn đã cung cấp
import productImage from "../../../assets/test_product.png";

// Định nghĩa props
interface ProductCardProps {
  title: string;
  oldPrice: string;
  newPrice: string;
  discount: string;
}

// Thẻ Card (Sửa lại cho nhỏ gọn)
const StyledCard = styled(Card)(({ theme }) => ({
  maxWidth: 200, // Giữ kích thước này
  boxShadow: "none",
  textAlign: "center",
  position: "relative",
  backgroundColor: "transparent", // Không có nền trắng
}));

// Nút "Mua ngay" (Sửa lại)
const BuyButton = styled(Button)(({ theme }) => ({
  backgroundColor: "rgb(237, 28, 36)", // Màu đỏ
  color: "white",
  fontWeight: "bold",
  borderRadius: "8px", // Bo góc
  padding: "8px 24px", // Nhỏ gọn hơn
  fontSize: "1rem", // Nhỏ hơn
  textTransform: "uppercase", 
  "&:hover": {
    backgroundColor: "rgb(200, 20, 30)",
  },
}));

// Badge giảm giá "-20%" (Sửa lại)
const DiscountBadge = styled(Box)(({ theme }) => ({
  backgroundColor: "rgb(237, 28, 36)", // Màu đỏ
  color: "white",
  padding: "2px 6px",
  borderRadius: "4px",
  fontSize: "0.8rem", // Cỡ chữ phù hợp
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
        image={productImage} // Sử dụng ảnh mẫu
        alt={title}
        sx={{
          height: 220, // Giảm chiều cao ảnh
          objectFit: "contain",
          margin: "0 auto",
        }}
      />
      <CardContent sx={{ padding: 1 }}>
        <Typography
          variant="body1" // Dùng body1 cho tên
          sx={{
            height: "40px", // Giới hạn 2 dòng
            overflow: "hidden",
            textOverflow: "ellipsis",
            textAlign: "center",
            lineHeight: 1.3,
            px: 1,
            mb: 1, // Margin bottom
          }}
        >
          {title}
        </Typography>

        {/* Khối chứa giá và badge (Sửa lại) */}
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
            variant="body1" // Giá mới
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