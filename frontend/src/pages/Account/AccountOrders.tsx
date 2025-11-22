import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import AccountSidebar from "./components/AccountSidebar";
import {
  Box,
  Typography,
  CircularProgress,
  Paper,
  Container,
  Grid,
  Button,
  Divider,
} from "@mui/material";

// Mock data - sẽ thay bằng API call sau
const mockOrders = [
  {
    id: "1",
    orderNumber: "ĐƠN HÀNG #1",
    items: [
      {
        id: "1",
        title: "Sách: Vượt qua âu lo khi làm cha mẹ",
        image: "./src/assets/test_product.png",
        oldPrice: 100000,
        price: 80000,
      },
      {
        id: "2",
        title: "Sách: Cùng con chống nạn bắt nạt",
        image: "../../assets/test_product.png",
        oldPrice: 100000,
        price: 80000,
      },
      {
        id: "3",
        title: "Sách: Không gia đình nào hoàn hảo",
        image: "../../assets/test_product.png",
        oldPrice: 100000,
        price: 80000,
      },
    ],
    total: 240000,
    status: "completed",
  },
  {
    id: "2",
    orderNumber: "ĐƠN HÀNG #2",
    items: [
      {
        id: "4",
        title: "Sách: Giáo dục giới tính cho con gái",
        image: "/test_product.png",
        oldPrice: 100000,
        price: 80000,
      },
      {
        id: "5",
        title: "Sách: Giáo dục giới tính cho con trai",
        image: "/test_product.png",
        oldPrice: 100000,
        price: 80000,
      },
    ],
    total: 160000,
    status: "completed",
  },
];

export default function AccountOrders() {
  const { isLoggedIn, loading, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !isLoggedIn) navigate("/login");
  }, [loading, isLoggedIn, navigate]);

  if (loading)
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
        <Grid size={{ xs: 12, md: 3.2 }}>
          <AccountSidebar />
        </Grid>

        {/* Content */}
        <Grid size={{ xs: 12, md: 8.8 }}>
          <Paper elevation={3} sx={{ p: 4, borderRadius: "6px" }}>
            {/* Header */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                DANH SÁCH ĐƠN HÀNG CỦA TÔI
              </Typography>
              <Typography
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
                sx={{
                  fontSize: "0.8rem",
                  cursor: "pointer",
                  textDecoration: "underline",
                  "&:hover": {
                    color: "primary.dark",
                  },
                }}
              >
                Đăng xuất
              </Typography>
            </Box>

            <Divider sx={{ mb: 2 }} />

            {/* Danh sách đơn hàng, sẽ thay bằng API call sau */}
            {mockOrders.length === 0 ? (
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
                {mockOrders.map((order) => (
                  <Box
                    key={order.id}
                    sx={{
                      border: "1px solid",
                      borderColor: "divider",
                      borderRadius: "6px",
                      p: 3,
                    }}
                  >
                    {/* Order header */}
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                      <Typography
                        variant="h6"
                        sx={{ fontWeight: 600 }}
                      >
                        {order.orderNumber}
                      </Typography>
                      <Typography variant="body1" color="text.secondary" gutterBottom>
                        <Button variant="text" size="small" disabled>{order.status === "completed" ? "Hoàn thành" : order.status}
                        </Button>
                      </Typography>
                    </Box>

                    {/* Order items */}
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, px: 3 }}>
                      {order.items.map((item) => (
                        <Box
                          key={item.id}
                          sx={{
                            display: "flex",
                            gap: 4,
                            alignItems: "center",
                          }}
                        >
                          <Box
                            component="img"
                            src={item.image}
                            alt={item.title}
                            sx={{
                              width: 60,
                              height: 80,
                              objectFit: "cover",
                              borderRadius: "4px",
                            }}
                          />
                          <Box sx={{ flex: 1 }}>
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-around"}}>
                              <Box sx={{ flex: 1, maxWidth: "35vh" }}>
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
                                  {item.title} 
                                </Typography>
                              </Box>
                              <Typography
                                sx={{
                                  textDecoration: "line-through",
                                  color: "text.secondary",
                                  fontSize: "1rem",
                                }}
                              >
                                {item.oldPrice.toLocaleString("vi-VN")} VNĐ
                              </Typography>
                              <Typography
                                sx={{
                                  color: "error.main",
                                  fontWeight: 600,
                                  fontSize: "0.875rem",
                                }}
                              >
                                {item.price.toLocaleString("vi-VN")} VNĐ 
                              </Typography>
                            </Box>
                          </Box>
                        </Box>
                      ))}
                    </Box>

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
                          {order.total.toLocaleString("vi-VN")} VNĐ
                        </Typography>
                      </Typography>
                      {/* TODO: button mua lại và liên hệ người bán sẽ được thay thế bằng API call sau và sửa lại hình dạng để phù hợp với theme của project */}
                      <Box sx={{ display: "flex", gap: 1 }}>
                        <Button variant="contained" color="primary" size="small">
                          Mua lại
                        </Button>
                        <Button variant="outlined" size="small">
                          Liên hệ người bán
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

