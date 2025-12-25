import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Typography,
  Box,
} from "@mui/material";
import type { Order } from "../../../../../types/Order";

interface OrderDetailModalProps {
  open: boolean;
  onClose: () => void;
  order: Order | null;
  onSuccess?: () => void; // Để reload list orders sau khi add
}

const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  open,
  onClose,
  order,
}) => {
  if (!order) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{
        sx: { height: "80vh" },
      }}
    >
      <DialogTitle>Chi tiết đơn hàng {order._id}</DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2}>
          <Grid size={6}>
            <Typography variant="body1">
              <strong>Khách hàng:</strong> {order.customer?.name || "N/A"}
            </Typography>
          </Grid>
          <Grid size={6}>
            <Typography variant="body1">
              <strong>Ngày đặt:</strong>{" "}
              {new Date(order.orderDate).toLocaleString("vi-VN")}
            </Typography>
          </Grid>
          <Grid size={6}>
            <Typography variant="body1">
              <strong>Trạng thái:</strong> {order.status}
            </Typography>
          </Grid>
          <Grid size={6}>
            <Typography variant="body1">
              <strong>Thanh toán:</strong> {order.paymentMethod}
            </Typography>
          </Grid>
          <Grid size={12}>
            <Typography variant="body1">
              <strong>Địa chỉ giao hàng:</strong> {order.shippingAddress}
            </Typography>
          </Grid>

          {/* ---- EXISTING ORDER DETAILS (VIEW ONLY) ---- */}
          <Grid size={12}>
            <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>
              Chi tiết sản phẩm hiện có
            </Typography>
            {order.orderDetails.map((d, idx) => (
              <Box
                key={idx}
                display="flex"
                gap={2}
                mb={1}
                sx={{ fontSize: 14, borderBottom: "1px solid #eee", pb: 1 }}
              >
                <Typography sx={{ width: 200 }}>
                  <strong>Sản phẩm:</strong> {d.book?.title || d.bookId}
                </Typography>
                <Typography sx={{ width: 80 }}>
                  <strong>SL:</strong> {d.quantity}
                </Typography>
                <Typography sx={{ width: 100 }}>
                  <strong>Giá:</strong> {d.price} VNĐ
                </Typography>
                <Typography sx={{ width: 120 }}>
                  <strong>Thành tiền:</strong>{" "}
                  {(d.price || 0) * (d.quantity || 0)} VNĐ
                </Typography>
              </Box>
            ))}
            <Typography variant="subtitle2" sx={{ mt: 2 }}>
              <strong>Tổng tiền hiện tại:</strong> {order.totalAmount} VNĐ
            </Typography>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Đóng</Button>
      </DialogActions>
    </Dialog>
  );
};

export default OrderDetailModal;
