import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../../../services/authService";
import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Container,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import theme from "../../../themes/theme";

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const navigate = useNavigate();
  const [foundUser, setFoundUser] = useState<any>(null);

  // 1. Hàm tìm tài khoản (Bước 1a)
  const handleFindAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await authService.findAccount(email);
      setFoundUser(user);
    } catch (err: any) {
      setError(err.response?.data?.error || "Không tìm thấy tài khoản.");
    } finally {
      setLoading(false);
    }
  };

  // 2. Hàm gửi mã xác nhận (Bước 1b - Sau khi hiện Avatar)
  const handleConfirmAndSend = async () => {
    setError("");
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      setSuccessMsg("Mã OTP đã được gửi. Vui lòng kiểm tra email của bạn.");
      setStep(2);
    } catch (err: any) {
      setError(err.response?.data?.error || "Lỗi gửi mã.");
    } finally {
      setLoading(false);
    }
  };

  // 3. Bước 2: Xác nhận OTP và đặt lại mật khẩu
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (newPassword !== confirmPassword) {
      return setError("Mật khẩu xác nhận không khớp.");
    }

    setLoading(true);
    try {
      await authService.resetPassword({ email, code, newPassword });
      alert("Đặt lại mật khẩu thành công!");
      navigate("/login");
    } catch (err: any) {
      setError(err.response?.data?.error || "Mã OTP không đúng hoặc hết hạn.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ mt: 8, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
        <Typography variant="h5" align="center" fontWeight="bold" gutterBottom>
          {step === 1 ? "Quên mật khẩu?" : "Đặt lại mật khẩu"}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        {successMsg && step === 2 && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {successMsg}
          </Alert>
        )}

        {step === 1 ? (
          foundUser ? (
            /* HIỂN THỊ INFO USER ĐỂ XÁC NHẬN */
            <Box sx={{ textAlign: "center", py: 2 }}>
              <Avatar
                src={foundUser.avatarUrl}
                sx={{
                  width: 80,
                  height: 80,
                  mx: "auto",
                  mb: 2,
                  bgcolor: theme.palette.primary.main,
                }}
              >
                {foundUser.username.charAt(0).toUpperCase()}
              </Avatar>
              <Typography variant="h6">
                {foundUser.firstName} {foundUser.lastName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                @{foundUser.username}
              </Typography>
              <Typography variant="body2" sx={{ mt: 2, mb: 3 }}>
                Đây có phải là tài khoản của bạn không?
              </Typography>

              <Button
                fullWidth
                variant="contained"
                onClick={handleConfirmAndSend}
                disabled={loading}
                sx={{ mb: 1 }}
              >
                {loading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  "Đúng là tôi, gửi mã xác nhận"
                )}
              </Button>
              <Button
                fullWidth
                variant="text"
                onClick={() => setFoundUser(null)}
              >
                Không phải tôi
              </Button>
            </Box>
          ) : (
            /* FORM NHẬP EMAIL ĐỂ TÌM TÀI KHOẢN */
            <Box component="form" onSubmit={handleFindAccount}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Vui lòng nhập email tài khoản của bạn để chúng tôi tìm kiếm.
              </Typography>
              <TextField
                fullWidth
                label="Email đăng ký"
                variant="outlined"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                sx={{ mb: 3 }}
              />
              <Button
                fullWidth
                variant="contained"
                size="large"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  "Tìm kiếm"
                )}
              </Button>
              <Button
                fullWidth
                variant="text"
                sx={{ mt: 2 }}
                onClick={() => navigate("/login")}
              >
                Quay lại đăng nhập
              </Button>
            </Box>
          )
        ) : (
          /* FORM BƯỚC 2: NHẬP OTP & MẬT KHẨU MỚI */
          <Box component="form" onSubmit={handleResetPassword}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Mã xác nhận đã được gửi tới <b>{email}</b>.
            </Typography>

            <TextField
              fullWidth
              label="Mã OTP (6 chữ số)"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Mật khẩu mới"
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Xác nhận mật khẩu mới"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              sx={{ mb: 3 }}
            />

            <Button
              fullWidth
              variant="contained"
              color="success"
              size="large"
              type="submit"
              disabled={loading}
            >
              {loading ? "Đang xử lý..." : "Xác nhận đổi mật khẩu"}
            </Button>

            <Button
              fullWidth
              variant="text"
              sx={{ mt: 1 }}
              onClick={() => {
                setStep(1);

                setFoundUser(null);
              }}
            >
              Quay lại tìm kiếm
            </Button>
          </Box>
        )}
      </Paper>
    </Container>
  );
}
