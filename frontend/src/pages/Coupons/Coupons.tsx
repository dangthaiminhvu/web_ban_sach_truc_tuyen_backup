import {
  Container,
  Box,
  Grid,
  styled,
  Paper,
} from "@mui/material";
// Import các components
import VoucherCard from "../../components/common/VoucherCard/VoucherCard";
import SectionTitle from "../../components/common/SectionTitle/SectionTitle";
import FlashSaleBanner from "../../components/common/FlashSaleBanner/FlashSaleBanner";
import FlashSaleTabs from "../../components/common/FlashSaleTabs/FlashSaleTabs";
import FlashSaleProductCard from "../../components/common/FlashSaleProductCard/FlashSaleProductCard";
// import { useEffect, useState } from "react";
// import { getVouchers } from "../../services/voucherService"; 
// import { Voucher } from "../../types"; 

//--- Dữ liệu giả lập (Giữ nguyên) ---
const firstTimeVouchers = [
  {
    id: 1,
    voucherType: "shipping" as const,
    leftTopBadge: "Khách hàng mới",
    leftMainText: "FREE SHIP",
    leftBottomText: "Giảm tối đa 500K",
    rightTopBadge: "Số lượng có hạn",
    rightMainText: "Giảm tối đa 500K",
    rightConditionText: "Đơn tối thiểu 0Đ",
  },
  {
    id: 3,
    voucherType: "all" as const, 
    leftTopBadge: "Khách hàng mới", 
    leftMainText: "Toàn loại sách",
    rightTopBadge: "Số lượng có hạn",
    rightMainText: "Giảm 50K",
    rightConditionText: "Đơn tối thiểu 200K",
  },
];

const brandVouchers = [
  { id: 4, type: "all" as const, title: "Giảm tối đa 10K", cond: "Đơn tối thiểu 50.000Đ" },
  { id: 5, type: "all" as const, title: "Giảm tối đa 10K", cond: "Đơn tối thiểu 20.000Đ" },
  { id: 6, type: "all" as const, title: "Giảm tối đa 60K", cond: "Đơn tối thiểu 50.000Đ" },
  { id: 7, type: "all" as const, title: "Giảm tối đa 10K", cond: "Đơn tối thiểu 50.000Đ" },
  { id: 8, type: "all" as const, title: "Giảm tối đa 2K", cond: "Đơn tối thiểu 0Đ" },
  { id: 9, type: "all" as const, title: "Giảm tối đa 3K", cond: "Đơn tối thiểu 0Đ" },
  { id: 10, type: "all" as const, title: "Giảm tối đa 2K", cond: "Đơn tối thiểu 0Đ" },
  { id: 11, type: "all" as const, title: "Giảm tối đa 3K", cond: "Đơn tối thiểu 0Đ" },
];

const flashSaleProducts = [
  { id: 1, title: "Sách: Biến Mọi Thứ Thành Tiền", old: "60.000 VNĐ", new: "48.000 VNĐ", d: "-20%" },
  { id: 2, title: "Sách: Tinh Hoa Kinh Tế Học", old: "60.000 VNĐ", new: "48.000 VNĐ", d: "-20%" },
  { id: 3, title: "Sách: Kinh Tế Học Hài Hước", old: "60.000 VNĐ", new: "48.000 VNĐ", d: "-20%" },
  { id: 4, title: "Sách: Kế Toán Vỉa Hè", old: "60.000 VNĐ", new: "48.000 VNĐ", d: "-20%" },
];
//--- Hết dữ liệu giả lập ---

// Khối <Paper> màu trắng cho các voucher (SỬA LẠI KHOẢNG CÁCH)
const WhiteVoucherContainer = styled(Paper)(({ theme }) => ({
  marginTop: theme.spacing(2.5), // SỬA: Giảm margin top xuống 20px
  padding: theme.spacing(2.5), 
  borderRadius: "8px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
  backgroundColor: "white",
}));

// Khối <Paper> màu trắng cho Flash Sale (Giữ nguyên)
const FlashSaleContainer = styled(Paper)(({ theme }) => ({
  marginTop: theme.spacing(2),
  padding: theme.spacing(2),
  borderRadius: "8px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
}));

//--- Component trang chính ---

const Coupons = () => {
  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      
      {/* Mục 1: Tiêu đề "ĐƠN ĐẦU TIÊN..." (Căn giữa) */}
      <Box sx={{ display: "flex", justifyContent: "center" }}> 
        <SectionTitle title="ĐƠN ĐẦU TIÊN NHẬN FREESHIP 0Đ" />
      </Box>

      {/* Mục 2: Khối Voucher (Đơn đầu tiên) */}
      <WhiteVoucherContainer> {/* Sẽ có mt: 2.5 (20px) */}
        <Grid container spacing={2.5}>
          {firstTimeVouchers.map((voucher) => (
            <Grid key={voucher.id} size={{ xs: 12, md: 6 }}>
              <VoucherCard
                voucherType={voucher.voucherType}
                leftTopBadge={voucher.leftTopBadge}
                leftMainText={voucher.leftMainText}
                leftBottomText={voucher.leftBottomText}
                rightTopBadge={voucher.rightTopBadge}
                rightMainText={voucher.rightMainText}
                rightConditionText={voucher.rightConditionText}
              />
            </Grid>
          ))}
        </Grid>
      </WhiteVoucherContainer>

      {/* Mục 3: Tiêu đề "DEAL XỊN..." (SỬA LẠI KHOẢNG CÁCH) */}
      <Box sx={{ display: "flex", justifyContent: "center", mt: 2.5 }}> 
        {/* SỬA: Giảm margin top xuống 20px */}
        <SectionTitle title="DEAL XỊN CHO BẠN LẦN ĐẦU SỬ DỤNG" />
      </Box>

      {/* Mục 4: Tiêu đề "VOUCHER THƯƠNG HIỆU" (SỬA LẠI KHOẢNG CÁCH) */}
      <Box sx={{ display: "flex", justifyContent: "center", mt: 2.5 }}> 
        {/* SỬA: Giảm margin top xuống 20px */}
        <SectionTitle title="VOUCHER THƯƠNG HIỆU" />
      </Box>

      {/* Mục 5: Khối Voucher (Thương hiệu) */}
      <WhiteVoucherContainer> {/* Sẽ có mt: 2.5 (20px) */}
        <Grid container spacing={2.5}>
          {brandVouchers.map((voucher) => (
            <Grid key={voucher.id} size={{ xs: 12, md: 6 }}>
              <VoucherCard
                voucherType={voucher.type}
                leftMainText="Toàn loại sách"
                rightTopBadge="Số lượng có hạn"
                rightMainText={voucher.title}
                rightConditionText={voucher.cond}
              />
            </Grid>
          ))}
        </Grid>
      </WhiteVoucherContainer>

      {/* Mục 6: FLASH SALE (SỬA LẠI KHOẢNG CÁCH) */}
      <Box sx={{ mt: 2.5 }}> {/* SỬA: Thêm Box bọc ngoài với mt 20px */}
        <FlashSaleBanner /> 
      </Box>
      <FlashSaleContainer>
        <FlashSaleTabs />
        <Box sx={{ mt: 3, py: 1 }}>
          <Grid container spacing={2} justifyContent="center">
            {flashSaleProducts.map((product) => (
              <Grid key={product.id} size={{ xs: 6, md: 3 }}>
                <FlashSaleProductCard
                  title={product.title}
                  oldPrice={product.old}
                  newPrice={product.new}
                  discount={product.d}
                />
              </Grid>
            ))}
          </Grid>
        </Box>
      </FlashSaleContainer>
    </Container>
  );
};

export default Coupons;