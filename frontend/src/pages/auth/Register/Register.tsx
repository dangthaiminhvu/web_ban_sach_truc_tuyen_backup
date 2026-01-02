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
import {
  Visibility,
  VisibilityOff,
  Person,
  Lock,
  Email,
} from "@mui/icons-material";
import { useNavigate, Link } from "react-router-dom";
import { authService } from "../../../services/authService";
import ServiceFeatures from "../components/ServiceFeatures";
import theme from "../../../themes/theme";

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastName: "",
  });

  // State quản lý lỗi cho từng trường
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const companyData = { mainPhone: "0966160925 - 0989849396" };

  // Hàm validate dữ liệu
  const validate = () => {
    const newErrors: Record<string, string> = {};

    // Giới hạn 400 ký tự cho tất cả các trường
    Object.keys(form).forEach((key) => {
      if (form[key as keyof typeof form].length > 400) {
        newErrors[key] = "Không được vượt quá 400 ký tự";
      }
    });

    // Validate Username: Không dấu, không cách, không ký tự đặc biệt (chỉ cho phép chữ và số)
    const usernameRegex = /^[a-zA-Z0-9]+$/;
    if (!form.username) {
      newErrors.username = "Tên đăng nhập là bắt buộc";
    } else if (!usernameRegex.test(form.username)) {
      newErrors.username =
        "Tên đăng nhập không được có dấu, khoảng cách hoặc ký tự đặc biệt";
    }

    // Validate Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email) {
      newErrors.email = "Email là bắt buộc";
    } else if (!emailRegex.test(form.email)) {
      newErrors.email = "Email không hợp lệ";
    }

    // Validate Password
    if (form.password.length < 6) {
      newErrors.password = "Mật khẩu phải có ít nhất 6 ký tự";
    }

    // Validate Confirm Password
    if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "Mật khẩu xác nhận không khớp";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    // Cập nhật giá trị form
    setForm({ ...form, [name]: value });
    // Xóa lỗi của trường đó khi người dùng nhập lại
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!validate()) return;

    setLoading(true);
    try {
      await authService.register({
        username: form.username,
        email: form.email,
        password: form.password,
        firstName: form.firstName,
        lastName: form.lastName,
      });

      setSuccess("Đăng ký thành công! Đang chuyển hướng...");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err: any) {
      setError(
        err.response?.data?.error || "Đăng ký thất bại. Vui lòng kiểm tra lại."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Grid container sx={{ minHeight: "100vh", overflow: "hidden" }}>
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

      <Grid
        size={{ xs: 12, md: 6 }}
        sx={{
          bgcolor: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: { xs: 4, md: 8 },
          overflowY: "auto",
        }}
      >
        <Box sx={{ maxWidth: 450, width: "100%", mx: "auto" }}>
          <Box sx={{ textAlign: "center", mb: 3 }}>
            <Typography
              sx={{
                fontSize: "1.8rem",
                fontWeight: 700,
                color: theme.palette.primary.main,
              }}
            >
              Đăng ký tài khoản
            </Typography>
          </Box>

          {(error || success) && (
            <Alert severity={error ? "error" : "success"} sx={{ mb: 2 }}>
              {error || success}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <TextField
                  variant="standard"
                  label="Họ"
                  name="lastName"
                  fullWidth
                  onChange={handleChange}
                  error={!!errors.lastName}
                  helperText={errors.lastName}
                  inputProps={{ maxLength: 400 }}
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  variant="standard"
                  label="Tên"
                  name="firstName"
                  fullWidth
                  onChange={handleChange}
                  error={!!errors.firstName}
                  helperText={errors.firstName}
                  inputProps={{ maxLength: 400 }}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  variant="standard"
                  label="Tên đăng nhập"
                  name="username"
                  fullWidth
                  required
                  onChange={handleChange}
                  error={!!errors.username}
                  helperText={errors.username}
                  inputProps={{ maxLength: 400 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Person fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  variant="standard"
                  label="Email"
                  name="email"
                  type="email"
                  fullWidth
                  required
                  onChange={handleChange}
                  error={!!errors.email}
                  helperText={errors.email}
                  inputProps={{ maxLength: 400 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Email fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  variant="standard"
                  label="Mật khẩu"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  fullWidth
                  required
                  onChange={handleChange}
                  error={!!errors.password}
                  helperText={errors.password}
                  inputProps={{ maxLength: 400 }}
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
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  variant="standard"
                  label="Xác nhận"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  fullWidth
                  required
                  onChange={handleChange}
                  error={!!errors.confirmPassword}
                  helperText={errors.confirmPassword}
                  inputProps={{ maxLength: 400 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock fontSize="small" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                          size="small"
                        >
                          {showConfirmPassword ? (
                            <VisibilityOff fontSize="small" />
                          ) : (
                            <Visibility fontSize="small" />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            </Grid>

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disableElevation
              disabled={loading}
              sx={{
                mt: 4,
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
                "Đăng ký ngay"
              )}
            </Button>
          </form>

          <Typography
            textAlign="center"
            mt={2}
            sx={{ color: "text.secondary", fontSize: "0.85rem" }}
          >
            Đã có tài khoản?{" "}
            <Link
              to="/login"
              style={{
                color: theme.palette.primary.main,
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              Đăng nhập
            </Link>
          </Typography>
        </Box>
      </Grid>
    </Grid>
  );
};

export default Register;
