import { Link as RouterLink, useLocation } from "react-router-dom";
import { Box, Typography, Button, Avatar, Paper } from "@mui/material";
import { useAuth } from "../../../hooks/useAuth";

interface AccountSidebarProps {
  activePath?: string;
}

export default function AccountSidebar({ activePath }: AccountSidebarProps) {
  const { user } = useAuth();
  const location = useLocation();

  // Xác định path hiện tại
  const currentPath = activePath || location.pathname;
  const isActive = (path: string) => currentPath === path;

  const menuItems = [
    { label: "Thông tin chung", path: "/account" },
    { label: "Đơn hàng của tôi", path: "/account/orders" },
    { label: "Thay đổi mật khẩu", path: "/account/changes" },
  ];

  return (
    <>
      {/* Box thông tin tài khoản */}
      <Paper
        elevation={3}
        sx={{
          backgroundColor: "primary.main",
          borderRadius: "6px 6px 0 0",
          p: 2,
          color: "white",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Avatar src={user?.avatarUrl} sx={{ width: 70, height: 70 }}></Avatar>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 1,
            }}
          >
            <Typography sx={{ color: "white" }}>Tài khoản của</Typography>
            <Typography
              fontWeight="bold"
              fontSize="1rem"
              sx={{ color: "white" }}
            >
              {user?.firstName}
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Menu items */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          backgroundColor: "white",
          gap: 1,
          borderRadius: "0 0 6px 6px",
          p: 2,
        }}
      >
        {menuItems.map((item) => (
          <Button
            key={item.path}
            component={RouterLink}
            to={item.path}
            sx={{
              p: 1,
              textTransform: "none",
              fontWeight: isActive(item.path) ? 600 : 400,
              fontSize: "1rem",
              justifyContent: "flex-start",
              color: "text.primary",
              pointerEvents: isActive(item.path) ? "none" : "auto", // không cho click vào để tránh reload trang
              backgroundColor: isActive(item.path) ? "#AAAAAA" : "white",
              borderRadius: "4px",
              "&:hover": {
                backgroundColor: isActive(item.path) ? "#AAAAAA" : "#DDDDDD",
              },
            }}
          >
            {item.label}
          </Button>
        ))}
      </Box>
    </>
  );
}
