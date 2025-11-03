import React from "react";
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  Avatar,
  Button,
} from "@mui/material";
import { Menu, ArrowLeft } from "lucide-react"; // ArrowLeft để làm nút quay lại
import { useLocation, useNavigate } from "react-router-dom";

interface HeaderProps {
  onToggleSidebar: () => void;
}

const getPageTitle = (pathname: string): string => {
  const map: Record<string, string> = {
    "/admin": "Tổng quan",
    "/admin/users": "Quản lý tài khoản",
    "/admin/books": "Quản lý sách",
    "/admin/books/review": "Đánh giá sách",
    "/admin/book-types": "Thể loại",
    "/admin/authors": "Tác giả",
    "/admin/publishers": "Nhà xuất bản",
    "/admin/posts": "Bài viết",
    "/admin/comments": "Bình luận",
    "/admin/banners": "Banner",
    "/admin/company": "Thông tin công ty",
    "/admin/branches": "Chi nhánh",
    "/admin/distribution": "Phân phối",
    "/admin/orders": "Đơn hàng",
    "/admin/payments": "Thanh toán",
    "/admin/promotions": "Khuyến mãi",
    "/admin/permissions": "Phân quyền",
    "/admin/reports": "Thống kê",
    "/admin/logs": "Nhật ký hệ thống",
  };

  return map[pathname] || "Trang quản trị";
};

const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate("/"); // quay về trang chủ
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      color="inherit"
      sx={{
        borderBottom: "1px solid",
        borderColor: "divider",
        backgroundColor: "background.paper",
      }}
    >
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        {/* Nút toggle sidebar + nút quay về trang chủ */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <IconButton onClick={onToggleSidebar}>
            <Menu />
          </IconButton>

          {/* Nút quay về trang chủ chỉ hiển thị khi không phải trang chủ */}
          {location.pathname.startsWith("/admin") && (
            <Button
              startIcon={<ArrowLeft size={18} />}
              onClick={handleGoHome}
              variant="outlined"
              size="small"
              sx={{ textTransform: "none" }}
            >
              Trang chủ
            </Button>
          )}

          <Typography variant="h6" fontWeight="bold">
            {getPageTitle(location.pathname)}
          </Typography>
        </Box>

        {/* Khu vực người dùng */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Admin
          </Typography>
          <Avatar sx={{ bgcolor: "primary.main", width: 32, height: 32 }}>
            A
          </Avatar>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
