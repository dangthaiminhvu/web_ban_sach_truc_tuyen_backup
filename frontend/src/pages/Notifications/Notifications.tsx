import { Box, Container, Typography, Grid, Paper, styled } from "@mui/material";
import FlashOnIcon from "@mui/icons-material/FlashOn";

// Import các component
import SectionTitle from "../../components/common/SectionTitle/SectionTitle";
import VoucherCard from "../../components/common/VoucherCard/VoucherCard";
import NotifyBookCard from "../../components/common/NotifyBookCard/NotifyBookCard";

// --- Styled Components cho Khối 1 (Banner Coming Soon) ---
const ComingSoonBanner = styled(Box)(({ theme }) => ({
  backgroundColor: "#026E36",
  color: "white",
  padding: theme.spacing(2, 3),
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  textTransform: "uppercase",
  fontWeight: "bold",
  fontSize: "1.5rem",
  borderRadius: "8px",
  width: "100%",
  gap: theme.spacing(1),
}));

// --- Mock Data (Dữ liệu giả để hiển thị) ---
const bookData = [
  {
    title: "Sách: Cạnh tranh trong thời đại AI",
    oldPrice: "18.000đ",
    newPrice: "15.000đ",
    discount: "-10%",
  },
  {
    title: "Sách: Chiến lược chuyển đổi số",
    oldPrice: "22.000đ",
    newPrice: "18.000đ",
    discount: "-15%",
  },
  {
    title: "Sách: Mở cửa tương lai",
    oldPrice: "25.000đ",
    newPrice: "20.000đ",
    discount: "-20%",
  },
  {
    title: "Sách: AI Super Designer",
    oldPrice: "30.000đ",
    newPrice: "25.000đ",
    discount: "-12%",
  },
];

const voucherData = [
  {
    voucherType: "all" as const,
    leftMainText: "Toàn loại sách",
    rightTopBadge: "Số lượng có hạn",
    rightMainText: "Giảm tối đa 50K",
    rightConditionText: "Đơn tối thiểu 10.000đ",
  },
  {
    voucherType: "all" as const,
    leftMainText: "Toàn loại sách",
    rightTopBadge: "Số lượng có hạn",
    rightMainText: "Giảm tối đa 3K",
    rightConditionText: "Đơn tối thiểu 60.000đ",
  },
  {
    voucherType: "all" as const,
    leftMainText: "Toàn loại sách",
    rightTopBadge: "Số lượng có hạn",
    rightMainText: "Giảm tối đa 30K",
    rightConditionText: "Đơn tối thiểu 5.000đ",
  },
  {
    voucherType: "all" as const,
    leftMainText: "Toàn loại sách",
    rightTopBadge: "Số lượng có hạn",
    rightMainText: "Giảm tối đa 3K",
    rightConditionText: "Đơn tối thiểu 0đ",
  },
  {
    voucherType: "all" as const,
    leftMainText: "Toàn loại sách",
    rightTopBadge: "Số lượng có hạn",
    rightMainText: "Giảm tối đa 10K",
    rightConditionText: "Đơn tối thiểu 0đ",
  },
  {
    voucherType: "all" as const,
    leftMainText: "Toàn loại sách",
    rightTopBadge: "Số lượng có hạn",
    rightMainText: "Giảm tối đa 3K",
    rightConditionText: "Đơn tối thiểu 0đ",
  },
  {
    voucherType: "all" as const,
    leftMainText: "Toàn loại sách",
    rightTopBadge: "Số lượng có hạn",
    rightMainText: "Giảm tối đa 10K",
    rightConditionText: "Đơn tối thiểu 0đ",
  },
  {
    voucherType: "all" as const,
    leftMainText: "Toàn loại sách",
    rightTopBadge: "Số lượng có hạn",
    rightMainText: "Giảm tối đa 10K",
    rightConditionText: "Đơn tối thiểu 99.000đ",
VoucherCard,
  },
];

// --- Component Trang (Phần Body) ---
const Home = () => {
  return (
    <Container maxWidth="md" sx={{ my: 4 }}>
      {/* Khối 1: Banner "COMING SOON" */}
      <ComingSoonBanner>
        <FlashOnIcon sx={{ fontSize: "2rem" }} />
        <Typography
          variant="h6"
          component="h2"
          sx={{ fontWeight: "bold", fontSize: "inherit" }}
        >
          COMING SOON
        </Typography>
      </ComingSoonBanner>

      {/* Khối 2: Sách Công Nghệ (Nền trắng) */}
      <Paper
        sx={{
          mt: 4,
          p: { xs: 2, md: 3 },
          backgroundColor: "white",
          borderRadius: "8px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
          overflow: "hidden", 
        }}
      >
        <Typography variant="h5" fontWeight="bold" sx={{ mb: 2 }}>
          SÁCH CÔNG NGHỆ
        </Typography>

        <Grid container spacing={2.5}>
          {bookData.map((book, index) => (
            <Grid key={index} size={{ xs: 3 }}>
              <NotifyBookCard
                title={book.title}
                oldPrice={book.oldPrice}
                newPrice={book.newPrice}
                discount={book.discount}
              />
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Khối 3: Banner "VOUCHER" */}
      <Box sx={{ mt: 4 }}>
        <SectionTitle title="VÔ VÀN VOUCHER HOT SẮP RA MẮT" />
      </Box>

      {/* Khối 4: Danh Sách Voucher (Nền trắng) */}
      <Paper
        sx={{
          mt: 4,
          p: { xs: 2, md: 3 },
          backgroundColor: "white",
          borderRadius: "8px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
        }}
      >
        <Grid container spacing={2.5}>
          {voucherData.map((voucher, index) => (
            <Grid key={index} size={{ xs: 12, md: 6 }}>
              <VoucherCard
                voucherType={voucher.voucherType}
                leftMainText={voucher.leftMainText}
                rightTopBadge={voucher.rightTopBadge}
                rightMainText={voucher.rightMainText}
                rightConditionText={voucher.rightConditionText}
              />
            </Grid>
          ))}
        </Grid>
      </Paper>
    </Container>
  );
};

export default Home;