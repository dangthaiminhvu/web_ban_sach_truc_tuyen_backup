import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import LogoutButton from "../../components/common/LogoutButton/LogoutButton";
import { authService } from "../../services/authService";
import {
  Box,
  Typography,
  CircularProgress,
  Paper,
  Container,
  Grid,
  TextField,
  Button,
  Divider,
  Alert,
} from "@mui/material";
import AccountSidebar from "../Account/components/AccountSidebar";

export default function AccountChangePassword() {
  const { isLoggedIn, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1: Verify current pass, 2: Enter OTP & New pass
  const [form, setForm] = useState({
    currentPassword: "",
    code: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    window.scrollTo(0, 0);

    if (!authLoading && !isLoggedIn) navigate("/login");
  }, [authLoading, isLoggedIn, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // Xử lý Bước 1: Gửi yêu cầu nhận mã OTP
  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    setLoading(true);

    try {
      await authService.requestChangePassword({
        currentPassword: form.currentPassword,
      });
      setMessage({
        type: "success",
        text: "Mã xác nhận đã được gửi vào Email của bạn.",
      });
      setStep(2); // Chuyển sang form nhập OTP
    } catch (err: any) {
      setMessage({
        type: "error",
        text: err.response?.data?.error || "Mật khẩu hiện tại không chính xác.",
      });
    } finally {
      setLoading(false);
    }
  };

  // Xử lý Bước 2: Xác nhận OTP và đổi mật khẩu mới
  const handleConfirmChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (form.newPassword !== form.confirmPassword) {
      return setMessage({
        type: "error",
        text: "Mật khẩu xác nhận không khớp!",
      });
    }

    setLoading(true);
    try {
      await authService.confirmChangePassword({
        code: form.code,
        newPassword: form.newPassword,
      });
      setMessage({
        type: "success",
        text: "Đổi mật khẩu thành công! Bạn sẽ nhận được một email thông báo thay đổi mật khẩu thành công ngay bây giờ.",
      });
      // Reset form và quay về bước 1 sau khi thành công
      setForm({
        currentPassword: "",
        code: "",
        newPassword: "",
        confirmPassword: "",
      });
      setStep(1);
    } catch (err: any) {
      setMessage({
        type: "error",
        text:
          err.response?.data?.error ||
          "Mã xác nhận không đúng hoặc đã hết hạn.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading)
    return (
      <Box sx={{ textAlign: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );

  if (!isLoggedIn) return null;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 3 }}>
          <AccountSidebar />
        </Grid>

        <Grid size={{ xs: 12, md: 9 }}>
          <Paper
            elevation={3}
            sx={{ p: 4, borderRadius: "6px", minHeight: "400px" }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 1,
              }}
            >
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                THAY ĐỔI MẬT KHẨU
              </Typography>
              <LogoutButton variant="text" />
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {step === 1
                ? "Bước 1: Xác nhận mật khẩu hiện tại để nhận mã OTP qua Email."
                : "Bước 2: Nhập mã OTP và mật khẩu mới để hoàn tất."}
            </Typography>

            <Divider sx={{ mb: 4 }} />

            {message.text && (
              <Alert
                severity={message.type as any}
                sx={{ mb: 3, borderRadius: "6px" }}
              >
                {message.text}
              </Alert>
            )}

            <Box
              component="form"
              onSubmit={step === 1 ? handleRequestOTP : handleConfirmChange}
              sx={{ maxWidth: 500 }}
            >
              <Grid container spacing={2}>
                {step === 1 ? (
                  /* Giao diện Bước 1 */
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label="Mật khẩu hiện tại"
                      type="password"
                      name="currentPassword"
                      value={form.currentPassword}
                      onChange={handleChange}
                      required
                      size="small"
                    />
                  </Grid>
                ) : (
                  /* Giao diện Bước 2 */
                  <>
                    <Grid size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        label="Mã xác nhận (OTP)"
                        name="code"
                        value={form.code}
                        onChange={handleChange}
                        required
                        size="small"
                        placeholder="Nhập 6 chữ số"
                      />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        label="Mật khẩu mới"
                        type="password"
                        name="newPassword"
                        value={form.newPassword}
                        onChange={handleChange}
                        required
                        size="small"
                      />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        label="Xác nhận mật khẩu mới"
                        type="password"
                        name="confirmPassword"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        required
                        size="small"
                      />
                    </Grid>
                  </>
                )}

                <Grid size={{ xs: 12 }} sx={{ mt: 2, display: "flex", gap: 2 }}>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    disabled={loading}
                    sx={{
                      px: 4,
                      py: 1,
                      textTransform: "none",
                      borderRadius: "6px",
                      fontWeight: 600,
                    }}
                  >
                    {loading ? (
                      <CircularProgress size={24} color="inherit" />
                    ) : step === 1 ? (
                      "Nhận mã xác nhận"
                    ) : (
                      "Xác nhận đổi mật khẩu"
                    )}
                  </Button>

                  {step === 2 && (
                    <Button
                      variant="text"
                      onClick={() => setStep(1)}
                      sx={{ textTransform: "none" }}
                    >
                      Quay lại
                    </Button>
                  )}
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}
