import { useState, useEffect } from "react";
import {
  Container,
  Box,
  Grid,
  styled,
  Paper,
  Typography,
  CircularProgress,
} from "@mui/material";

// Import cac component va service can thiet ---
import VoucherCard from "../../components/common/VoucherCard/VoucherCard";
import Pagination from "../../components/common/Pagination/Pagination";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import { accountVoucherService } from "../../services/accountVoucherService";
import { useAuth } from "../../hooks/useAuth";
import type { AccountVoucher } from "../../types/AccountVoucher";

// --- Styled Components ---

const TitleContainer = styled(Box)(({ theme }) => ({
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
}));

const WhiteVoucherContainer = styled(Paper)(({ theme }) => ({
  marginTop: theme.spacing(2.5),
  padding: theme.spacing(2.5),
  borderRadius: "8px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
  backgroundColor: "white",
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(2),
  maxWidth: "870px",
  margin: "20px auto 0",
}));

const MyCoupons = () => {
  // --- State quan ly danh sach voucher ca nhan ---
  const [accountVouchers, setAccountVouchers] = useState<AccountVoucher[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 10;

  const { isLoggedIn } = useAuth();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  // --- Ham fetch danh sach voucher da luu ---
  useEffect(() => {
    const fetchMyVouchers = async () => {
      if (!isLoggedIn) return;

      setLoading(true);
      try {
        // Goi API lay voucher cua account (isUsedUp mac dinh la false tai backend)
        const res = await accountVoucherService.get(
          currentPage - 1,
          itemsPerPage
        );

        if (res.success) {
          setAccountVouchers(res.data);
          setTotalPages(Math.ceil(res.totalCount / itemsPerPage));
        } else {
          setError("Không thể tải kho voucher của bạn.");
        }
      } catch (err) {
        console.error("Lỗi khi tải voucher cá nhân:", err);
        setError("Lỗi kết nối đến máy chủ.");
      } finally {
        setLoading(false);
      }
    };

    fetchMyVouchers();
  }, [currentPage, isLoggedIn]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <Container maxWidth="lg" sx={{ pt: 2, mb: 4 }}>
      <Breadcrumbs items={[{ label: "Vouchers của tôi" }]} />

      <TitleContainer>
        <Typography
          variant="h6"
          component="h2"
          sx={{ fontWeight: "bold", fontSize: "inherit" }}
        >
          VOUCHERS CỦA TÔI
        </Typography>
      </TitleContainer>

      <WhiteVoucherContainer>
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
            <CircularProgress sx={{ color: "#026E36" }} />
          </Box>
        ) : error ? (
          <Typography color="error" align="center">
            {error}
          </Typography>
        ) : accountVouchers.length === 0 ? (
          <Typography align="center" sx={{ py: 4 }}>
            Bạn chưa lưu voucher nào hoặc đã dùng hết lượt.
          </Typography>
        ) : (
          <Grid container spacing={3} justifyContent="center">
            {accountVouchers.map((item) => {
              const voucher = item.voucher;
              if (!voucher) return null;

              // Logic xử lý văn bản hiển thị giảm giá
              let discountText = "";
              if (voucher.discountType === "PERCENTAGE") {
                discountText = `Giảm ${voucher.discountValue}%`;
              } else {
                discountText = `Giảm ${formatCurrency(voucher.discountValue)}`;
              }

              // Logic xử lý văn bản giảm tối đa
              let maxDiscountText = "";
              if (voucher.maxDiscount && voucher.maxDiscount > 0) {
                maxDiscountText = `Tối đa ${formatCurrency(
                  voucher.maxDiscount
                )}`;
              } else if (voucher.discountType === "FIXED_AMOUNT") {
                maxDiscountText = `Tối đa ${formatCurrency(
                  voucher.discountValue
                )}`;
              } else {
                maxDiscountText = "Không giới hạn";
              }

              const minOrderText = `Đơn tối thiểu ${formatCurrency(
                voucher.minOrderAmount || 0
              )}`;

              return (
                <Grid
                  key={item._id}
                  size={{ xs: 12, lg: 6 }}
                  sx={{ display: "flex", justifyContent: "center" }}
                >
                  <VoucherCard
                    leftMainText="Toàn sàn"
                    discountText={discountText}
                    maxDiscountText={maxDiscountText}
                    minOrderText={minOrderText}
                    // --- Truyen props logic cho MyCoupons ---
                    isMyVoucher={true}
                    code={voucher.code}
                    endDate={voucher.endDate}
                    description={voucher.description}
                  />
                </Grid>
              );
            })}
          </Grid>
        )}

        {totalPages > 1 && (
          <Box sx={{ mt: 1, borderTop: "1px solid #eee" }}>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              maxVisiblePages={5}
              sx={{
                justifyContent: "flex-end",
                padding: "16px 0 0 0",
              }}
            />
          </Box>
        )}
      </WhiteVoucherContainer>
    </Container>
  );
};

export default MyCoupons;
