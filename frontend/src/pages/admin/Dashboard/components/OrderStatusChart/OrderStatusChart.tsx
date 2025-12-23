import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Paper, Typography, Box } from "@mui/material";
import type { OrderStatusDistribution } from "../../../../../services/dashboardService";

// Định nghĩa màu sắc cho từng trạng thái
const COLORS: Record<string, string> = {
  PENDING: "#FFBB28", // Vàng
  PAID: "#0088FE", // Xanh dương
  SHIPPED: "#9C27B0", // Tím
  COMPLETED: "#00C49F", // Xanh lá
  CANCELED: "#FF4444", // Đỏ
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Chờ xử lý",
  PAID: "Đã thanh toán",
  SHIPPED: "Đang giao",
  COMPLETED: "Hoàn thành",
  CANCELED: "Đã hủy",
};

export default function OrderStatusChart({
  data,
}: {
  data: OrderStatusDistribution | null;
}) {
  // 1. Chuyển đổi dữ liệu
  const chartData = data
    ? Object.entries(data)
        .map(([key, value]) => ({
          name: STATUS_LABELS[key] || key,
          value: value,
          color: COLORS[key] || "#8884d8",
        }))
        .filter((item) => item.value > 0)
    : [];

  // 2. Tính tổng số lượng để tính %
  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  // 3. Hàm định nghĩa nội dung hiển thị trong chú thích
  const renderLegendText = (value: string, entry: any) => {
    const { payload } = entry;
    const percentage = ((payload.value / total) * 100).toFixed(1); // Lấy 1 chữ số thập phân
    return (
      <span style={{ color: "#333", fontWeight: 500, marginLeft: "5px" }}>
        {value}: {payload.value} ({percentage}%)
      </span>
    );
  };

  return (
    <Paper
      sx={{
        p: 3,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderRadius: 2,
        boxShadow: 2,
      }}
    >
      <Typography variant="h6" fontWeight="bold" mb={1}>
        Tỷ lệ trạng thái đơn hàng
      </Typography>

      <Box sx={{ width: "100%", height: 350, flexGrow: 1 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              innerRadius={80}
              outerRadius={120}
              paddingAngle={5}
              cornerRadius={10}
              dataKey="value"
              stroke="none"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={(value: number) => [`${value}`, "Số lượng"]} />

            <Legend
              verticalAlign="bottom"
              align="center"
              iconType="circle"
              formatter={renderLegendText}
              wrapperStyle={{ paddingTop: "20px" }}
            />
          </PieChart>
        </ResponsiveContainer>
      </Box>
    </Paper>
  );
}
