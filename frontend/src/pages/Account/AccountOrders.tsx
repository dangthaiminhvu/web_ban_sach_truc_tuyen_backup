import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import AccountSidebar from "./components/AccountSidebar";
import LogoutButton from "../../components/common/LogoutButton/LogoutButton";
import {
  Box,
  Typography,
  CircularProgress,
  Paper,
  Container,
  Grid,
  Button,
  Divider,
  Alert,
} from "@mui/material";
import { orderService } from "../../services/orderService";
import { cartService } from "../../services/cartService";
import { useNotification } from "../../components/common/NotificationModal/NotificationProvider";
import type { Order } from "../../types/Order";

// Map status từ API sang tiếng Việt
const getStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    PENDING: "Đang chờ",
    PAID: "Đã thanh toán",
    SHIPPED: "Đã giao hàng",
    COMPLETED: "Hoàn thành",
    CANCELED: "Đã hủy",
  };
  return statusMap[status] || status;
};

export default function AccountOrders() {
  const { isLoggedIn, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const notification = useNotification();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reorderingOrderId, setReorderingOrderId] = useState<string | null>(
    null
  );

  useEffect(() => {
    window.scrollTo(0, 0);

    if (!authLoading && !isLoggedIn) navigate("/login");
  }, [authLoading, isLoggedIn, navigate]);

  // Lấy danh sách đơn hàng
  useEffect(() => {
    const fetchOrders = async () => {
      if (!isLoggedIn) return;

      try {
        setLoading(true);
        setError(null);
        const response = await orderService.get(0, 100);
        if (response.success) {
          setOrders(response.data);
        } else {
          setError("Không thể tải danh sách đơn hàng");
        }
      } catch (err: any) {
        console.error("Lỗi khi lấy danh sách đơn hàng:", err);
        setError(err.message || "Không thể tải danh sách đơn hàng");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [isLoggedIn]);

  // Hàm xử lý mua lại
  const handleReorder = async (order: Order) => {
    if (!order.orderDetails || order.orderDetails.length === 0) {
      notification.showModal(
        "warning",
        "Cảnh báo",
        "Đơn hàng này không có sản phẩm nào"
      );
      return;
    }

    try {
      setReorderingOrderId(order._id);

      let successCount = 0;
      let failCount = 0;

      for (const detail of order.orderDetails) {
        // 1. Trích xuất bookId (Xử lý cả dạng string và object như bạn đã làm)
        const bookId =
          typeof detail.bookId === "object"
            ? (detail.bookId as any)._id
            : detail.bookId;

        const price =
          detail.price ||
          (typeof detail.book === "object" ? detail.book?.price : 0);

        if (!bookId || !price) {
          failCount++;
          continue;
        }

        // 2. Gọi thẳng API thêm vào giỏ. Backend tự biết giỏ hàng của ai qua Token.
        const addItemResponse = await cartService.addItem({
          bookId: bookId.toString(),
          quantity: detail.quantity,
          price: price,
        });

        if (addItemResponse.success) {
          successCount++;
        } else {
          failCount++;
        }
      }

      // 3. Hiển thị thông báo kết quả
      if (successCount > 0 && failCount === 0) {
        notification.showModal(
          "success",
          "Thành công!",
          `Đã thêm ${successCount} sản phẩm vào giỏ hàng`
        );
        // Có thể điều hướng đến trang giỏ hàng
        setTimeout(() => {
          navigate("/cart");
        }, 1500);
      } else if (successCount > 0 && failCount > 0) {
        notification.showModal(
          "warning",
          "Một phần thành công",
          `Đã thêm ${successCount} sản phẩm, ${failCount} sản phẩm thất bại`
        );
      } else {
        notification.showModal(
          "error",
          "Lỗi!",
          "Không thể thêm sản phẩm vào giỏ hàng"
        );
      }
    } catch (err: any) {
      console.error("Lỗi khi mua lại:", err);
      notification.showModal(
        "error",
        "Lỗi!",
        err.message || "Không thể thêm sản phẩm vào giỏ hàng"
      );
    } finally {
      setReorderingOrderId(null);
    }
  };

  if (authLoading || loading)
    return (
      <Box sx={{ textAlign: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );

  if (!isLoggedIn) return null;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={3}>
        {/* Sidebar */}
        <Grid size={{ xs: 12, md: 3 }}>
          <AccountSidebar />
        </Grid>

        {/* Content */}
        <Grid size={{ xs: 12, md: 9 }}>
          <Paper elevation={3} sx={{ p: 4, borderRadius: "6px" }}>
            {/* Header */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 1,
              }}
            >
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                DANH SÁCH ĐƠN HÀNG CỦA TÔI
              </Typography>
              <LogoutButton variant="text" />
            </Box>

            {/* Nút tra cứu đơn hàng */}
            <Box sx={{ mb: 2 }}>
              <Button
                variant="outlined"
                color="primary"
                onClick={() => navigate("/orders")}
                sx={{ textTransform: "none", borderRadius: "6px" }}
              >
                Tra cứu/Xem chi tiết đơn hàng
              </Button>
            </Box>

            <Divider sx={{ mb: 2 }} />

            {/* Hiển thị lỗi nếu có */}
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            {/* Danh sách đơn hàng */}
            {orders.length === 0 ? (
              <Box>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Bạn chưa đặt mua sản phẩm nào!
                </Typography>
                <Typography color="text.secondary">
                  Hãy khám phá và mua sắm ngay để có những cuốn sách tuyệt vời.
                </Typography>
              </Box>
            ) : (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {orders.map((order) => (
                  <Box
                    key={order._id}
                    sx={{
                      border: "1px solid",
                      borderColor: "divider",
                      borderRadius: "6px",
                      p: 3,
                    }}
                  >
                    {/* Order header */}
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 2,
                      }}
                    >
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        ĐƠN HÀNG #
                        {order._id ? order._id.slice(-8).toUpperCase() : "N/A"}
                      </Typography>
                      <Button variant="text" size="small" disabled>
                        {getStatusText(order.status)}
                      </Button>
                    </Box>

                    {/* Order items */}
                    {order.orderDetails && order.orderDetails.length > 0 && (
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 3,
                          pl: 3,
                        }}
                      >
                        {order.orderDetails.map((detail) => {
                          const book = detail.book || (detail as any).bookId;
                          const bookTitle =
                            typeof book === "object"
                              ? book?.title
                              : "Sách không xác định";
                          const bookImage =
                            typeof book === "object" ? book?.coverImageUrl : "";
                          const bookPrice =
                            detail.price ||
                            (typeof book === "object" ? book?.price : 0);

                          return (
                            <Box
                              key={
                                (detail._id ||
                                  detail.bookId) as unknown as string
                              }
                              sx={{
                                display: "flex",
                                gap: 8,
                                alignItems: "center",
                              }}
                            >
                              <Box
                                component="img"
                                src={
                                  bookImage || "/src/assets/test_product.png"
                                }
                                alt={bookTitle}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src =
                                    "/src/assets/test_product.png";
                                }}
                                sx={{
                                  width: 60,
                                  height: 80,
                                  objectFit: "cover",
                                  borderRadius: "4px",
                                }}
                              />
                              <Box sx={{ flex: 1 }}>
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                  }}
                                >
                                  <Box sx={{ flex: 1, maxWidth: "45vh" }}>
                                    <Typography
                                      variant="body2"
                                      sx={{
                                        fontWeight: 500,
                                        fontSize: "1.1rem",
                                        display: "-webkit-box",
                                        WebkitLineClamp: 2,
                                        WebkitBoxOrient: "vertical",
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                        lineHeight: 1.5,
                                      }}
                                    >
                                      {bookTitle}
                                    </Typography>
                                  </Box>
                                  <Typography
                                    sx={{
                                      color: "error.main",
                                      fontWeight: 600,
                                      fontSize: "0.875rem",
                                    }}
                                  >
                                    {bookPrice.toLocaleString("vi-VN")} VNĐ
                                  </Typography>
                                </Box>
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                >
                                  Số lượng: {detail.quantity}
                                </Typography>
                              </Box>
                            </Box>
                          );
                        })}
                      </Box>
                    )}

                    <Divider sx={{ my: 3 }} />

                    {/* Order footer */}
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Typography sx={{ fontWeight: 600 }}>
                        Thành tiền:{" "}
                        <Typography
                          component="span"
                          sx={{ color: "error.main", fontWeight: 600 }}
                        >
                          {order.totalAmount.toLocaleString("vi-VN")} VNĐ
                        </Typography>
                      </Typography>
                      <Box sx={{ display: "flex", gap: 1 }}>
                        <Button
                          variant="contained"
                          color="primary"
                          size="small"
                          onClick={() => handleReorder(order)}
                          disabled={reorderingOrderId === order._id}
                          sx={{ textTransform: "none", borderRadius: "6px" }}
                        >
                          {reorderingOrderId === order._id ? (
                            <>
                              <CircularProgress size={16} sx={{ mr: 1 }} />
                              Đang thêm...
                            </>
                          ) : (
                            "Mua lại"
                          )}
                        </Button>
                        <Button
                          variant="outlined"
                          size="small"
                          sx={{ textTransform: "none", borderRadius: "6px" }}
                        >
                          Liên hệ hỗ trợ
                        </Button>
                      </Box>
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}
