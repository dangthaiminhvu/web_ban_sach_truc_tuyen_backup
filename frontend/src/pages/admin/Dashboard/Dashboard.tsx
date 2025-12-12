import { useEffect, useState } from "react";
import { Grid, Box, CircularProgress, Typography } from "@mui/material";

import {
  dashboardService,
  type DashboardStats,
  type RevenueChartItem,
  type TopProduct,
} from "../../../services/dashboardService";
import { useNotification } from "../../../components/common/NotificationModal/NotificationProvider";
import RevenueChart from "./components/RevenueChart/RevenueChart";
import TopProducts from "./components/TopProducts/TopProducts";
import StatCards from "./components/StatCards/StatCards";

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [chartData, setChartData] = useState<RevenueChartItem[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);

  const notification = useNotification();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Gọi song song 3 API
        const [statsRes, chartRes, topRes] = await Promise.all([
          dashboardService.getStats(),
          dashboardService.getRevenueChart(),
          dashboardService.getTopProducts(),
        ]);

        if (statsRes.success) setStats(statsRes.data);
        if (chartRes.success) setChartData(chartRes.data || []);
        if (topRes.success) setTopProducts(topRes.data || []);
      } catch (error: any) {
        console.error("Lỗi tải dashboard:", error);
        notification.showModal(
          "error",
          "Lỗi",
          "Không thể tải dữ liệu dashboard"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    // Thay thế PageTemplate bằng Box có padding
    <Box sx={{ p: 3 }}>
      {/* Phần tiêu đề trang */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight="bold" color="text.primary">
          Tổng quan
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Báo cáo thống kê tình hình kinh doanh
        </Typography>
      </Box>

      {/* Nội dung chính */}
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
          {/* 1. KPI Cards */}
          <Box sx={{ mb: 4 }}>
            <StatCards stats={stats} />
          </Box>

          {/* 2. Chart & Top Products */}
          <Grid container spacing={3}>
            {/* Cột bên trái: Biểu đồ (chiếm 8/12 phần) */}
            <Grid size={{ xs: 12, md: 8 }}>
              <RevenueChart initialData={chartData} />
            </Grid>

            {/* Cột bên phải: Top sản phẩm (chiếm 4/12 phần) */}
            <Grid size={{ xs: 12, md: 4 }}>
              <TopProducts products={topProducts} />
            </Grid>
          </Grid>
        </Box>
      )}
    </Box>
  );
}
