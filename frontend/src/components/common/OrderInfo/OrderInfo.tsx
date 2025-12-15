import { Box, Paper, Typography, Chip, Button } from "@mui/material";
import {
  CheckCircle2,
  DollarSign,
  Package,
  MapPin,
  FileText,
} from "lucide-react";
import type { Order } from "../../../types/Order";

// Hàm format thời gian tương đối
const formatTimeAgo = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return "Vài giây trước";
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return minutes === 1 ? "1 phút trước" : `Vài phút trước`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return hours === 1 ? "1 giờ trước" : `Vài giờ trước`;
  } else {
    const days = Math.floor(diffInSeconds / 86400);
    return days === 1 ? "1 ngày trước" : `${days} ngày trước`;
  }
};

// Hàm format phương thức thanh toán
const getPaymentMethodInfo = (method: string) => {
  const methods: Record<string, { label: string; icon: string }> = {
    CASH: {
      label: "Thanh toán khi nhận hàng",
      icon: "💰",
    },
    CREDIT_CARD: {
      label: "Chuyển khoản qua QR",
      icon: "💳",
    },
    BANK_TRANSFER: {
      label: "Chuyển khoản ngân hàng",
      icon: "🏦",
    },
  };
  return methods[method] || { label: method, icon: "💵" };
};
 
// Hàm format trạng thái giao hàng
const getDeliveryStatusInfo = (status: string) => {
  const statuses: Record<
    string,
    { label: string; color: "success" | "warning" | "error" | "default" }
  > = {
    PENDING: {
      label: "Đang chuẩn bị hàng",
      color: "warning",
    },
    SHIPPED: {
      label: "Đang giao hàng",
      color: "default",
    },
    COMPLETED: {
      label: "Giao hàng thành công",
      color: "success",
    },
    CANCELED: {
      label: "Giao hàng thất bại",
      color: "error",
    },
  };
  return (
    statuses[status] || { label: status, color: "default" }
  );
};

// Hàm format trạng thái đơn hàng
const getOrderStatusInfo = (status: string) => {
  const statuses: Record<string, { label: string; color: string }> = {
    PENDING: { label: "Đang xử lý", color: "#ff9800" },
    PAID: { label: "Đã thanh toán", color: "#2196f3" },
    SHIPPED: { label: "Đã giao hàng", color: "#2196f3" },
    COMPLETED: { label: "Đặt hàng thành công", color: "#4caf50" },
    CANCELED: { label: "Đã hủy", color: "#f44336" },
  };
  return statuses[status] || { label: status, color: "#757575" };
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
  const orderStatus = getOrderStatusInfo(order.status);
  const paymentInfo = getPaymentMethodInfo(order.paymentMethod);
  const deliveryStatus = getDeliveryStatusInfo(order.status);

  return (
    <Paper
      onClick={onClick}
      sx={{
        p: 3,
        borderRadius: "8px",
        cursor: onClick ? "pointer" : "default",
        border: isSelected ? "2px solid" : "1px solid",
        borderColor: isSelected ? "primary.main" : "divider",
        "&:hover": onClick
          ? {
              boxShadow: 3,
            }
          : {},
      }}
    >
      {/* Trạng thái đơn hàng */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          mb: 2,
        }}
      >
        <CheckCircle2
          size={20}
          color={orderStatus.color}
          style={{ fill: orderStatus.color }}
        />
        <Typography
          variant="body1"
          sx={{ fontWeight: 600, color: orderStatus.color }}
        >
          {orderStatus.label}
        </Typography>
      </Box>

      {/* Mã đơn hàng và thời gian */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Đơn hàng #{order._id.slice(-4).toUpperCase()}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {order.createdAt
            ? formatTimeAgo(order.createdAt)
            : formatTimeAgo(order.orderDate)}
        </Typography>
      </Box>

      {/* Phương thức thanh toán */}
      <Box sx={{ mb: 2 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            mb: 1,
          }}
        >
          <DollarSign size={18} color="#4caf50" />
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {paymentInfo.label}
          </Typography>
        </Box>
        <Box sx={{ pl: 4, display: "flex", flexDirection: "column", gap: 0.5 }}>
          <Typography variant="body2" color="text.secondary">
            Tổng đơn:{" "}
            <span style={{ fontWeight: 600 }}>
              {order.totalAmount.toLocaleString("vi-VN")}₫
            </span>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Cần thanh toán:{" "}
            <span style={{ fontWeight: 600 }}>
              {order.totalAmount.toLocaleString("vi-VN")}₫
            </span>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Phương thức: {paymentInfo.label}
          </Typography>
        </Box>
      </Box>

      {/* Trạng thái giao hàng */}
      <Box sx={{ mb: 2 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            mb: 1,
          }}
        >
          <Package
            size={18}
            color={
              deliveryStatus.color === "success"
                ? "#4caf50"
                : deliveryStatus.color === "error"
                  ? "#f44336"
                  : "#ff9800"
            }
          />
          <Chip
            label={deliveryStatus.label}
            color={deliveryStatus.color}
            size="small"
            sx={{ fontWeight: 600 }}
          />
        </Box>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ pl: 4 }}
        >
          Giao hàng tận nơi
        </Typography>
      </Box>

      {/* Địa chỉ giao hàng */}
      <Box sx={{ mb: 2 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            gap: 1,
          }}
        >
          <MapPin size={18} color="#757575" />
          <Box sx={{ flex: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {(() => {
                // Lấy tên người nhận từ order.accountId hoặc order.customer
                let recipientName = "";
                if (order.customer?.name) {
                  recipientName = order.customer.name;
                } else if (typeof order.accountId === "object" && order.accountId) {
                  const account = order.accountId as any;
                  recipientName = `${account.firstName || ""} ${account.lastName || ""}`.trim() || account.username || "";
                }
                
                return recipientName ? `${recipientName} - ${order.shippingAddress}` : order.shippingAddress;
              })()}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Hóa đơn điện tử */}
      <Box>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <FileText size={18} color="#757575" />
            <Typography variant="body2">Hóa đơn điện tử</Typography>
          </Box>
          <Button
            variant="text"
            size="small"
            sx={{ textTransform: "none" }}
            onClick={(e) => {
              e.stopPropagation();
              // TODO: Xử lý xuất hóa đơn
              alert("Chức năng xuất hóa đơn đang được phát triển");
            }}
          >
            Yêu cầu xuất &gt;
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}

