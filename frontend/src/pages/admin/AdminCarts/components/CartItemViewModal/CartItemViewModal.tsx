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
import type { CartItem } from "../../../../../types/CartItem";
import type { Account } from "../../../../../types/Account";

interface CartDetailViewModalProps {
  open: boolean;
  onClose: () => void;
  cart: Cart | null;
  cartItems: CartItem[];
  onSuccess?: () => void;
}

const currency = (value?: number) =>
  new Intl.NumberFormat("vi-VN").format(value ?? 0) + " VNĐ";

const CartItemViewModal: React.FC<CartDetailViewModalProps> = ({
  open,
  onClose,
  cart,
  cartItems,
}) => {
  if (!cart) return null;

  const items: CartItem[] = cartItems ?? [];

  const account: Account | null =
    typeof cart.accountId === "object" ? cart.accountId : null;

  const totalAmount =
    cart.totalAmount ??
    items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      aria-labelledby="cart-detail-title"
    >
      <DialogTitle id="cart-detail-title">
        Chi tiết giỏ hàng {cart._id}
      </DialogTitle>

      <DialogContent dividers>
        <Grid container spacing={2}>
          {/* ---- CART INFO ---- */}
          <Grid size={6}>
            <Typography variant="body1">
              <strong>Khách hàng:</strong> {account?.username ?? "N/A"} (
              {account?.firstName ?? ""} {account?.lastName ?? ""})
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

          {/* ---- CART ITEMS ---- */}
          <Grid size={12}>
            <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>
              Chi tiết sản phẩm
            </Typography>

            {items.length === 0 ? (
              <Typography variant="body2">Không có sản phẩm</Typography>
            ) : (
              items.map((item, index) => (
                <Box
                  key={item._id ?? String(item.bookId) ?? index}
                  display="flex"
                  gap={2}
                  mb={1}
                  pb={1}
                  sx={{ borderBottom: "1px solid #eee", fontSize: 14 }}
                >
                  <Typography sx={{ width: 220 }}>
                    <strong>Sản phẩm:</strong>{" "}
                    {item.book?.title ??
                      (typeof item.bookId === "string"
                        ? item.bookId
                        : item.bookId._id)}
                  </Typography>

                  <Typography sx={{ width: 80 }}>
                    <strong>SL:</strong> {item.quantity}
                  </Typography>

                  <Typography sx={{ width: 120 }}>
                    <strong>Giá:</strong> {currency(item.price)}
                  </Typography>

                  <Typography sx={{ width: 140 }}>
                    <strong>Thành tiền:</strong>{" "}
                    {currency(item.price * item.quantity)}
                  </Typography>
                </Box>
              ))
            )}

            <Typography variant="subtitle2" sx={{ mt: 2 }}>
              <strong>Tổng tiền:</strong> {currency(totalAmount)}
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
