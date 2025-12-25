import React from "react";
import {
  Paper,
  Typography,
  List,
  ListItem,
  ListItemAvatar,
  Avatar,
  ListItemText,
  Chip,
  Box,
  Divider,
} from "@mui/material";
import type { TopProduct } from "../../../../../services/dashboardService";

interface TopProductsProps {
  products: TopProduct[];
}

const TopProducts: React.FC<TopProductsProps> = ({ products }) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 0,
        height: "100%",
        borderRadius: 1,
        border: "1px solid #E5E7EB",
        overflow: "hidden",
      }}
    >
      <Box sx={{ p: 3, pb: 2 }}>
        <Typography variant="h6" fontWeight="bold">
          Top sách bán chạy
        </Typography>
      </Box>
      <Divider />

      <List sx={{ p: 0 }}>
        {products.map((product, index) => (
          <React.Fragment key={product._id}>
            <ListItem alignItems="flex-start" sx={{ px: 3, py: 2 }}>
              <ListItemAvatar>
                <Avatar
                  variant="rounded"
                  src={product.coverImageUrl}
                  alt={product.title}
                  sx={{
                    width: 56,
                    height: 80,
                    mr: 2,
                    border: "1px solid #eee",
                  }}
                />
              </ListItemAvatar>
              <ListItemText
                secondaryTypographyProps={{ component: "div" }}
                primary={
                  <Typography
                    variant="subtitle2"
                    fontWeight="600"
                    sx={{
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                      mb: 0.5,
                    }}
                  >
                    {product.title}
                  </Typography>
                }
                secondary={
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    mt={1}
                  >
                    <Typography
                      variant="body2"
                      color="success.main"
                      fontWeight="bold"
                    >
                      {product.price.toLocaleString("vi-VN")} đ
                    </Typography>
                    <Chip
                      label={`Đã bán: ${product.soldCount}`}
                      size="small"
                      color="primary"
                      sx={{ fontSize: "0.7rem", height: 20 }}
                    />
                  </Box>
                }
              />
            </ListItem>
            {index < products.length - 1 && <Divider component="li" />}
          </React.Fragment>
        ))}
        {products.length === 0 && (
          <Typography
            variant="body2"
            align="center"
            sx={{ py: 4, color: "text.secondary" }}
          >
            Chưa có dữ liệu bán hàng
          </Typography>
        )}
      </List>
    </Paper>
  );
};

export default TopProducts;
