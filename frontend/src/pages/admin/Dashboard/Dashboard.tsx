import { useEffect, useState } from "react";
import {
  Grid,
  Box,
  CircularProgress,
  TextField,
  Stack,
  Paper,
} from "@mui/material";
import {
  dashboardService,
  type DashboardStats,
  type RevenueChartItem,
  type OrderStatusDistribution,
} from "../../../services/dashboardService";
import { useSocket } from "../../../hooks/useSocket";
import RevenueChart from "./components/RevenueChart/RevenueChart";
import StatCards from "./components/StatCards/StatCards";
import OrderStatusChart from "./components/OrderStatusChart/OrderStatusChart";

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [chartData, setChartData] = useState<RevenueChartItem[]>([]);

  const socket = useSocket();

  const [orderDistribution, setOrderDistribution] =
    useState<OrderStatusDistribution | null>(null);
  const [distFilter, setDistFilter] = useState<{ from: string; to: string }>({
    from: "",
    to: "",
  });

  // Hàm fetch riêng cho biểu đồ tròn khi đổi ngày
  const fetchOrderDist = async (filter?: { from: string; to: string }) => {
    const res = await dashboardService.getOrderStatusDistribution(filter);
    if (res.success) setOrderDistribution(res.data);
  };

  // Mỗi khi distFilter thay đổi thì gọi lại API
  useEffect(() => {
    fetchOrderDist(distFilter);
  }, [distFilter]);

  const fetchData = async () => {
    try {
      const [statsRes, chartRes, distRes] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getRevenueChart(),
        dashboardService.getOrderStatusDistribution(),
      ]);

      if (statsRes.success) setStats(statsRes.data);
      if (chartRes.success) setChartData(chartRes.data || []);
      if (distRes.success) setOrderDistribution(distRes.data);
    } catch (error: any) {
      console.error("Lỗi tải dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    if (socket) {
      // Lắng nghe sự kiện từ server để cập nhật số liệu ngay lập tức
      socket.on("order_status_updated", () => {
        fetchData();
      });
    }

    return () => {
      if (socket) socket.off("order_status_updated");
    };
  }, [socket]);

  return (
    <Box sx={{ p: 3 }}>
      {loading ? (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          minHeight="60vh"
        >
          <CircularProgress />
        </Box>
      ) : (
        <Box>
          <Box sx={{ mb: 4 }}>
            <StatCards stats={stats} />
          </Box>

          <Grid container spacing={3} alignItems="stretch">
            {/* Cột bên trái: Biểu đồ doanh thu */}
            <Grid size={{ xs: 12, md: 8 }}>
              <RevenueChart initialData={chartData} />
            </Grid>

            {/* Cột bên phải: Lọc + Biểu đồ tròn */}
            <Grid
              size={{ xs: 12, md: 4 }}
              sx={{ display: "flex", flexDirection: "column" }}
            >
              <Paper sx={{ p: 2, mb: 2 }}>
                <Stack direction="row" spacing={1} justifyContent="center">
                  <TextField
                    label="Từ"
                    type="date"
                    size="small"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    onChange={(e) =>
                      setDistFilter({ ...distFilter, from: e.target.value })
                    }
                  />
                  <TextField
                    label="Đến"
                    type="date"
                    size="small"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    onChange={(e) =>
                      setDistFilter({ ...distFilter, to: e.target.value })
                    }
                  />
                </Stack>
              </Paper>

              {/* Box bọc ngoài để đảm bảo OrderStatusChart chiếm hết chiều cao còn lại của Grid */}
              <Box sx={{ flexGrow: 1 }}>
                <OrderStatusChart data={orderDistribution} />
              </Box>
            </Grid>
          </Grid>
        </Box>
      )}
    </Box>
  );
}
