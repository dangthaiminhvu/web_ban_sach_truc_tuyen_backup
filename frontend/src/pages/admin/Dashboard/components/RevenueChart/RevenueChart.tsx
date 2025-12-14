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
  ComposedChart,
  Line,
} from "recharts";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import BarChartIcon from "@mui/icons-material/BarChart";
import MultilineChartIcon from "@mui/icons-material/MultilineChart";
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

  const [data, setData] = useState<RevenueChartItem[]>([]);
  const [chartType, setChartType] = useState<"area" | "bar" | "mixed">("mixed");
  const [viewType, setViewType] = useState<"day" | "month" | "year">("day");
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    if (initialData && initialData.length > 0) {
      setData(initialData);
    }
  }, [initialData]);

  const handleViewTypeChange = async (event: SelectChangeEvent) => {
    const newType = event.target.value as "day" | "month" | "year";
    setViewType(newType);
    setLoading(true);
    try {
      const res = await dashboardService.getRevenueChart({ type: newType });
      if (res.success) setData(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMoreHistory = async () => {
    if (data.length === 0) return;
    setLoadingMore(true);
    try {
      const oldestDateStr = data[0]._id;
      let oldestDate = parseISO(oldestDateStr);
      if (viewType === "year")
        oldestDate = new Date(parseInt(oldestDateStr), 0, 1);
      let fromDate: Date, toDate: Date;
      if (viewType === "day") {
        toDate = subDays(oldestDate, 1);
        fromDate = subDays(toDate, 30);
      } else if (viewType === "month") {
        toDate = subMonths(oldestDate, 1);
        fromDate = subMonths(toDate, 12);
      } else {
        toDate = subYears(oldestDate, 1);
        fromDate = subYears(toDate, 5);
      }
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

  // --- HÀM FORMAT TIỀN RÚT GỌN (1k, 1.5tr) ---
  const formatCompactNumber = (number: number) => {
    if (number >= 1000000000) {
      return (number / 1000000000).toFixed(1).replace(/\.0$/, "") + " tỷ";
    }
    if (number >= 1000000) {
      return (number / 1000000).toFixed(1).replace(/\.0$/, "") + " tr";
    }
    if (number >= 1000) {
      return (number / 1000).toFixed(1).replace(/\.0$/, "") + "k";
    }
    return number.toString();
  };

  const formatXAxis = (tickItem: string) => {
    try {
      if (viewType === "day") return format(parseISO(tickItem), "dd/MM");
      if (viewType === "month") return format(parseISO(tickItem), "MM/yyyy");
      return tickItem;
    } catch {
      return tickItem;
    }
  };

  const formatCurrencyFull = (value: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(value);
  };

  const handleChartTypeChange = (
    _event: React.MouseEvent<HTMLElement>,
    newType: "area" | "bar" | "mixed" | null
  ) => {
    if (newType !== null) setChartType(newType);
  };

  const CommonAxisAndGrid = () => (
    <>
      <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.6} />
      <XAxis
        dataKey="_id"
        tickFormatter={formatXAxis}
        axisLine={false}
        tickLine={false}
        dy={10}
      />
      {/* TRỤC Y TRÁI: DOANH THU (RÚT GỌN) */}
      <YAxis
        yAxisId="left"
        orientation="left"
        stroke={theme.palette.primary.main}
        tickFormatter={formatCompactNumber} //  Áp dụng format rút gọn
        axisLine={false}
        tickLine={false}
      />
      {/* TRỤC Y PHẢI: SỐ ĐƠN */}
      <YAxis
        yAxisId="right"
        orientation="right"
        stroke="#ed6c02"
        axisLine={false}
        tickLine={false}
      />
      <Tooltip
        contentStyle={{
          borderRadius: 8,
          border: "none",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        }}
        formatter={(value: number, name: string) => [
          name === "totalRevenue" ? formatCurrencyFull(value) : value, // Tooltip hiện full
          name === "totalRevenue" ? "Doanh thu" : "Đơn hàng",
        ]}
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
      />
      <Legend wrapperStyle={{ paddingTop: "20px" }} />

      <Brush
        dataKey="_id"
        height={30}
        stroke={theme.palette.primary.main}
        tickFormatter={formatXAxis}
        startIndex={data.length > 20 ? data.length - 20 : 0}
        y={400}
      />
    </>
  );

  return (
    <Card sx={{ height: "100%", boxShadow: 3 }}>
      <CardHeader
        title="Phân tích Doanh thu"
        subheader="Tương quan giữa Doanh số và Đơn hàng"
        action={
          <Box display="flex" gap={2} alignItems="center">
            <FormControl size="small" sx={{ minWidth: 100 }}>
              <Select
                value={viewType}
                onChange={handleViewTypeChange}
                disabled={loading}
                displayEmpty
              >
                <MenuItem value="day">Theo Ngày</MenuItem>
                <MenuItem value="month">Theo Tháng</MenuItem>
                <MenuItem value="year">Theo Năm</MenuItem>
              </Select>
            </FormControl>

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

            <ToggleButtonGroup
              value={chartType}
              exclusive
              onChange={handleChartTypeChange}
              size="small"
            >
              <ToggleButton value="mixed" title="Kết hợp">
                <MultilineChartIcon />
              </ToggleButton>
              <ToggleButton value="area" title="Vùng">
                <ShowChartIcon />
              </ToggleButton>
              <ToggleButton value="bar" title="Cột">
                <BarChartIcon />
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        }
      />

      <CardContent sx={{ height: 500 }}>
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
            {chartType === "mixed" ? (
              <ComposedChart
                data={data}
                margin={{ top: 10, right: 0, left: 0, bottom: 0 }}
              >
                <CommonAxisAndGrid />
                <Bar
                  yAxisId="left"
                  dataKey="totalRevenue"
                  name="doanh thu"
                  fill={theme.palette.primary.main}
                  barSize={20}
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="orderCount"
                  name="số đơn"
                  stroke="#ed6c02"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </ComposedChart>
            ) : chartType === "area" ? (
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
                <CommonAxisAndGrid />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="totalRevenue"
                  name="doanh thu"
                  stroke={theme.palette.primary.main}
                  fill="url(#colorRevenue)"
                />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="orderCount"
                  name="số đơn"
                  stroke="#ed6c02"
                  fill="none"
                  strokeWidth={2}
                />
              </AreaChart>
            ) : (
              <BarChart
                data={data}
                margin={{ top: 10, right: 0, left: 0, bottom: 0 }}
              >
                <CommonAxisAndGrid />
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
              </BarChart>
            )}
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
