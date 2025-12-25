import { Box, Paper, Typography, Chip, Button, Divider } from "@mui/material";
import {
  CheckCircle2,
  DollarSign,
  Package,
  MapPin,
  FileText,
  Truck,
} from "lucide-react";
import type { Order } from "../../../types/Order";

// Hàm format thời gian tương đối
const formatTimeAgo = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "Vài giây trước";
  if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return minutes === 1 ? "1 phút trước" : `Vài phút trước`;
  }
  if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return hours === 1 ? "1 giờ trước" : `Vài giờ trước`;
  }
  const days = Math.floor(diffInSeconds / 86400);
  return days === 1 ? "1 ngày trước" : `${days} ngày trước`;
};

// Hàm format phương thức thanh toán
const getPaymentMethodInfo = (method: string) => {
  const methods: Record<string, { label: string; icon: string }> = {
    CASH: { label: "Thanh toán khi nhận hàng", icon: "💰" },
    BANK_TRANSFER: { label: "Chuyển khoản ngân hàng", icon: "🏦" },
    CREDIT_CARD: { label: "Thẻ tín dụng", icon: "💳" },
  };
  return methods[method] || { label: method, icon: "💵" };
};

// Hàm format trạng thái giao hàng
const getDeliveryStatusInfo = (status: string) => {
  const statuses: Record<
    string,
    {
      label: string;
      color: "success" | "warning" | "error" | "default" | "info";
    }
  > = {
    PENDING: { label: "Đang xử lý", color: "warning" },
    PAID: { label: "Đã thanh toán", color: "info" },
    SHIPPED: { label: "Đang giao hàng", color: "info" },
    COMPLETED: { label: "Giao thành công", color: "success" },
    CANCELED: { label: "Đã hủy", color: "error" },
  };
  return statuses[status] || { label: status, color: "default" };
};

// Hàm format trạng thái đơn hàng (để lấy màu icon)
const getOrderStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    PENDING: "#ff9800",
    PAID: "#03a9f4",
    SHIPPED: "#2196f3",
    COMPLETED: "#4caf50",
    CANCELED: "#f44336",
  };
  return colors[status] || "#757575";
};

interface OrderInfoProps {
  order: Order;
  isSelected?: boolean;
  onClick?: () => void;
}

export default function OrderInfo({
  order,
  isSelected = false,
  onClick,
}: OrderInfoProps) {
  const subTotal = order.subTotal || 0;
  const discountAmount = order.discountAmount || 0;
  const shippingFee = order.shippingFee || 0;
  const totalAmount = order.totalAmount || 0;

  const statusColor = getOrderStatusColor(order.status);
  const paymentInfo = getPaymentMethodInfo(order.paymentMethod);
  const deliveryStatus = getDeliveryStatusInfo(order.status);

  // Lấy tên phương thức vận chuyển an toàn
  const shippingMethodName =
    order.shippingMethodId && typeof order.shippingMethodId === "object"
      ? (order.shippingMethodId as any).name
      : "Giao hàng tiêu chuẩn";

  return (
    <Paper
      onClick={onClick}
      elevation={isSelected ? 3 : 1}
      sx={{
        p: 3,
        borderRadius: "8px",
        cursor: onClick ? "pointer" : "default",
        border: isSelected ? "2px solid" : "1px solid",
        borderColor: isSelected ? "primary.main" : "divider",
        transition: "all 0.2s",
        "&:hover": onClick
          ? { boxShadow: 3, borderColor: "primary.light" }
          : {},
      }}
    >
      {/* 1. Header: Trạng thái & Mã đơn */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "start",
          mb: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <CheckCircle2
            size={20}
            color={statusColor}
            style={{ fill: statusColor, color: "white" }}
          />
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 700, color: statusColor }}
          >
            {deliveryStatus.label}
          </Typography>
        </Box>
        <Typography variant="caption" color="text.secondary">
          {order.createdAt
            ? formatTimeAgo(order.createdAt)
            : order.orderDate
            ? formatTimeAgo(order.orderDate)
            : "Vừa xong"}
        </Typography>
      </Box>

      <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
        Đơn hàng #{order._id ? order._id.slice(-6).toUpperCase() : "N/A"}
      </Typography>

      <Divider sx={{ mb: 2 }} />

      {/* 2. Thông tin thanh toán */}
      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}>
          <DollarSign size={18} color="#4caf50" />
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {paymentInfo.label}
          </Typography>
        </Box>
        <Box
          sx={{ pl: 3.8, display: "flex", flexDirection: "column", gap: 0.5 }}
        >
          <Typography variant="caption" color="text.secondary">
            Tổng đơn:{" "}
            <span style={{ fontWeight: 600 }}>
              {subTotal.toLocaleString("vi-VN")}₫
            </span>
          </Typography>
          {discountAmount > 0 && (
            <Typography variant="caption" color="text.secondary">
              Giảm giá:{" "}
              <span style={{ fontWeight: 600, color: "#4caf50" }}>
                {discountAmount.toLocaleString("vi-VN")}₫
              </span>
            </Typography>
          )}
          {shippingFee > 0 && (
            <Typography variant="caption" color="text.secondary">
              Phí vận chuyển:{" "}
              <span style={{ fontWeight: 600 }}>
                {shippingFee.toLocaleString("vi-VN")}₫
              </span>
            </Typography>
          )}
          <Typography variant="body2" sx={{ fontWeight: 500, mt: 0.5 }}>
            Cần thanh toán:{" "}
            <span style={{ color: "#4caf50", fontWeight: 600 }}>
              {totalAmount.toLocaleString("vi-VN")}₫
            </span>
          </Typography>
        </Box>
      </Box>

      {/* 3. Vận chuyển */}
      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}>
          <Truck size={18} color="#2196f3" />
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {shippingMethodName}
          </Typography>
        </Box>
        {shippingFee > 0 && (
          <Typography variant="caption" color="text.secondary" sx={{ pl: 3.8 }}>
            Phí vận chuyển: {shippingFee.toLocaleString("vi-VN")}₫
          </Typography>
        )}
      </Box>

      {/* 4. Tình trạng giao hàng */}
      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Package size={18} color={statusColor} />
          <Chip
            label={deliveryStatus.label}
            color={deliveryStatus.color}
            size="small"
            variant="filled"
            sx={{ minWidth: 150 }}
          />
        </Box>
      </Box>

      {/* 5. Địa chỉ giao hàng */}
      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
          <MapPin size={18} color="#757575" style={{ marginTop: 2 }} />
          <Box sx={{ flex: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {order.receiverName || "Khách hàng"}{" "}
              <span style={{ fontWeight: 400, color: "#757575" }}>
                | {order.receiverPhone || "Không có SĐT"}
              </span>
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {order.shippingAddress || "Chưa có địa chỉ"}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* 6. Footer: Hóa đơn */}
      <Box
        sx={{
          mt: 2,
          pt: 2,
          borderTop: "1px dashed #eee",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <FileText size={16} color="#9e9e9e" />
          <Typography variant="caption" color="text.secondary">
            Hóa đơn điện tử
          </Typography>
        </Box>
        <Button
          variant="text"
          size="small"
          sx={{
            textTransform: "none",
            p: 0,
            minWidth: "auto",
            fontSize: "12px",
          }}
          onClick={(e) => {
            e.stopPropagation();
            alert("Chức năng xuất hóa đơn đang được phát triển");
          }}
        >
          Yêu cầu xuất
        </Button>
      </Box>
    </Paper>
  );
}
