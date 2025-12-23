import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import AccountSidebar from "./components/AccountSidebar";
import LogoutButton from "../../components/common/LogoutButton/LogoutButton";
import AddressModal from "./components/AddressModal";
import { addressService } from "../../services/addressService";
import { useNotification } from "../../components/common/NotificationModal/NotificationProvider";
import type { Address } from "../../types/Address";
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
  const { user, isLoggedIn, loading } = useAuth();
  const navigate = useNavigate();
  const notification = useNotification();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  // Modal thêm/sửa địa chỉ
  const [editAddress, setEditAddress] = useState<Address | null>(null);

  useEffect(() => {
    if (!loading && !isLoggedIn) navigate("/login");
  }, [loading, isLoggedIn, navigate]);

  useEffect(() => {
    if (isLoggedIn) {
      fetchAddresses();
    }
  }, [isLoggedIn]);

  // Lấy danh sách địa chỉ
  const fetchAddresses = async () => {
    if (!user?._id) return;
    setLoadingAddresses(true);
    const result = await addressService.getAll({ accountId: user._id });
    if (result.success) {
      setAddresses(result.data);
    } else {
      notification.showModal(
        "error",
        "Lỗi!",
        result.message || "Không thể tải danh sách địa chỉ"
      );
    }
    setLoadingAddresses(false);
  };

  const handleAddClick = () => {
    setEditAddress(null);
    setOpenModal(true);
  };

  const handleEditClick = (address: Address) => {
    setEditAddress(address);
    setOpenModal(true);
  };

  const handleDeleteClick = async (addressId: string) => {
    // Sẽ hiển thị thêm thông báo lên màn hình sau
    if (!window.confirm("Bạn có chắc chắn muốn xóa địa chỉ này?")) {
      return;
    }

    const result = await addressService.delete(addressId);
    if (result.success) {
      notification.showModal(
        "success",
        "Thành công!",
        result.message || "Xóa địa chỉ thành công"
      );
      fetchAddresses();
    } else {
      notification.showModal(
        "error",
        "Lỗi!",
        result.message || "Không thể xóa địa chỉ"
      );
    }
  };

  const handleModalSuccess = () => {
    fetchAddresses();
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
        {/* Sidebar */}
        <Grid size={{ xs: 12, md: 3 }}>
          <AccountSidebar />
        </Grid>

        {/* Content */}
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
            </Box>

            {/* Sổ địa chỉ */}
            <Box>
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
                  onClick={handleAddClick}
                  sx={{
                    cursor: "pointer",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    "&:hover": { color: "primary.dark" },
                    textDecoration: "underline",
                  }}
                >
                  + Thêm địa chỉ mới
                </Typography>
              </Box>

              {/* Grid cho danh sách địa chỉ */}
              {loadingAddresses ? (
                <Box sx={{ textAlign: "center", py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : addresses.length > 0 ? (
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  {addresses.map((address) => (
                    <Grid size={{ xs: 12, md: 6 }} key={address._id}>
                      <Box
                        sx={{
                          border: "2px dashed",
                          // Nếu địa chỉ là mặc định, viền sẽ có màu xanh, nếu không sẽ có màu đen
                          borderColor: address.isDefault
                            ? "primary.main"
                            : "grey.300",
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
                            {address.recipientName}
                          </Typography>
                          {address.isDefault && (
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
                          )}
                        </Box>

                        <Typography
                          color="text.secondary"
                          sx={{ fontSize: "0.875rem" }}
                        >
                          Địa chỉ: {address.address}
                        </Typography>
                        <Typography
                          color="text.secondary"
                          sx={{ fontSize: "0.875rem" }}
                        >
                          Điện thoại: {address.phone}
                        </Typography>

                        <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleEditClick(address)} // Gọi hàm sửa địa chỉ
                            sx={{
                              borderRadius: "4px",
                              borderColor: "primary.main",
                              "&:hover": {
                                backgroundColor: "primary.main",
                                color: "white",
                              },
                            }}
                          >
                            Sửa
                          </Button>

                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            onClick={() => handleDeleteClick(address._id)} // Gọi hàm xóa địa chỉ
                            sx={{
                              borderRadius: "4px",
                              borderColor: "error.main",
                              "&:hover": {
                                backgroundColor: "error.main",
                                color: "white",
                              },
                            }}
                          >
                            Xóa
                          </Button>
                        </Box>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Grid size={{ xs: 12 }} sx={{ mt: 1 }}>
                  <Typography color="text.secondary" sx={{ pt: 1 }}>
                    Bạn chưa có địa chỉ nào. Hãy thêm địa chỉ mới!
                  </Typography>
                </Grid>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Modal thêm/sửa địa chỉ */}
      <AddressModal
        open={openModal}
        onClose={() => {
          setOpenModal(false);
          setEditAddress(null);
        }}
        editData={editAddress}
        onSuccess={handleModalSuccess}
      />
    </Container>
  );
}
