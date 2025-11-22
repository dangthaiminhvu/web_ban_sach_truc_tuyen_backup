import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import AccountSidebar from "./components/AccountSidebar";
import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Paper,
  Divider,
  Container,
  Grid,
} from "@mui/material";

export default function Account() {
  const { user, isLoggedIn, loading, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !isLoggedIn) navigate("/login");
  }, [loading, isLoggedIn, navigate]);

  if (loading)
    return (
      <Box sx={{ textAlign: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );

  if (!isLoggedIn) return null;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={3}>
        {/* Sidebar */}
        <Grid size={{ xs: 12, md: 3.2 }}>
          <AccountSidebar />
        </Grid>

        {/* Content */}
        <Grid size={{ xs: 12, md: 8.8 }}>
          <Paper elevation={3} sx={{ p: 4, borderRadius: "6px" }}>
            {/* Header */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                BẢNG THÔNG TIN CỦA TÔI
              </Typography>
              <Typography
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
                sx={{
                  fontSize: "0.8rem",
                  cursor: "pointer",
                  textDecoration: "underline",
                  "&:hover": {
                    color: "primary.dark",
                  },
                }}
              >
                Đăng xuất
              </Typography>
            </Box>

            <Divider sx={{ mb: 2 }} />

            {/* Thông tin tài khoản */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Thông tin tài khoản
              </Typography>
              <Typography color="text.secondary" gutterBottom>
                Họ và tên: {user?.firstName} {user?.lastName}
              </Typography>
              <Typography color="text.secondary" gutterBottom>
                Email: {user?.email}
              </Typography>
              <Typography color="text.secondary" gutterBottom>
                Vai trò: {user?.role?.name || "Không xác định"}
              </Typography>
            </Box>

            {/* Sổ địa chỉ */}
            <Box >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Sổ địa chỉ
                </Typography>

                <Typography 
                onClick={() => {
                  navigate("/account/address/add");
                }} sx={{ 
                  cursor: "pointer", 
                  fontSize: "0.875rem", 
                  fontWeight: 600, 
                  "&:hover": { color: "primary.dark" },
                  textDecoration: "underline",
                }}>
                   + Thêm địa chỉ mới
                </Typography>
              </Box>

              {/* Grid cho danh sách địa chỉ */}
              <Grid container spacing={2}>
                {/* Hiển thị địa chỉ từ API call sau */}
                {user?.address ? (
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Box
                      sx={{
                        border: "2px dashed",
                        borderColor: "primary.main",
                        borderRadius: "6px",
                        p: 2,
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          mb: 1,
                        }}
                      >
                        <Typography sx={{ fontWeight: 600 }}>
                          {user?.firstName} {user?.lastName}
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: "0.75rem",
                            color: "white",
                            backgroundColor: "primary.main",
                            px: 1,
                            py: 0.5,
                            borderRadius: "4px",
                          }}
                        >
                          Mặc định
                        </Typography>
                      </Box>
                      <Typography color="text.secondary" sx={{ fontSize: "0.875rem" }}>
                        Địa chỉ: {user.address}
                      </Typography>
                      <Typography color="text.secondary" sx={{ fontSize: "0.875rem" }}>
                        Điện thoại: {user?.phone || "Chưa cập nhật"}
                      </Typography>
                      <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
                        <Button size="small" variant="outlined">
                          Sửa
                        </Button>
                        <Button size="small" variant="outlined" color="error">
                          Xóa
                        </Button>
                      </Box>
                    </Box>
                  </Grid>
                ) : (
                  <Grid size={{ xs: 12 }}>
                    <Typography color="text.secondary" sx={{ pt: 1 }}>
                      Bạn chưa có địa chỉ nào. Hãy thêm địa chỉ mới!
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}
