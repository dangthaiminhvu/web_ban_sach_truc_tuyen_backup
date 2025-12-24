import { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Divider,
  TextField,
  Button,
  InputAdornment,
  CircularProgress,
  Alert,
  IconButton,
  Tooltip,
  Dialog,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import {
  Tag,
  QrCode,
  Copy,
  CheckCircle,
  X as CloseIcon,
  ExternalLink,
} from "lucide-react";
import type { Order } from "../../../types/Order";
import { paymentService } from "../../../services/paymentService";

// Cấu hình tài khoản ngân hàng
const BANK_INFO = {
  BANK_ID: "TPB",
  ACCOUNT_NO: "30102005789",
  ACCOUNT_NAME: "DANG THAI MINH VU",
  TEMPLATE: "compact",
};

interface OrderSummaryProps {
  order: Order;
  showVoucher?: boolean;
  showPlaceOrderButton?: boolean;
  onPlaceOrder?: () => void;
  onVoucherApply?: (voucherCode: string) => void;
  isSubmitting?: boolean;
}

export default function OrderSummary({
  order,
  showVoucher = false,
  showPlaceOrderButton = false,
  onPlaceOrder,
  onVoucherApply,
  isSubmitting = false,
}: OrderSummaryProps) {
  const [voucherCode, setVoucherCode] = useState("");
  const [showAllItems, setShowAllItems] = useState(false);
  const [isCheckingPayment, setIsCheckingPayment] = useState(false);
  const [openPaymentModal, setOpenPaymentModal] = useState(false);

  // --- LOGIC 1: Tính tiền ---
  const subTotal =
    order.subTotal ||
    order.orderDetails.reduce(
      (sum, detail) => sum + detail.price * detail.quantity,
      0
    );

  // --- LOGIC 2: Voucher ---
  const handleApplyVoucher = () => {
    if (voucherCode.trim() && onVoucherApply) {
      onVoucherApply(voucherCode.trim());
    }
  };

  // --- LOGIC 3: Polling kiểm tra thanh toán ---
  useEffect(() => {
    let intervalId: any;

    const shouldCheckPayment =
      order._id !== "temp" &&
      order.status === "PENDING" &&
      order.paymentMethod === "BANK_TRANSFER";

    if (shouldCheckPayment) {
      setIsCheckingPayment(true);
      intervalId = setInterval(async () => {
        try {
          const res = await paymentService.checkPaymentStatus(order._id);
          if (res.isPaid) {
            clearInterval(intervalId);
            setIsCheckingPayment(false);
            setOpenPaymentModal(false);
            alert("Thanh toán thành công! Hệ thống đã xác nhận.");
            window.location.reload();
          }
        } catch (error) {
          console.error("Lỗi check thanh toán", error);
        }
      }, 3000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [order._id, order.status, order.paymentMethod]);

  // --- LOGIC 4: QR Code ---
  const transferContent = `DH${order._id}`;
  const qrUrl = `https://img.vietqr.io/image/${BANK_INFO.BANK_ID}-${
    BANK_INFO.ACCOUNT_NO
  }-${BANK_INFO.TEMPLATE}.png?amount=${
    order.totalAmount
  }&addInfo=${transferContent}&accountName=${encodeURIComponent(
    BANK_INFO.ACCOUNT_NAME
  )}`;

  const handleCopyContent = () => {
    navigator.clipboard.writeText(transferContent);
    // Có thể dùng Snackbar thay alert cho đẹp, nhưng alert tạm cũng được
    alert("Đã sao chép nội dung chuyển khoản!");
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {/* --- NÚT BẤM MỞ MODAL (Thay thế cho cái ảnh QR to đùng) --- */}
      {order._id !== "temp" &&
        order.status === "PENDING" &&
        order.paymentMethod === "BANK_TRANSFER" && (
          <Paper
            elevation={0}
            variant="outlined"
            sx={{
              p: 2,
              borderRadius: "8px",
              border: "1px dashed #1976d2",
              bgcolor: "#f5f9ff",
              textAlign: "center",
            }}
          >
            <Typography variant="subtitle2" color="primary" gutterBottom>
              Đơn hàng đang chờ thanh toán chuyển khoản
            </Typography>
            <Button
              variant="contained"
              color="primary"
              fullWidth
              startIcon={<QrCode size={18} />}
              endIcon={<ExternalLink size={16} />}
              onClick={() => setOpenPaymentModal(true)} // Mở Modal
              sx={{
                borderRadius: "8px",
                textTransform: "none",
                fontWeight: 600,
              }}
            >
              Lấy mã QR thanh toán
            </Button>
          </Paper>
        )}

      {/* --- MODAL (DIALOG) HIỂN THỊ QR --- */}
      <Dialog
        open={openPaymentModal}
        onClose={() => setOpenPaymentModal(false)}
        maxWidth="sm" // Giới hạn chiều rộng modal
        fullWidth
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <QrCode color="#1976d2" />
            <Typography variant="h6" fontWeight={700} color="primary">
              QUÉT MÃ VIETQR
            </Typography>
          </Box>
          <IconButton onClick={() => setOpenPaymentModal(false)}>
            <CloseIcon size={20} />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          {/* Nội dung QR Code được di chuyển vào đây */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              py: 2,
            }}
          >
            {/* Ảnh QR */}
            <Box
              component="img"
              src={qrUrl}
              alt="QR Payment"
              sx={{
                width: "100%",
                maxWidth: "300px", // QR trong modal to rõ hơn
                borderRadius: "8px",
                boxShadow: 3,
                mb: 3,
              }}
            />

            {/* Thông báo trạng thái */}
            <Alert severity="info" sx={{ width: "100%", mb: 3 }}>
              <Typography variant="body2">
                Vui lòng không tắt trình duyệt. Hệ thống sẽ{" "}
                <b>tự động xác nhận</b> ngay khi tiền về (10-30s).
              </Typography>
              {isCheckingPayment && (
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mt: 1 }}
                >
                  <CircularProgress size={16} />
                  <Typography variant="caption" sx={{ fontStyle: "italic" }}>
                    Đang chờ tín hiệu từ ngân hàng...
                  </Typography>
                </Box>
              )}
            </Alert>

            {/* Thông tin chuyển khoản thủ công */}
            <Box
              sx={{
                width: "100%",
                bgcolor: "#f8f9fa",
                p: 2,
                borderRadius: 2,
                border: "1px solid #eee",
              }}
            >
              <Typography
                variant="body2"
                color="text.secondary"
                align="center"
                gutterBottom
              >
                Hoặc chuyển khoản thủ công theo nội dung:
              </Typography>

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 1,
                  mb: 1,
                }}
              >
                <Typography variant="h5" fontWeight={700} color="success.main">
                  {transferContent}
                </Typography>
                <Tooltip title="Sao chép">
                  <IconButton onClick={handleCopyContent} color="primary">
                    <Copy size={20} />
                  </IconButton>
                </Tooltip>
              </Box>

              <Divider sx={{ my: 1 }} />

              <Box
                sx={{ display: "flex", justifyContent: "space-between", px: 2 }}
              >
                <Typography variant="body2" color="text.secondary">
                  Số tiền:
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {order.totalAmount.toLocaleString()}đ
                </Typography>
              </Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  px: 2,
                  mt: 0.5,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Chủ TK:
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {BANK_INFO.ACCOUNT_NAME}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  px: 2,
                  mt: 0.5,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Ngân hàng:
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {BANK_INFO.BANK_ID} - {BANK_INFO.ACCOUNT_NO}
                </Typography>
              </Box>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>

      {/* --- CÁC PHẦN CÒN LẠI (PAID, CART, VOUCHER, SUMMARY) GIỮ NGUYÊN --- */}

      {/* PAID STATUS */}
      {order.status === "PAID" && (
        <Paper
          sx={{
            p: 3,
            borderRadius: "8px",
            bgcolor: "#e8f5e9",
            border: "1px solid #4caf50",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              justifyContent: "center",
            }}
          >
            <CheckCircle size={32} color="#2e7d32" />
            <Box>
              <Typography
                variant="h6"
                sx={{ color: "#2e7d32", fontWeight: 600 }}
              >
                ĐÃ THANH TOÁN
              </Typography>
            </Box>
          </Box>
        </Paper>
      )}

      {/* Giỏ hàng */}
      <Paper sx={{ p: 3, borderRadius: "8px" }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
          Giỏ hàng
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {(showAllItems
            ? order.orderDetails
            : order.orderDetails.slice(0, 3)
          ).map((detail, index) => {
            // Tính toán giá trị hiển thị cho từng sản phẩm
            const currentPrice = detail.price || 0;
            const oldPrice = (detail as any).book.oldPrice || currentPrice;

            return (
              <Box
                key={detail._id || index}
                sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}
              >
                {detail.book?.coverImageUrl && (
                  <Box
                    component="img"
                    src={detail.book.coverImageUrl}
                    sx={{
                      width: 60,
                      height: 80,
                      objectFit: "cover",
                      borderRadius: "4px",
                      border: "1px solid #eee",
                    }}
                  />
                )}
                <Box sx={{ flex: 1 }}>
                  <Typography
                    variant="body2"
                    fontWeight={600}
                    sx={{ lineHeight: 1.2, mb: 0.5 }}
                  >
                    {detail.book?.title || detail.productTitle}
                  </Typography>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                    display="block"
                  >
                    Số lượng: x{detail.quantity}
                  </Typography>

                  {/* PHẦN HIỂN THỊ GIÁ SẢN PHẨM MỚI */}
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      mt: 0.5,
                    }}
                  >
                    {/* Giá hiện tại (giá đã giảm) */}
                    <Typography
                      variant="body2"
                      fontWeight={700}
                      color="primary.main"
                    >
                      {currentPrice.toLocaleString("vi-VN")}₫
                    </Typography>

                    {/* Giá cũ (Gạch ngang) - Lấy từ detail.book.oldPrice */}
                    <Typography
                      variant="caption"
                      sx={{
                        textDecoration: "line-through",
                        color: "text.disabled",
                        fontSize: "0.75rem",
                      }}
                    >
                      {oldPrice.toLocaleString("vi-VN")}₫
                    </Typography>
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
        {order.orderDetails.length > 3 && (
          <Box sx={{ mt: 1.5, textAlign: "center" }}>
            <Button
              size="small"
              onClick={() => setShowAllItems(!showAllItems)}
              sx={{ textTransform: "none" }}
            >
              {showAllItems
                ? "Thu gọn"
                : `Xem thêm ${order.orderDetails.length - 3} sản phẩm`}
            </Button>
          </Box>
        )}
      </Paper>

      {/* Voucher */}
      {showVoucher && (
        <Paper sx={{ p: 3, borderRadius: "8px" }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            Mã khuyến mãi
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField
              placeholder="Nhập mã khuyến mãi"
              value={voucherCode}
              onChange={(e) => setVoucherCode(e.target.value)}
              size="small"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Tag size={18} />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Button
              variant="contained"
              onClick={handleApplyVoucher}
              sx={{ borderRadius: "8px", textTransform: "none" }}
            >
              Áp dụng
            </Button>
          </Box>
        </Paper>
      )}

      {/* Tóm tắt tiền */}
      <Paper sx={{ p: 3, borderRadius: "8px" }}>
        {/* ... (Giữ nguyên code tính tiền đã sửa ở bước trước) ... */}
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
          Tóm tắt đơn hàng
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography variant="body2" color="text.secondary">
              Tổng tiền hàng:
            </Typography>
            <Typography variant="body2" fontWeight={600}>
              {subTotal.toLocaleString()}đ
            </Typography>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography variant="body2" color="text.secondary">
              Phí vận chuyển:
            </Typography>
            <Typography variant="body2" fontWeight={600}>
              {(order.shippingFee || 0).toLocaleString()}đ
            </Typography>
          </Box>
          <Divider sx={{ my: 1 }} />
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography variant="body1" fontWeight={600}>
              Tổng thanh toán:
            </Typography>
            <Typography variant="h6" fontWeight={700} color="primary">
              {order.totalAmount.toLocaleString()}đ
            </Typography>
          </Box>
        </Box>
        {showPlaceOrderButton && (
          <Button
            variant="contained"
            fullWidth
            onClick={onPlaceOrder}
            disabled={isSubmitting}
            sx={{ mt: 2, py: 1.5, borderRadius: "8px" }}
          >
            {isSubmitting ? "Đang xử lý..." : "Đặt hàng"}
          </Button>
        )}
      </Paper>
    </Box>
  );
}
