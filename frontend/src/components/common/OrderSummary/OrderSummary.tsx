import { useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Divider,
  TextField,
  Button,
  InputAdornment,
} from "@mui/material";
import { ArrowDownIcon, ArrowUpIcon, Tag } from "lucide-react";
import type { Order } from "../../../types/Order";

interface OrderSummaryProps {
  order: Order;
  deliveryMethod?: string; // Phương thức giao hàng để tính phí vận chuyển
  showVoucher?: boolean;
  showPlaceOrderButton?: boolean;
  onPlaceOrder?: () => void;
  onVoucherApply?: (voucherCode: string) => void;
  isSubmitting?: boolean;
}

export default function OrderSummary({
  order,
  deliveryMethod = "home",
  showVoucher = false,
  showPlaceOrderButton = false,
  onPlaceOrder,
  onVoucherApply,
  isSubmitting = false,
}: OrderSummaryProps) {
  const [voucherCode, setVoucherCode] = useState("");
  const [showAllItems, setShowAllItems] = useState(false);

  // Tính tổng tiền hàng
  const calculateSubtotal = (order: Order) => {
    return order.orderDetails.reduce(
      (sum, detail) => sum + detail.price * detail.quantity,
      0
    );
  };

  // Tính phí vận chuyển dựa trên phương thức giao hàng
  const calculateShippingFee = (method: string): number => {
    switch (method) {
      case "home":
        return 15000;
      case "express":
        return 30000;
      case "store":
        return 0;
      default:
        return 0;
    }
  };

  const handleApplyVoucher = () => {
    if (voucherCode.trim() && onVoucherApply) {
      onVoucherApply(voucherCode.trim());
    }
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {/* Giỏ hàng */}
      <Paper sx={{ p: 3, borderRadius: "8px" }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
          Giỏ hàng
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          {(showAllItems ? order.orderDetails : order.orderDetails.slice(0, 3)).map((detail, index) => (
            <Box
              key={detail._id || index}
              sx={{
                display: "flex",
                gap: 2,
                alignItems: "center",
              }}
            >
              {detail.book?.coverImageUrl && (
                <Box
                  component="img"
                  src={detail.book.coverImageUrl}
                  alt={detail.book.title}
                  sx={{
                    width: 60,
                    height: 80,
                    objectFit: "cover",
                    borderRadius: "4px",
                  }}
                />
              )}
              <Box sx={{ flex: 1 }}>
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 500, mb: 0.4 }}
                >
                  Sách: {detail.book?.title || "Sản phẩm"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Số lượng: x{detail.quantity}
                </Typography>
                <Box sx={{ display: "flex", gap: 1, alignItems: "center", mt: 0.4 }}>
                  {typeof detail.book?.oldPrice === "number" && detail.book.oldPrice > 0 && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      minWidth="6vh"
                      sx={{ textDecoration: "line-through" }}
                    >
                      {detail.book.oldPrice.toLocaleString("vi-VN")}₫
                    </Typography>
                  )}
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 600, color: "primary.main" }}
                  >
                    {detail.price.toLocaleString("vi-VN")}₫
                  </Typography>
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
        {order.orderDetails.length > 3 && (
          <Box sx={{ mt: 1.5, textAlign: "center" }}>
            <Button
              variant="text"
              size="small"
              disableRipple // tắt hiệu ứng ripple khi click
              onClick={() => setShowAllItems((prev) => !prev)}
              sx={{
                textTransform: "none",
                p: 0,
                minWidth: "auto",
                "&:hover": {
                  backgroundColor: "transparent",
                  textDecoration: "underline",
                }
              }}
            >
              {showAllItems ? "Thu gọn" : "Xem thêm"} 
              {showAllItems ? (<ArrowUpIcon size={12} style={{ marginLeft: 4 }} />) : (<ArrowDownIcon size={12} style={{ marginLeft: 4 }} />)}
            </Button>
          </Box>
        )}
      </Paper>

      {/* Mã khuyến mãi */}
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
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "8px",
                },
              }}
            />
            <Button
              variant="contained"
              onClick={handleApplyVoucher}
              sx={{
                borderRadius: "8px",
                textTransform: "none",
                bgcolor: "primary.main",
                "&:hover": {
                  bgcolor: "primary.dark",
                },
              }}
            >
              Áp dụng
            </Button>
          </Box>
        </Paper>
      )}

      {/* Tóm tắt đơn hàng */}
      <Paper sx={{ p: 3, borderRadius: "8px" }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
          Tóm tắt đơn hàng
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <Typography variant="body2" color="text.secondary">
              Tổng tiền hàng:
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {calculateSubtotal(order).toLocaleString("vi-VN")}₫
            </Typography>
          </Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <Typography variant="body2" color="text.secondary">
              Phí vận chuyển:
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {calculateShippingFee(deliveryMethod).toLocaleString("vi-VN")}₫
            </Typography>
          </Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              Tổng thanh toán:
            </Typography>
            <Typography
              variant="body1"
              sx={{ fontWeight: 600, color: "primary.main" }}
            >
              {order.totalAmount.toLocaleString("vi-VN")}₫
            </Typography>
          </Box>
        </Box>
        {showPlaceOrderButton && (
          <>
            <Button
              variant="contained"
              fullWidth
              onClick={onPlaceOrder}
              disabled={isSubmitting || !onPlaceOrder}
              sx={{
                borderRadius: "8px",
                textTransform: "none",
                py: 1.5,
                fontWeight: 600,
                mt: 2,
                bgcolor: "primary.main",
                "&:hover": {
                  bgcolor: "primary.dark",
                },
              }}
            >
              {isSubmitting ? "Đang xử lý..." : "Đặt hàng"}
            </Button>
          </>
        )}
      </Paper>
    </Box>
  );
}

