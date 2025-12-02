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
import type { Cart } from "../../../../../types/Cart";

interface CartDetailViewModalProps {
  open: boolean;
  onClose: () => void;
  cart: Cart | null;
  onSuccess?: () => void;
}

const currency = (value: number | undefined) =>
  new Intl.NumberFormat("vi-VN").format(value ?? 0) + " VNĐ";

const CartItemViewModal: React.FC<CartDetailViewModalProps> = ({
  open,
  onClose,
  cart,
}) => {
  if (!cart) return null;

  const items = cart.items ?? [];

  const totalAmount =
    cart.totalAmount ??
    items.reduce((sum, it) => sum + (it.price ?? 0) * (it.quantity ?? 0), 0);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      aria-labelledby="cart-detail-title"
    >
      <DialogTitle id="cart-detail-title">
        Chi tiết giỏ hàng {cart._id}
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2}>
          <Grid size={6}>
            <Typography variant="body1">
              <strong>Khách hàng:</strong> {cart.account?.username ?? "N/A"} (
              {cart.account?.firstName ?? ""} {cart.account?.lastName ?? ""})
            </Typography>
          </Grid>
          <Grid size={6}>
            <Typography variant="body1">
              <strong>Ngày tạo:</strong>{" "}
              {cart.createdAt
                ? new Date(cart.createdAt).toLocaleString("vi-VN")
                : "N/A"}
            </Typography>
          </Grid>

          {/* ---- EXISTING ITEMS (VIEW ONLY) ---- */}
          <Grid size={12}>
            <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>
              Chi tiết sản phẩm hiện có
            </Typography>

            {items.length === 0 ? (
              <Typography variant="body2">Không có sản phẩm</Typography>
            ) : (
              items.map((d, idx) => (
                <Box
                  key={d._id ?? d.bookId ?? idx}
                  display="flex"
                  gap={2}
                  mb={1}
                  sx={{ fontSize: 14, borderBottom: "1px solid #eee", pb: 1 }}
                >
                  <Typography sx={{ width: 200 }}>
                    <strong>Sản phẩm:</strong> {d.book?.title ?? d.bookId}
                  </Typography>
                  <Typography sx={{ width: 80 }}>
                    <strong>SL:</strong> {d.quantity ?? 0}
                  </Typography>
                  <Typography sx={{ width: 100 }}>
                    <strong>Giá:</strong> {currency(d.price)}
                  </Typography>
                  <Typography sx={{ width: 120 }}>
                    <strong>Thành tiền:</strong>{" "}
                    {currency((d.price ?? 0) * (d.quantity ?? 0))}
                  </Typography>
                </Box>
              ))
            )}

            <Typography variant="subtitle2" sx={{ mt: 2 }}>
              <strong>Tổng tiền hiện tại:</strong> {currency(totalAmount)}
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

export default CartItemViewModal;
