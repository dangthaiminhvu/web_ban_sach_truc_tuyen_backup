import React from "react";
import { Grid, Paper, Box, Typography, Avatar } from "@mui/material";
import { DollarSign, ShoppingCart, Users, AlertTriangle } from "lucide-react";
import type { DashboardStats } from "../../../../../services/dashboardService";

interface StatCardsProps {
  stats: DashboardStats | null;
}

const StatCards: React.FC<StatCardsProps> = ({ stats }) => {
  const cards = [
    {
      title: "Doanh thu hôm nay",
      value: stats?.revenueToday?.toLocaleString("vi-VN") + " đ" || "0 đ",
      icon: <DollarSign size={24} />,
      color: "#10B981", // Green
      bgColor: "#ECFDF5",
    },
    {
      title: "Đơn chờ xử lý",
      value: stats?.pendingOrders || 0,
      icon: <ShoppingCart size={24} />,
      color: "#3B82F6", // Blue
      bgColor: "#EFF6FF",
    },
    {
      title: "Khách hàng mới",
      value: stats?.newUsers || 0,
      icon: <Users size={24} />,
      color: "#8B5CF6", // Purple
      bgColor: "#F5F3FF",
    },
    {
      title: "Sách sắp hết hàng",
      value: stats?.lowStockBooks || 0,
      icon: <AlertTriangle size={24} />,
      color: "#F59E0B", // Orange
      bgColor: "#FFFBEB",
    },
  ];

  return (
    <Grid container spacing={3}>
      {cards.map((item, index) => (
        // UPDATE: Dùng size object thay cho item xs sm md
        <Grid key={index} size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 1,
              border: "1px solid #E5E7EB",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              transition: "transform 0.2s",
              "&:hover": {
                transform: "translateY(-4px)",
                boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
              },
            }}
          >
            <Box>
              <Typography
                variant="body2"
                color="text.secondary"
                fontWeight={500}
              >
                {item.title}
              </Typography>
              <Typography variant="h5" fontWeight="bold" sx={{ mt: 0.5 }}>
                {item.value}
              </Typography>
            </Box>
            <Avatar
              variant="rounded"
              sx={{
                bgcolor: item.bgColor,
                color: item.color,
                width: 48,
                height: 48,
              }}
            >
              {item.icon}
            </Avatar>
          </Paper>
        </Grid>
      ))}
    </Grid>
  );
};

export default StatCards;
