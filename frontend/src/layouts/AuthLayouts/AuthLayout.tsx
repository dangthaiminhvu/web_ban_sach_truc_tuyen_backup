import { Outlet } from "react-router-dom";
import { Box, Typography } from "@mui/material";

const AuthLayout = () => {
  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        backgroundColor: "background.default",
      }}
    >
      {/* Bên trái (hình nền / thông tin thương hiệu) */}
      <Box
        sx={{
          flex: 1,
          background: (theme) =>
            `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
          display: { xs: "none", md: "flex" },
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          flexDirection: "column",
          textAlign: "center",
          p: 4,
        }}
      >
        <Typography variant="h4" fontWeight="bold">
          Hệ thống quản trị
        </Typography>
        <Typography variant="body1" sx={{ opacity: 0.9, mt: 1 }}>
          Quản lý dữ liệu, người dùng và nội dung của bạn dễ dàng hơn bao giờ
          hết.
        </Typography>
      </Box>

      {/* Bên phải (form login) */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: 3,
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};

export default AuthLayout;
