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

import VoucherCard from "../../components/common/VoucherCard/VoucherCard";
import Pagination from "../../components/common/Pagination/Pagination";
import { voucherService } from "../../services/voucherService";
import type { Voucher } from "../../types/Voucher";

// Import cac service va hook can thiet ---
import { accountVoucherService } from "../../services/accountVoucherService";
import { useAuth } from "../../hooks/useAuth";
import { toast } from "react-toastify";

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

const Coupons = () => {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 10;

  // --- State quan ly voucher da luu va loading cho tung nut ---
  const { isLoggedIn } = useAuth();
  const [savedVoucherIds, setSavedVoucherIds] = useState<Set<string>>(
    new Set()
  );
  const [collectingIds, setCollectingIds] = useState<Set<string>>(new Set());

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  // --- Ham lay danh sach voucher nguoi dung da luu ---
  const fetchSavedVouchers = async () => {
    if (!isLoggedIn) return;
    try {
      const res = await accountVoucherService.get(0, 100);
      if (res.success) {
        const ids = new Set(res.data.map((av) => av.voucherId));
        setSavedVoucherIds(ids);
      }
    } catch (err) {
      console.error("Lỗi khi tải kho voucher cá nhân:", err);
    }
  };

  useEffect(() => {
    const fetchVouchers = async () => {
      setLoading(true);
      try {
        const res = await voucherService.get(currentPage - 1, itemsPerPage, {
          status: "ACTIVE",
          isActive: true,
        });

        if (res.success) {
          setVouchers(res.data);
          setTotalPages(Math.ceil(res.totalCount / itemsPerPage));

          // Sau khi co danh sach voucher, neu da login thi load kho voucher ca nhan de doi trang thai nut
          if (isLoggedIn) {
            await fetchSavedVouchers();
          }
        } else {
          setError("Không thể tải dữ liệu voucher.");
        }
      } catch (err) {
        console.error(err);
        setError("Lỗi kết nối đến máy chủ.");
      } finally {
        setLoading(false);
      }
    };

    fetchVouchers();
  }, [currentPage, isLoggedIn]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // --- Ham xu ly luu voucher ---
  const handleCollectVoucher = async (voucherId: string) => {
    if (!isLoggedIn) {
      toast.warning("Vui lòng đăng nhập để lưu mã giảm giá!");
      return;
    }

    if (collectingIds.has(voucherId)) return;

    setCollectingIds((prev) => new Set(prev).add(voucherId));

    try {
      const res = await accountVoucherService.save(voucherId);
      if (res.success) {
        toast.success(res.message || "Đã lưu voucher vào kho của bạn!");
        setSavedVoucherIds((prev) => new Set(prev).add(voucherId));
      } else {
        toast.error(res.message || "Lưu voucher thất bại.");
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.message || "Lỗi hệ thống khi lưu voucher.";
      toast.error(msg);
    } finally {
      setCollectingIds((prev) => {
        const next = new Set(prev);
        next.delete(voucherId);
        return next;
      });
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <TitleContainer>
        <Typography
          variant="h6"
          component="h2"
          sx={{ fontWeight: "bold", fontSize: "inherit" }}
        >
          VOUCHERS THƯƠNG HIỆU MÙI MỰC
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
        ) : vouchers.length === 0 ? (
          <Typography align="center">Hiện chưa có voucher nào.</Typography>
        ) : (
          <Grid container spacing={3} justifyContent="center">
            {vouchers.map((voucher) => {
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
                  key={voucher._id}
                  size={{ xs: 12, lg: 6 }}
                  sx={{ display: "flex", justifyContent: "center" }}
                >
                  <VoucherCard
                    leftMainText="Toàn sàn"
                    discountText={discountText}
                    maxDiscountText={maxDiscountText}
                    minOrderText={minOrderText}
                    // --- Truyen props logic ---
                    onCollect={() => handleCollectVoucher(voucher._id)}
                    isCollected={savedVoucherIds.has(voucher._id)}
                    isLoading={collectingIds.has(voucher._id)}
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

export default Coupons;
