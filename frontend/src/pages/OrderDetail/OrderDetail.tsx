import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  CircularProgress,
  Alert,
  Button,
} from "@mui/material";
import { ArrowLeft } from "lucide-react";
import { orderService } from "../../services/orderService";
import type { Order } from "../../types/Order";
import OrderInfo from "../../components/common/OrderInfo/OrderInfo";
import OrderSummary from "../../components/common/OrderSummary/OrderSummary";

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Lấy thông tin đơn hàng theo ID
  useEffect(() => {
    const fetchOrder = async () => {
      if (!id) {
        setError("Không tìm thấy ID đơn hàng");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await orderService.getById(id);
        if (response.success) {
          setOrder(response.data);
        } else {
          setError("Không thể tải thông tin đơn hàng");
        }
      } catch (err) {
        setError("Không thể tải thông tin đơn hàng");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header với nút quay lại */}
      <Box sx={{ mb: 3, display: "flex", alignItems: "center", gap: 2 }}>
        <Button
          startIcon={<ArrowLeft />}
          onClick={() => navigate("/orders")}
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
          sx={{ fontWeight: 600, color: "text.primary", flex: 1 }}
        >
          Chi tiết đơn hàng
        </Typography>
      </Box>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      ) : !order ? (
        <Paper
          sx={{
            p: 4,
            textAlign: "center",
            borderRadius: "8px",
          }}
        >
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Không tìm thấy đơn hàng
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            Đơn hàng không tồn tại hoặc đã bị xóa.
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate("/orders")}
            sx={{ textTransform: "none" }}
          >
            Quay về trang đơn hàng
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {/* Cột trái - Thông tin đơn hàng */}
          <Grid size={{ xs: 12, md: 8 }}>
            <OrderInfo order={order} />
          </Grid>

          {/* Cột phải - Giỏ hàng và Tóm tắt đơn hàng */}
          <Grid size={{ xs: 12, md: 4 }}>
            <OrderSummary order={order} />
          </Grid>
        </Grid>
      )}
    </Container>
  );
}
