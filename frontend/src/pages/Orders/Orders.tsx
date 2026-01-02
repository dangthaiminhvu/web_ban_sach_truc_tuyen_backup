import { useState, useEffect } from "react";
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  Grid,
  CircularProgress,
  Alert,
} from "@mui/material";
import { ArrowLeft, Search } from "lucide-react";
import { orderService } from "../../services/orderService";
import type { Order } from "../../types/Order";
import OrderInfo from "../../components/common/OrderInfo/OrderInfo";
import OrderSummary from "../../components/common/OrderSummary/OrderSummary";
import { useNavigate } from "react-router-dom";

export default function Orders() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Lấy danh sách đơn hàng
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });

    const fetchOrders = async () => {
      try {
        setLoading(true);
        const response = await orderService.get(0, 10, { isMine: "true" });
        if (response.success) {
          setOrders(response.data);
          setFilteredOrders(response.data);
          // Tự động chọn đơn hàng đầu tiên nếu có
          if (response.data.length > 0) {
            setSelectedOrder(response.data[0]);
          }
        }
      } catch (err) {
        setError("Không thể tải danh sách đơn hàng");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // Tìm kiếm đơn hàng
  const handleSearch = () => {
    if (!searchTerm.trim()) {
      setFilteredOrders(orders);
      return;
    }

    const filtered = orders.filter((order) => {
      const orderId = order._id.toLowerCase();
      const search = searchTerm.toLowerCase();
      return orderId.includes(search) || orderId === search;
    });

    setFilteredOrders(filtered);
    if (filtered.length > 0) {
      setSelectedOrder(filtered[0]);
    } else {
      setSelectedOrder(null);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 3, display: "flex", alignItems: "center", gap: 2 }}>
        <Button
          startIcon={<ArrowLeft />}
          onClick={() => navigate("/account/orders")}
          sx={{
            textTransform: "none",
            color: "text.secondary",
            "&:hover": {
              backgroundColor: "action.hover",
            },
          }}
        >
          Quay lại
        </Button>
        <Typography
          variant="h5"
          sx={{ fontWeight: 600, color: "text.primary" }}
        >
          Tra cứu đơn hàng
        </Typography>
      </Box>
      {/* Thanh tìm kiếm */}
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: "flex", gap: 2 }}>
          <TextField
            placeholder="Nhập số đơn hàng muốn tìm..."
            value={searchTerm}
            variant="outlined"
            size="small"
            slotProps={{
              input: {
                style: {
                  height: "40px",
                },
              },
            }}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSearch();
              }
            }}
            sx={{
              flex: 1, // cho phép input chiếm toàn bộ không gian còn lại
              "& .MuiOutlinedInput-root": {
                borderRadius: "8px",
              },
            }}
          />
          <Button
            variant="contained"
            startIcon={<Search />}
            onClick={handleSearch}
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              minWidth: { xs: "auto", sm: "120px" },
              px: { xs: 1.5, sm: 3 },
              "& .MuiButton-startIcon": {
                margin: { xs: 0, sm: "0 8px 0 -10px" },
              },
            }}
          >
            <Box
              component="span"
              sx={{
                display: { xs: "none", sm: "inline" },
                marginRight: "-10px",
              }}
            >
              Tìm kiếm
            </Box>
          </Button>
        </Box>
      </Box>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {/* Cột trái - Danh sách đơn hàng */}
          <Grid size={{ xs: 12, md: 8 }}>
            {filteredOrders.length === 0 ? (
              <Paper
                sx={{
                  p: 4,
                  textAlign: "center",
                  borderRadius: "8px",
                }}
              >
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Không tìm thấy đơn hàng nào
                </Typography>
                <Typography color="text.secondary">
                  Vui lòng kiểm tra lại số đơn hàng hoặc thử lại sau.
                </Typography>
              </Paper>
            ) : (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {filteredOrders.map((order) => {
                  const isSelected = selectedOrder?._id === order._id;

                  return (
                    <OrderInfo
                      key={order._id}
                      order={order}
                      isSelected={isSelected}
                      onClick={() => setSelectedOrder(order)}
                    />
                  );
                })}
              </Box>
            )}
          </Grid>

          {/* Cột phải - Giỏ hàng và Tóm tắt đơn hàng */}
          <Grid
            size={{ xs: 12, md: 4 }}
            sx={{
              position: { md: "sticky" },
              top: { md: "80px" }, // Đã tính cả Header phụ của bạn
              alignSelf: { md: "flex-start" },

              // GIẢI PHÁP TẠI ĐÂY:
              // Tính toán chiều cao tối đa: 100% màn hình trừ đi khoảng cách top
              maxHeight: { md: "calc(100vh - 100px)" },

              // Cho phép cuộn dọc nếu nội dung Summary dài hơn chiều cao trên
              overflowY: { md: "auto" },

              // Ẩn thanh cuộn cho đẹp nhưng vẫn cuộn được (tùy chọn)
              "&::-webkit-scrollbar": { display: "none" },
              msOverflowStyle: "none",
              scrollbarWidth: "none",

              zIndex: { md: 1 },
            }}
          >
            {selectedOrder ? (
              <OrderSummary order={selectedOrder} />
            ) : (
              <Paper
                sx={{
                  p: 4,
                  textAlign: "center",
                  borderRadius: "8px",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Chọn một đơn hàng để xem chi tiết
                </Typography>
              </Paper>
            )}
          </Grid>
        </Grid>
      )}
    </Container>
  );
}
