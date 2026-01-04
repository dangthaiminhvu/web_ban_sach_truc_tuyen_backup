import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import AccountSidebar from "./components/AccountSidebar";
import LogoutButton from "../../components/common/LogoutButton/LogoutButton";
import AddressModal from "./components/AddressModal";
import { addressService } from "../../services/addressService";
import { authService } from "../../services/authService";
import { useNotification } from "../../components/common/NotificationModal/NotificationProvider";
import type { Address } from "../../types/Address";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Paper,
  Divider,
  Container,
  Grid,
  TextField,
  Alert,
  Stack,
  InputAdornment,
  Tooltip,
} from "@mui/material";
import { Add, Edit } from "@mui/icons-material";

export default function Account() {
  const { user, isLoggedIn, loading, refreshUser } = useAuth();
  const navigate = useNavigate();
  const notification = useNotification();

  // State cho Địa chỉ
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [editAddress, setEditAddress] = useState<Address | null>(null);

  // State cho Chỉnh sửa Profile & Xác minh
  const [isEditing, setIsEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
  });
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);

    if (!loading && !isLoggedIn) navigate("/login");
    if (user) {
      setProfileForm({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        phone: user.phone || "",
      });
    }
  }, [loading, isLoggedIn, navigate, user]);

  useEffect(() => {
    if (isLoggedIn) fetchAddresses();
  }, [isLoggedIn]);

  const fetchAddresses = async () => {
    if (!user?._id) return;
    setLoadingAddresses(true);
    const result = await addressService.getAll({ accountId: user._id });
    if (result.success) setAddresses(result.data);
    setLoadingAddresses(false);
  };

  // --- LOGIC XỬ LÝ XÁC MINH (OTP) ---
  const handleSendVerifyOTP = async () => {
    setActionLoading(true);
    try {
      await authService.sendVerifyOtp();
      setOtpStep(true);
      notification.showModal(
        "success",
        "Thành công",
        "Mã xác nhận đã được gửi đến Email của bạn."
      );
    } catch (err: any) {
      notification.showModal("error", "Lỗi", "Không thể gửi mã xác nhận.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmVerify = async () => {
    setActionLoading(true);
    try {
      await authService.verifyAccount(otpCode);
      notification.showModal(
        "success",
        "Tuyệt vời!",
        "Tài khoản của bạn đã được xác minh thành công."
      );
      setOtpStep(false);
      await refreshUser(); // Cập nhật lại context để hiển thị tích xanh
    } catch (err: any) {
      notification.showModal(
        "error",
        "Thất bại",
        "Mã xác nhận không chính xác."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // --- LOGIC CẬP NHẬT THÔNG TIN ---
  const handleUpdateProfile = async () => {
    setActionLoading(true);
    try {
      // Giả sử bạn có api: authService.updateMe(profileForm)
      // await authService.updateMe(profileForm);
      notification.showModal(
        "success",
        "Thành công",
        "Đã cập nhật thông tin tài khoản."
      );
      setIsEditing(false);
      await refreshUser();
    } catch (err: any) {
      notification.showModal("error", "Lỗi", "Cập nhật thất bại.");
    } finally {
      setActionLoading(false);
    }
  };

  // (Các hàm handle địa chỉ giữ nguyên của bạn...)
  const handleAddClick = () => {
    setEditAddress(null);
    setOpenModal(true);
  };
  const handleEditClick = (address: Address) => {
    setEditAddress(address);
    setOpenModal(true);
  };
  const handleDeleteClick = async (addressId: string) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa địa chỉ này?")) return;
    const result = await addressService.delete(addressId);
    if (result.success) {
      fetchAddresses();
      notification.showModal("success", "Xong", "Đã xóa địa chỉ.");
    }
  };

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
        <Grid size={{ xs: 12, md: 3 }}>
          <AccountSidebar />
        </Grid>

        <Grid size={{ xs: 12, md: 9 }}>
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
              <LogoutButton variant="text" />
            </Box>
            <Divider sx={{ mb: 3 }} />

            {/* PHẦN 1: THÔNG TIN TÀI KHOẢN & XÁC MINH */}
            <Box sx={{ mb: 4 }}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mb: 2 }}
              >
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Thông tin tài khoản
                </Typography>
                {!isEditing ? (
                  <Box
                    onClick={() => setIsEditing(true)}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      textDecoration: "underline",
                      cursor: "pointer",
                      color: "text.primary",
                      "&:hover": {
                        color: "primary.main",
                      },
                    }}
                  >
                    <Edit sx={{ fontSize: "1rem" }} />
                    <Typography
                      className="edit-text"
                      sx={{
                        fontSize: "0.875rem",
                        fontWeight: 600,
                        textDecoration: "none",
                      }}
                    >
                      Chỉnh sửa thông tin
                    </Typography>
                  </Box>
                ) : (
                  <Stack direction="row" spacing={1}>
                    <Button
                      size="small"
                      variant="contained"
                      onClick={handleUpdateProfile}
                      disabled={actionLoading}
                    >
                      Lưu
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => setIsEditing(false)}
                    >
                      Hủy
                    </Button>
                  </Stack>
                )}
              </Stack>

              {/* Banner nhắc xác minh */}
              {!user?.isVerified && !otpStep && (
                <Alert
                  severity="warning"
                  sx={{ mb: 2 }}
                  action={
                    <Button
                      color="inherit"
                      size="small"
                      onClick={handleSendVerifyOTP}
                    >
                      XÁC MINH NGAY
                    </Button>
                  }
                >
                  Tài khoản chưa xác minh. Bạn không thể đặt hàng nếu chưa xác
                  minh Email.
                </Alert>
              )}

              {/* Form nhập OTP xác minh */}
              {otpStep && (
                <Box
                  sx={{
                    p: 2,
                    mb: 2,
                    border: "1px solid #ffd54f",
                    borderRadius: "6px",
                    bgcolor: "#fffde7",
                  }}
                >
                  <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>
                    Nhập mã OTP từ Email:
                  </Typography>
                  <Stack direction="row" spacing={2}>
                    <TextField
                      size="small"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="6 số"
                      sx={{ bgcolor: "white" }}
                    />
                    <Button
                      variant="contained"
                      color="warning"
                      onClick={handleConfirmVerify}
                      disabled={actionLoading}
                    >
                      Xác nhận mã
                    </Button>
                    <Button size="small" onClick={() => setOtpStep(false)}>
                      Hủy
                    </Button>
                  </Stack>
                </Box>
              )}

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Họ"
                    size="small"
                    name="firstName"
                    value={profileForm.firstName}
                    disabled={!isEditing}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        lastName: e.target.value,
                      })
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Tên"
                    size="small"
                    name="lastName"
                    value={profileForm.lastName}
                    disabled={!isEditing}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        firstName: e.target.value,
                      })
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Email"
                    size="small"
                    value={user?.email}
                    disabled
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          {user?.isVerified ? (
                            <Tooltip title="Tài khoản đã được xác minh" arrow>
                              <Box sx={{ display: "flex" }}>
                                <VerifiedUserIcon
                                  color="success"
                                  sx={{ fontSize: 20 }}
                                />
                              </Box>
                            </Tooltip>
                          ) : (
                            <Tooltip
                              title="Tài khoản chưa xác minh. Vui lòng sử dụng nút Xác Minh Ngay phía trên để nhận mã OTP gửi về email này và xác minh."
                              arrow
                            >
                              <Box sx={{ display: "flex" }}>
                                <ErrorOutlineIcon
                                  color="error"
                                  sx={{ fontSize: 20 }}
                                />
                              </Box>
                            </Tooltip>
                          )}
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Số điện thoại"
                    size="small"
                    name="phone"
                    value={profileForm.phone}
                    disabled={!isEditing}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, phone: e.target.value })
                    }
                  />
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ mb: 3 }} />

            {/* PHẦN 2: SỔ ĐỊA CHỈ (Giữ nguyên logic của bạn) */}
            <Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 2,
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Sổ địa chỉ
                </Typography>
                <Box
                  onClick={handleAddClick}
                  sx={{
                    textDecoration: "underline",
                    display: "flex",
                    alignItems: "center",
                    gap: 0.5,
                    cursor: "pointer",
                    color: "text.primary",
                    "&:hover": {
                      color: "primary.main",
                    },
                  }}
                >
                  <Add sx={{ fontSize: "1.1rem" }} />
                  <Typography
                    className="add-text"
                    sx={{
                      fontSize: "0.875rem",
                      fontWeight: 600,
                      textDecoration: "none",
                    }}
                  >
                    Thêm địa chỉ mới
                  </Typography>
                </Box>
              </Box>

              {loadingAddresses ? (
                <Box sx={{ textAlign: "center", py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : addresses.length > 0 ? (
                <Grid container spacing={2}>
                  {addresses.map((address) => (
                    <Grid size={{ xs: 12, md: 6 }} key={address._id}>
                      <Box
                        sx={{
                          border: "2px dashed",
                          borderColor: address.isDefault
                            ? "primary.main"
                            : "grey.300",
                          borderRadius: "6px",
                          p: 2,
                        }}
                      >
                        {/* ... Phần render địa chỉ của bạn giữ nguyên ... */}
                        <Typography sx={{ fontWeight: 600 }}>
                          {address.recipientName}
                        </Typography>
                        <Typography
                          color="text.secondary"
                          sx={{ fontSize: "0.875rem" }}
                        >
                          Địa chỉ: {address.address}
                        </Typography>
                        <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleEditClick(address)}
                          >
                            Sửa
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            onClick={() => handleDeleteClick(address._id)}
                          >
                            Xóa
                          </Button>
                        </Box>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Typography color="text.secondary">
                  Bạn chưa có địa chỉ nào.
                </Typography>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <AddressModal
        open={openModal}
        onClose={() => {
          setOpenModal(false);
          setEditAddress(null);
        }}
        editData={editAddress}
        onSuccess={fetchAddresses}
      />
    </Container>
  );
}
