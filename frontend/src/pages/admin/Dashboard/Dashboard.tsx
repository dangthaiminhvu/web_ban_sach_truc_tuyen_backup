import { useEffect, useState } from "react";
import {
  Grid,
  Box,
  CircularProgress,
  Stack,
  Paper,
  Button,
} from "@mui/material";
// --- Import MUI X Date Pickers ---
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { Dayjs } from "dayjs";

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
import { RestartAltOutlined } from "@mui/icons-material";

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [chartData, setChartData] = useState<RevenueChartItem[]>([]);
  const [orderDistribution, setOrderDistribution] =
    useState<OrderStatusDistribution | null>(null);

  // --- Chuyển Filter sang dạng Dayjs object của MUI v7 ---
  const [fromDate, setFromDate] = useState<Dayjs | null>(null);
  const [toDate, setToDate] = useState<Dayjs | null>(null);

  const socket = useSocket();

  // Hàm gọi API phân bổ đơn hàng
  const fetchOrderDist = async () => {
    const filter = {
      from:
        fromDate && dayjs(fromDate).isValid()
          ? fromDate.format("YYYY-MM-DD")
          : "",
      to: toDate && dayjs(toDate).isValid() ? toDate.format("YYYY-MM-DD") : "",
    };
    const res = await dashboardService.getOrderStatusDistribution(filter);
    if (res.success) setOrderDistribution(res.data);
  };

  // Tải lại biểu đồ tròn khi ngày thay đổi
  useEffect(() => {
    fetchOrderDist();
  }, [fromDate, toDate]);

  const fetchData = async () => {
    try {
      const [statsRes, chartRes] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getRevenueChart(),
      ]);

      if (statsRes.success) setStats(statsRes.data);
      if (chartRes.success) setChartData(chartRes.data || []);
    } catch (error: any) {
      console.error("Lỗi tải dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    if (socket) {
      socket.on("order_status_updated", () => fetchData());
    }
    return () => {
      if (socket) socket.off("order_status_updated");
    };
  }, [socket]);

  const handleReset = () => {
    setFromDate(null);
    setToDate(null);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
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
              <Grid size={{ xs: 12, md: 8 }}>
                <RevenueChart initialData={chartData} />
              </Grid>

              <Grid
                size={{ xs: 12, md: 4 }}
                sx={{ display: "flex", flexDirection: "column" }}
              >
                <Paper sx={{ p: 2, mb: 2 }}>
                  <Stack spacing={1}>
                    <Stack direction="row" spacing={1}>
                      <DatePicker
                        label="Từ ngày"
                        value={fromDate}
                        format="DD-MM-YYYY"
                        onChange={(newValue) =>
                          setFromDate(newValue as Dayjs | null)
                        }
                        slotProps={{
                          textField: { size: "small", fullWidth: true },
                          // Cách 1: Thêm nút xóa nhanh (x) ngay trong từng ô (MUI v7)
                          field: { clearable: true },
                        }}
                      />
                      <DatePicker
                        label="Đến ngày"
                        value={toDate}
                        format="DD-MM-YYYY"
                        onChange={(newValue) =>
                          setToDate(newValue as Dayjs | null)
                        }
                        slotProps={{
                          textField: { size: "small", fullWidth: true },
                          field: { clearable: true },
                        }}
                      />
                    </Stack>

                    {/* Cách 2: Nút Reset tất cả */}
                    <Button
                      variant="outlined"
                      size="small"
                      fullWidth
                      startIcon={<RestartAltOutlined />}
                      onClick={handleReset}
                      sx={{ mt: 1, textTransform: "none" }}
                    >
                      Đặt lại bộ lọc
                    </Button>
                  </Stack>
                </Paper>

                <Box sx={{ flexGrow: 1 }}>
                  <OrderStatusChart data={orderDistribution} />
                </Box>
              </Grid>
            </Grid>
          </Box>
        )}
      </Box>
    </LocalizationProvider>
  );
}
