import { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  ToggleButton,
  ToggleButtonGroup,
  useTheme,
  Button,
  CircularProgress,
  Select,
  MenuItem,
  FormControl,
  type SelectChangeEvent,
} from "@mui/material";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  Brush,
} from "recharts";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import BarChartIcon from "@mui/icons-material/BarChart";
import HistoryIcon from "@mui/icons-material/History";
import { format, subDays, subMonths, subYears, parseISO } from "date-fns";
import {
  dashboardService,
  type RevenueChartItem,
  type ChartFilter,
} from "../../../../../services/dashboardService";

interface RevenueChartProps {
  initialData: RevenueChartItem[];
}

export default function RevenueChart({ initialData }: RevenueChartProps) {
  const theme = useTheme();

  // State dữ liệu
  const [data, setData] = useState<RevenueChartItem[]>([]);

  // State loại biểu đồ: Area vs Bar
  const [chartType, setChartType] = useState<"area" | "bar">("area");

  // State bộ lọc thời gian: Day | Month | Year
  const [viewType, setViewType] = useState<"day" | "month" | "year">("day");

  // Loading states
  const [loading, setLoading] = useState(false); // Loading khi đổi filter
  const [loadingMore, setLoadingMore] = useState(false); // Loading khi tải cũ

  // Khởi tạo dữ liệu ban đầu
  useEffect(() => {
    if (initialData && initialData.length > 0) {
      setData(initialData);
    }
  }, [initialData]);

  // --- 1. Xử lý đổi Filter (Ngày/Tháng/Năm) ---
  const handleViewTypeChange = async (event: SelectChangeEvent) => {
    const newType = event.target.value as "day" | "month" | "year";
    setViewType(newType);
    setLoading(true);

    try {
      // Khi đổi loại xem, ta tải lại dữ liệu mặc định (VD: 30 đơn vị gần nhất)
      const res = await dashboardService.getRevenueChart({ type: newType });
      if (res.success) {
        setData(res.data);
      }
    } catch (error) {
      console.error("Lỗi đổi view type:", error);
    } finally {
      setLoading(false);
    }
  };

  // --- 2. Xử lý tải thêm dữ liệu cũ (Logic thông minh hơn) ---
  const handleLoadMoreHistory = async () => {
    if (data.length === 0) return;
    setLoadingMore(true);

    try {
      const oldestDateStr = data[0]._id;
      // Cần parse đúng format tùy theo viewType, nhưng để đơn giản ta cứ parseISO
      // Lưu ý: Nếu viewType='year', _id có thể là "2023", parseISO vẫn chạy được hoặc cần xử lý thêm
      let oldestDate = parseISO(oldestDateStr);
      if (viewType === "year")
        oldestDate = new Date(parseInt(oldestDateStr), 0, 1);

      let fromDate: Date, toDate: Date;

      // Tính toán ngày based on ViewType
      if (viewType === "day") {
        toDate = subDays(oldestDate, 1);
        fromDate = subDays(toDate, 30);
      } else if (viewType === "month") {
        toDate = subMonths(oldestDate, 1);
        fromDate = subMonths(toDate, 12); // Lấy thêm 1 năm
      } else {
        toDate = subYears(oldestDate, 1);
        fromDate = subYears(toDate, 5); // Lấy thêm 5 năm
      }

      // Format gửi lên server
      const dateFormat = viewType === "year" ? "yyyy" : "yyyy-MM-dd";

      const filter: ChartFilter = {
        type: viewType,
        from: format(fromDate, dateFormat),
        to: format(toDate, dateFormat),
      };

      const response = await dashboardService.getRevenueChart(filter);

      if (response.success && response.data.length > 0) {
        setData((prev) => [...response.data, ...prev]);
      }
    } catch (error) {
      console.error("Lỗi tải thêm:", error);
    } finally {
      setLoadingMore(false);
    }
  };

  // --- Helpers Format ---
  const formatXAxis = (tickItem: string) => {
    try {
      if (viewType === "day") return format(parseISO(tickItem), "dd/MM");
      if (viewType === "month") return format(parseISO(tickItem), "MM/yyyy");
      return tickItem; // Year
    } catch {
      return tickItem;
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(value);
  };

  const handleChartTypeChange = (
    _event: React.MouseEvent<HTMLElement>,
    newType: "area" | "bar" | null
  ) => {
    if (newType !== null) setChartType(newType);
  };

  return (
    <Card sx={{ height: "100%", boxShadow: 3 }}>
      <CardHeader
        title="Phân tích Doanh thu"
        subheader="Tương quan giữa Doanh số và Đơn hàng"
        action={
          <Box display="flex" gap={2} alignItems="center">
            {/* 1. Select View Type */}
            <FormControl size="small" sx={{ minWidth: 100 }}>
              <Select
                value={viewType}
                onChange={handleViewTypeChange}
                disabled={loading}
                displayEmpty
                inputProps={{ "aria-label": "Without label" }}
              >
                <MenuItem value="day">Theo Ngày</MenuItem>
                <MenuItem value="month">Theo Tháng</MenuItem>
                <MenuItem value="year">Theo Năm</MenuItem>
              </Select>
            </FormControl>

            {/* 2. Load More Button */}
            <Button
              startIcon={
                loadingMore ? <CircularProgress size={20} /> : <HistoryIcon />
              }
              onClick={handleLoadMoreHistory}
              disabled={loadingMore || loading}
              size="large"
              variant="outlined"
            >
              {loadingMore ? "..." : "Tải cũ hơn"}
            </Button>

            {/* 3. Toggle Chart Type */}
            <ToggleButtonGroup
              value={chartType}
              exclusive
              onChange={handleChartTypeChange}
              size="small"
            >
              <ToggleButton value="area">
                <ShowChartIcon />
              </ToggleButton>
              <ToggleButton value="bar">
                <BarChartIcon />
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        }
      />

      <CardContent sx={{ height: 450 }}>
        {loading ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            height="100%"
          >
            <CircularProgress />
          </Box>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {chartType === "area" ? (
              <AreaChart
                data={data}
                margin={{ top: 10, right: 0, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor={theme.palette.primary.main}
                      stopOpacity={0.8}
                    />
                    <stop
                      offset="95%"
                      stopColor={theme.palette.primary.main}
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="_id" tickFormatter={formatXAxis} />

                {/* TRỤC TRÁI: DOANH THU */}
                <YAxis
                  yAxisId="left"
                  orientation="left"
                  stroke={theme.palette.primary.main}
                />

                {/* TRỤC PHẢI: SỐ ĐƠN (Màu Cam) */}
                <YAxis yAxisId="right" orientation="right" stroke="#ed6c02" />

                <Tooltip
                  labelFormatter={(label) => {
                    try {
                      if (viewType === "year") return `Năm ${label}`;
                      return format(
                        parseISO(label),
                        viewType === "month" ? "MM/yyyy" : "dd/MM/yyyy"
                      );
                    } catch {
                      return label;
                    }
                  }}
                  formatter={(value: number, name: string) => [
                    name === "totalRevenue" ? formatCurrency(value) : value,
                    name === "totalRevenue" ? "Doanh thu" : "Đơn hàng",
                  ]}
                />
                <Legend />

                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="totalRevenue"
                  name="doanh thu"
                  stroke={theme.palette.primary.main}
                  fill="url(#colorRevenue)"
                  activeDot={{ r: 6 }}
                />
                {/* Đường số 2: Số đơn hàng (Line style trong AreaChart) */}
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="orderCount"
                  name="số đơn"
                  stroke="#ed6c02" // Màu cam
                  fill="none" // Không fill nền để đỡ rối
                  strokeWidth={2}
                />
                <Brush
                  dataKey="_id"
                  height={30}
                  stroke={theme.palette.primary.main}
                  tickFormatter={formatXAxis}
                  startIndex={data.length > 20 ? data.length - 20 : 0}
                />
              </AreaChart>
            ) : (
              <BarChart
                data={data}
                margin={{ top: 10, right: 0, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="_id" tickFormatter={formatXAxis} />
                <YAxis
                  yAxisId="left"
                  orientation="left"
                  stroke={theme.palette.primary.main}
                />
                <YAxis yAxisId="right" orientation="right" stroke="#ed6c02" />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    name === "totalRevenue" ? formatCurrency(value) : value,
                    name === "totalRevenue" ? "Doanh thu" : "Đơn hàng",
                  ]}
                />
                <Legend />
                <Bar
                  yAxisId="left"
                  dataKey="totalRevenue"
                  name="doanh thu"
                  fill={theme.palette.primary.main}
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  yAxisId="right"
                  dataKey="orderCount"
                  name="số đơn"
                  fill="#ed6c02"
                  radius={[4, 4, 0, 0]}
                />
                <Brush
                  dataKey="_id"
                  height={30}
                  stroke={theme.palette.primary.main}
                  tickFormatter={formatXAxis}
                  startIndex={data.length > 20 ? data.length - 20 : 0}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
