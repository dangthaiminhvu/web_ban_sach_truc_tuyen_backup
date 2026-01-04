import React, { useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  TextField,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  Grid,
} from "@mui/material";
import { Visibility, VisibilityOff, Person, Lock } from "@mui/icons-material";
import { useNavigate, Link } from "react-router-dom";
import { authService } from "../../../services/authService";
import ServiceFeatures from "../components/ServiceFeatures";
import theme from "../../../themes/theme";

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const companyData = { mainPhone: "0966160925 - 0989849396" };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await authService.login(form);
      navigate("/");
    } catch (err: any) {
      setError(err.response?.data?.error || "Đăng nhập thất bại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Grid container sx={{ minHeight: "100vh" }}>
      {/* CỘT TRÁI: MÀU XÁM NHẠT - CHỨA SERVICE FEATURES */}
      <Grid
        size={{ xs: 12, md: 6 }}
        sx={{
          bgcolor: "#f8f9fa",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: { xs: 4, md: 8 },
        }}
      >
        <Box sx={{ maxWidth: 600, width: "100%" }}>
          <Box sx={{ mb: 6, textAlign: { xs: "center", md: "left" } }}>
            <Typography
              sx={{
                fontSize: { xs: "2rem", md: "3rem" },
                color: theme.palette.primary.main,
                lineHeight: 1.1,
                mb: 2,
              }}
            >
              GIA NHẬP CỘNG ĐỒNG ĐỌC SÁCH
            </Typography>
            <Typography
              sx={{
                fontSize: "1.1rem",
                color: "text.secondary",
                fontWeight: 500,
                fontFamily: "inherit",
              }}
            >
              Đăng nhập để không bỏ lỡ các ưu đãi hấp dẫn dành riêng cho thành
              viên
            </Typography>
          </Box>
          <ServiceFeatures company={companyData} />
        </Box>
      </Grid>

      {/* CỘT PHẢI: MÀU TRẮNG - CHỨA FORM LOGIN */}
      <Grid
        size={{ xs: 12, md: 6 }}
        sx={{
          bgcolor: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: { xs: 4, md: 8 },
        }}
      >
        <Box sx={{ maxWidth: 400, width: "100%", mx: "auto" }}>
          <Box sx={{ textAlign: "center", mb: 6 }}>
            <Typography
              sx={{
                fontSize: "2.2rem",
                fontWeight: 700,
                color: theme.palette.primary.main,
                mb: 1,
                fontFamily: "inherit",
              }}
            >
              Đăng nhập
            </Typography>
            <Typography sx={{ color: "text.secondary", fontWeight: 500 }}>
              Chào mừng bạn quay trở lại với thế giới tri thức
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: "8px" }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <TextField
              variant="standard"
              label="Tên đăng nhập"
              name="username"
              value={form.username}
              onChange={handleChange}
              fullWidth
              required
              margin="normal"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Person fontSize="small" />
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 3 }}
            />

            <TextField
              variant="standard"
              label="Mật khẩu"
              name="password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={handleChange}
              fullWidth
              required
              margin="normal"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      size="small"
                    >
                      {showPassword ? (
                        <VisibilityOff fontSize="small" />
                      ) : (
                        <Visibility fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 6 }}
            />

            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                mt: -5,
                mb: 6,
              }}
            >
              <Link
                to="/forgot-password"
                style={{
                  color: "#666",
                  fontSize: "0.85rem",
                  textDecoration: "none",
                  fontWeight: 500,
                  transition: "color 0.2s",
                }}
                onMouseOver={(e) =>
                  (e.currentTarget.style.color = theme.palette.primary.main)
                }
                onMouseOut={(e) => (e.currentTarget.style.color = "#666")}
              >
                Quên mật khẩu?
              </Link>
            </Box>

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disableElevation
              disabled={loading}
              sx={{
                py: 1.8,
                borderRadius: "12px",
                bgcolor: theme.palette.primary.main,
                fontSize: "1rem",
                fontWeight: 700,
                textTransform: "none",
                "&:hover": { bgcolor: "#2222d7ff" },
              }}
            >
              {loading ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                "Đăng nhập ngay"
              )}
            </Button>
          </form>

          <Typography
            textAlign="center"
            mt={4}
            sx={{ color: "text.secondary", fontSize: "0.9rem" }}
          >
            Bạn chưa có tài khoản?{" "}
            <Link
              to="/register"
              style={{
                color: theme.palette.primary.main,
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              Đăng ký ngay
            </Link>
          </Typography>
        </Box>
      </Grid>
    </Grid>
  );
};

export default Login;
