import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Divider,
  List,
  ListItem, // Đã sử dụng
  Avatar,
  Button,
  Stack,
  CircularProgress, // Thêm spinner để dùng với loading
} from "@mui/material";
import { Close, DeleteOutline, Add, Remove } from "@mui/icons-material";
import { Link } from "react-router-dom";
import { useCart } from "../../../contexts/CartContext";
import { useEffect, useState } from "react";
import { cartService } from "../../../services/cartService";

export default function MiniCartDrawer() {
  const { isCartOpen, setCartOpen, refreshCart } = useCart();
  const [cartData, setCartData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const loadCartDetails = async () => {
    setLoading(true);
    const res = await cartService.getMe();
    if (res.success) setCartData(res.data);
    console.log(res.data);
    setLoading(false);
  };

  useEffect(() => {
    if (isCartOpen) loadCartDetails();
  }, [isCartOpen]);

  const handleUpdateQty = async (itemId: string, newQty: number) => {
    if (newQty < 1) return;
    await cartService.updateItem(itemId, { quantity: newQty });
    loadCartDetails();
    refreshCart();
  };

  const handleDelete = async (itemId: string) => {
    await cartService.deleteItem(itemId);
    loadCartDetails();
    refreshCart();
  };

  const totalPrice =
    cartData?.items?.reduce(
      (sum: number, item: any) => sum + item.price * item.quantity,
      0
    ) || 0;

  return (
    <Drawer anchor="left" open={isCartOpen} onClose={() => setCartOpen(false)}>
      <Box
        sx={{
          width: { xs: "100vw", sm: 400 },
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <Box
          sx={{
            p: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            bgcolor: "primary.main",
            color: "white",
          }}
        >
          <Typography variant="h6" fontWeight={700}>
            Giỏ Hàng ({cartData?.items?.length || 0})
          </Typography>
          <IconButton
            onClick={() => setCartOpen(false)}
            sx={{ color: "white" }}
          >
            <Close />
          </IconButton>
        </Box>

        {/* Danh sách sản phẩm */}
        <Box
          sx={{ flexGrow: 1, overflowY: "auto", p: 2, position: "relative" }}
        >
          {/* SỬ DỤNG BIẾN LOADING: Hiện spinner khi đang tải */}
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
              <CircularProgress size={30} />
            </Box>
          ) : cartData?.items?.length > 0 ? (
            <List disablePadding>
              {cartData.items.map((item: any) => (
                <ListItem
                  key={item._id}
                  disableGutters
                  sx={{ display: "block", mb: 2 }}
                >
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar
                      // Kiểm tra nhiều cấp độ để tránh lỗi undefined
                      src={item.book?.coverImageUrl || item.coverImageUrl}
                      variant="rounded"
                      sx={{
                        width: 70,
                        height: 90,
                        border: "1px solid #eee",
                        objectFit: "cover",
                      }}
                    />
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        sx={{
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {item.book?.title}
                      </Typography>
                      <Typography
                        variant="subtitle2"
                        color="primary.main"
                        fontWeight={700}
                        sx={{ my: 0.5 }}
                      >
                        {item.price?.toLocaleString()}₫
                      </Typography>

                      <Stack direction="row" alignItems="center" spacing={1}>
                        <IconButton
                          size="small"
                          onClick={() =>
                            handleUpdateQty(item._id, item.quantity - 1)
                          }
                          sx={{ border: "1px solid #ddd" }}
                        >
                          <Remove fontSize="small" />
                        </IconButton>
                        <Typography variant="body2">{item.quantity}</Typography>
                        <IconButton
                          size="small"
                          onClick={() =>
                            handleUpdateQty(item._id, item.quantity + 1)
                          }
                          sx={{ border: "1px solid #ddd" }}
                        >
                          <Add fontSize="small" />
                        </IconButton>
                        <Box sx={{ flexGrow: 1 }} />
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(item._id)}
                        >
                          <DeleteOutline fontSize="small" />
                        </IconButton>
                      </Stack>
                    </Box>
                  </Stack>
                  <Divider sx={{ mt: 2 }} />
                </ListItem>
              ))}
            </List>
          ) : (
            <Box sx={{ textAlign: "center", mt: 10 }}>
              <Typography color="text.secondary">Giỏ hàng trống</Typography>
              <Button onClick={() => setCartOpen(false)} sx={{ mt: 2 }}>
                Tiếp tục mua sắm
              </Button>
            </Box>
          )}
        </Box>

        {/* Footer */}
        {!loading && cartData?.items?.length > 0 && (
          <Box sx={{ p: 3, borderTop: "1px solid #eee", bgcolor: "#f9f9f9" }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              sx={{ mb: 2 }}
            >
              <Typography fontWeight={600}>Tạm tính:</Typography>
              <Typography fontWeight={700} color="error.main" variant="h6">
                {totalPrice.toLocaleString()}₫
              </Typography>
            </Stack>
            <Stack spacing={2}>
              <Button
                component={Link}
                to="/cart"
                variant="outlined"
                fullWidth
                onClick={() => setCartOpen(false)}
                sx={{ borderRadius: 2, py: 1 }}
              >
                Xem chi tiết giỏ hàng
              </Button>
              <Button
                component={Link}
                to="/checkout"
                variant="contained"
                color="success"
                fullWidth
                onClick={() => setCartOpen(false)}
                sx={{ borderRadius: 2, py: 1.5, fontWeight: 700 }}
              >
                THANH TOÁN NGAY
              </Button>
            </Stack>
          </Box>
        )}
      </Box>
    </Drawer>
  );
}
