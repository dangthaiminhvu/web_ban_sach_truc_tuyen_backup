import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Stack,
  Avatar,
  IconButton,
  MenuItem,
  Checkbox,
  FormControlLabel,
  CircularProgress,
  Paper,
  Autocomplete,
  Divider,
  Grid,
} from "@mui/material";
import { Photo, Delete, ArrowBack, Save, Search } from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { useNavigate, useParams } from "react-router-dom";
import useDebounce from "../../../../../hooks/useDebounce";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";
import { accountService } from "../../../../../services/accountService";
import { uploadFile } from "../../../../../services/uploadService";
import { voucherService } from "../../../../../services/voucherService";
import { roleService } from "../../../../../services/roleService";
import { accountVoucherService } from "../../../../../services/accountVoucherService";
import type { Address } from "../../../../../types/Address";
import { addressService } from "../../../../../services/addressService";
import AddressModal from "../../../../Account/components/AddressModal";

dayjs.extend(utc);

const defaultForm = {
  username: "",
  password: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  gender: "" as "" | "MALE" | "FEMALE" | "OTHER",
  role: "" as string,
  status: "ACTIVE" as "" | "ACTIVE" | "SUSPENDED" | "DELETED",
  avatarUrl: "",
  dateOfBirth: dayjs(),
  isVerified: false,
};

const UserEditor: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // Lấy ID từ URL nếu là trang Sửa
  const isEditMode = !!id && id !== "new";

  const [form, setForm] = useState<any>(defaultForm);
  const [loading, setLoading] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const [roleOptions, setRoleOptions] = useState<any[]>([]);
  const [roleLoading, setRoleLoading] = useState(false);
  const [roleSearch, setRoleSearch] = useState("");
  const debouncedRoleSearch = useDebounce(roleSearch, 400);

  const [voucherOptions, setVoucherOptions] = useState<any[]>([]); // Danh sách tất cả voucher
  const [selectedVouchers, setSelectedVouchers] = useState<any[]>([]); // Voucher được chọn để cấp
  const [voucherLoading, _setVoucherLoading] = useState(false);
  const [existingVouchers, setExistingVouchers] = useState<any[]>([]);
  const [filterVoucherText, setFilterVoucherText] = useState("");
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressLoading, setAddressLoading] = useState(false);
  const [openAddressModal, setOpenAddressModal] = useState(false);
  const [editAddressData, setEditAddressData] = useState<Address | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<any>({});

  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const notification = useNotification();

  // --- 1. Fetch Data ban đầu (User info nếu edit + Danh sách Voucher) ---
  useEffect(() => {
    const initData = async () => {
      try {
        setLoading(true);

        // --- 1. Fetch danh sách Voucher qua Service ---
        const voucherRes = await voucherService.get(0, 100, {
          status: "ACTIVE",
        });

        if (voucherRes.success) {
          // Service đã trả về { success: true, data: Voucher[] } nên ta lấy trực tiếp .data
          setVoucherOptions(voucherRes.data || []);
        }

        // --- 2. Nếu là Edit mode, fetch thông tin User ---
        if (isEditMode && id) {
          const res = await accountService.getById(id);
          const editData = res.data || res; // Tùy vào cấu trúc trả về của accountService

          if (editData) {
            setForm({
              username: editData.username ?? "",
              password: "",
              firstName: editData.firstName ?? "",
              lastName: editData.lastName ?? "",
              email: editData.email ?? "",
              phone: editData.phone ?? "",
              address: editData.address ?? "",
              gender: editData.gender ?? "OTHER",
              role:
                typeof editData.role === "object"
                  ? editData.role._id
                  : editData.role ?? "",
              status: editData.status ?? "ACTIVE",
              avatarUrl: editData.avatarUrl ?? "",
              dateOfBirth: editData.dateOfBirth
                ? dayjs.utc(editData.dateOfBirth)
                : dayjs(),
              isVerified: editData.isVerified ?? false,
            });

            // Xử lý hiển thị Role hiện tại cho Autocomplete
            if (editData.role) {
              const roleObj =
                typeof editData.role === "object"
                  ? editData.role
                  : { _id: editData.role, name: "Đang tải..." };

              setRoleOptions((prev) =>
                prev.some((r) => r._id === roleObj._id)
                  ? prev
                  : [...prev, roleObj]
              );
            }
          }
          const accountVoucherRes = await accountVoucherService.get(0, 100, {
            accountId: id,
          });

          if (accountVoucherRes.success) {
            setExistingVouchers(accountVoucherRes.data || []);
          }

          try {
            setAddressLoading(true);
            const addrRes = await addressService.getAll({ accountId: id });

            if (addrRes.success) {
              setAddresses(addrRes.data);
            }
          } catch (e) {
            console.error("Lỗi lấy danh sách địa chỉ:", e);
          } finally {
            setAddressLoading(false);
          }
        }
      } catch (err) {
        console.error(err);
        notification.showModal("error", "Lỗi", "Không thể tải dữ liệu.");
        navigate(-1);
      } finally {
        setLoading(false);
      }
    };

    initData();
  }, [id, isEditMode]);

  // --- 2. Fetch Roles (Searchable) ---
  useEffect(() => {
    const fetchRoles = async () => {
      setRoleLoading(true);
      try {
        // Gọi roleService.get(page, pageSize, filters)
        const res = await roleService.get(0, 100, {
          search: debouncedRoleSearch || undefined,
        });

        if (res.success) {
          // Service đã chuẩn hóa dữ liệu trả về mảng data trong res.data
          setRoleOptions(res.data);
        } else {
          setRoleOptions([]);
        }
      } catch (err) {
        console.error("Lỗi khi tải danh sách Role:", err);
        setRoleOptions([]);
      } finally {
        setRoleLoading(false);
      }
    };

    fetchRoles();
  }, [debouncedRoleSearch]);

  // Logic check quyền Admin (như cũ)
  const isEditingAdminAccount = !!(
    form.role && roleOptions.find((r) => r._id === form.role)?.name === "ADMIN"
  );

  const currentIsAdmin = !!(
    currentUser &&
    currentUser.role &&
    ((typeof currentUser.role === "object" &&
      currentUser.role.name === "ADMIN") ||
      currentUser.role === "ADMIN")
  );

  const disabledBecauseAdmin =
    isEditMode && isEditingAdminAccount && !currentIsAdmin;

  // --- Handlers ---
  const handleFileChange = (f?: File) => {
    if (!f) return;
    setAvatarFile(f);
    setForm((s: any) => ({ ...s, avatarUrl: URL.createObjectURL(f) }));
  };

  const handleRemoveAvatar = () => {
    setAvatarFile(null);
    setForm((s: any) => ({ ...s, avatarUrl: "" }));
  };

  const handleRemoveExistingVoucher = async (accountVoucherId: string) => {
    if (!window.confirm("Bạn có chắc muốn thu hồi voucher này của người dùng?"))
      return;

    try {
      setLoading(true);
      // Gọi service xóa (đã có sẵn trong accountVoucherService)
      const res = await accountVoucherService.remove(accountVoucherId);

      if (res.success) {
        notification.showModal("success", "Thành công", "Đã thu hồi voucher.");
        // Cập nhật lại state bằng cách lọc bỏ cái vừa xóa
        setExistingVouchers((prev) =>
          prev.filter((item) => item._id !== accountVoucherId)
        );
      } else {
        notification.showModal("error", "Lỗi", res.message || "Không thể xóa.");
      }
    } catch (err: any) {
      notification.showModal("error", "Lỗi", err.message || "Lỗi server.");
    } finally {
      setLoading(false);
    }
  };

  const validate = () => {
    const newErrors: any = {};
    if (!form.username) newErrors.username = "Vui lòng nhập username";
    if (!isEditMode && !form.password)
      newErrors.password = "Vui lòng nhập mật khẩu";
    if (!form.email) newErrors.email = "Vui lòng nhập email";
    if (!form.role) newErrors.role = "Vui lòng chọn role";
    return newErrors;
  };

  const handleSubmit = async () => {
    if (disabledBecauseAdmin) {
      setError("Bạn không có quyền chỉnh sửa tài khoản ADMIN.");
      return;
    }

    const v = validate();
    if (Object.keys(v).length > 0) {
      setErrors(v);
      return;
    }
    setErrors({});
    setLoading(true);
    setError(null);

    try {
      // 1. Chuẩn bị payload User (Giữ nguyên logic cũ của bạn)
      const payload: any = {
        username: form.username,
        firstName: form.firstName || undefined,
        lastName: form.lastName || undefined,
        email: form.email,
        phone: form.phone || undefined,
        address: form.address || undefined,
        gender: form.gender || undefined,
        status: form.status || undefined,
        role: form.role,
        isVerified: !!form.isVerified,
        dateOfBirth: form.dateOfBirth
          ? form.dateOfBirth.format("YYYY-MM-DD")
          : undefined,
      };

      if (!isEditMode && form.password) payload.password = form.password;
      if (isEditMode && form.password) payload.password = form.password;

      // Upload avatar nếu có (Giữ nguyên)
      if (avatarFile) {
        const up = await uploadFile(avatarFile);
        if (up?.file) payload.avatarUrl = up.file;
        else if (up?.data?.file) payload.avatarUrl = up.data.file;
      } else if (form.avatarUrl && !form.avatarUrl.startsWith("blob:")) {
        payload.avatarUrl = form.avatarUrl;
      }

      // 2. Gọi API Tạo/Sửa User
      let userId = id;
      let userRes;

      if (isEditMode && id) {
        userRes = await accountService.update(id, payload);
      } else {
        userRes = await accountService.create(payload);
        if (userRes?.success || userRes?.data?._id) {
          userId = userRes.data?._id || userRes.data?.id;
        }
      }

      if (!userRes?.success && !userRes?.data) {
        throw new Error(userRes?.message || "Thao tác thất bại");
      }

      // --- 3. XỬ LÝ CẤP VOUCHER---
      if (selectedVouchers.length > 0 && userId) {
        const results = await Promise.all(
          selectedVouchers.map((v) =>
            accountVoucherService.giveToUser(userId!, v._id)
          )
        );

        const successCount = results.filter((r: any) => r.success).length;
        const failCount = selectedVouchers.length - successCount;

        if (failCount > 0) {
          notification.showModal(
            "warning",
            "Hoàn tất một phần",
            `Đã lưu user. Cấp thành công ${successCount} voucher, thất bại ${failCount} (có thể do user đã sở hữu).`
          );
        } else {
          notification.showModal(
            "success",
            "Thành công!",
            isEditMode
              ? `Cập nhật thành công và đã cấp thêm ${successCount} voucher.`
              : "Tạo tài khoản và cấp voucher thành công."
          );
        }

        // Reset ô nhập voucher về rỗng sau khi cấp thành công
        setSelectedVouchers([]);
      } else {
        // Trường hợp không chọn voucher nào
        notification.showModal(
          "success",
          "Thành công",
          isEditMode
            ? "Cập nhật tài khoản thành công"
            : "Tạo tài khoản thành công"
        );
      }

      // --- 4. CẬP NHẬT LẠI GIAO DIỆN (QUAN TRỌNG) ---

      // Reset ô nhập voucher về rỗng
      setSelectedVouchers([]);

      // Tải lại danh sách voucher trong ví để hiển thị ngay lập tức
      if (userId) {
        try {
          const accountVoucherRes = await accountVoucherService.get(0, 100, {
            accountId: userId,
          });
          if (accountVoucherRes.success) {
            setExistingVouchers(accountVoucherRes.data || []);
          }
        } catch (refreshErr) {
          console.error("Không thể tải lại danh sách voucher", refreshErr);
        }
      }

      // Reload địa chỉ nếu cần
      try {
        setAddressLoading(true);
        const addrRes = await addressService.getAll({ accountId: userId });
        if (addrRes.success) {
          setAddresses(addrRes.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setAddressLoading(false);
      }

      // --- 5. ĐIỀU HƯỚNG ---
      // Nếu bạn muốn ở lại trang để check voucher thì comment dòng này lại.
      // Nếu vẫn muốn về trang danh sách thì giữ nguyên.
      // navigate("/admin/users");
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || err.message || "Lỗi server";
      setError(errorMessage);
      notification.showModal("error", "Lỗi!", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // --- Address Handlers ---
  const handleAddAddress = () => {
    setEditAddressData(null);
    setOpenAddressModal(true);
  };

  const handleEditAddress = (addr: Address) => {
    setEditAddressData(addr);
    setOpenAddressModal(true);
  };

  const handleDeleteAddress = async (addrId: string) => {
    if (!window.confirm("Xóa địa chỉ này?")) return;
    try {
      await addressService.delete(addrId);
      setAddresses((prev) => prev.filter((a) => a._id !== addrId));
      notification.showModal("success", "Thành công", "Đã xóa địa chỉ");
    } catch (e: any) {
      notification.showModal("error", "Lỗi", e.message);
    }
  };

  // Callback khi lưu modal thành công -> Refresh list
  const handleAddressSaveSuccess = async () => {
    if (!id) return;
    const res = await addressService.getAll({ accountId: id });
    if (res.success) setAddresses(res.data);
  };

  return (
    <Box>
      {/* Header Breadcrumbs */}
      <Stack direction="row" alignItems="center" spacing={2} mb={3}>
        <IconButton onClick={() => navigate("/admin/users")}>
          <ArrowBack />
        </IconButton>
        <Box>
          <Typography variant="h5" fontWeight="bold" mt={1}>
            {isEditMode
              ? "Cập nhật thông tin người dùng"
              : "Tạo người dùng mới"}
          </Typography>
        </Box>
      </Stack>

      <Paper elevation={3} sx={{ p: 4, borderRadius: 1 }}>
        {error && (
          <Box mb={3} p={2} bgcolor="#ffebee" borderRadius={1}>
            <Typography color="error">{error}</Typography>
          </Box>
        )}

        <Grid container spacing={4}>
          {/* Cột Trái: Avatar & Voucher */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Stack spacing={3} alignItems="center">
              {/* Avatar Box */}
              <Box
                sx={{
                  p: 3,
                  border: "1px dashed #ccc",
                  borderRadius: 2,
                  width: "100%",
                  textAlign: "center",
                }}
              >
                <Typography variant="subtitle1" fontWeight="bold" mb={2}>
                  Ảnh đại diện
                </Typography>
                <Avatar
                  src={form.avatarUrl || undefined}
                  alt={form.username}
                  sx={{ width: 120, height: 120, mb: 2, mx: "auto" }}
                />
                <Stack direction="row" spacing={1} justifyContent="center">
                  <Button
                    variant="outlined"
                    component="label"
                    startIcon={<Photo />}
                    size="small"
                    disabled={disabledBecauseAdmin}
                  >
                    Tải ảnh
                    <input
                      hidden
                      accept="image/*"
                      type="file"
                      onChange={(e) => {
                        const f = e.target.files && e.target.files[0];
                        if (f) handleFileChange(f);
                      }}
                    />
                  </Button>
                  <Button
                    color="error"
                    variant="outlined"
                    size="small"
                    onClick={handleRemoveAvatar}
                    disabled={disabledBecauseAdmin || !form.avatarUrl}
                  >
                    <Delete />
                  </Button>
                </Stack>
              </Box>

              {/* Voucher Box */}
              <Box sx={{ width: "100%" }}>
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                  Cấp Voucher (Quà tặng)
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  mb={1}
                >
                  Chọn voucher để thêm vào ví người dùng ngay khi lưu.
                </Typography>
                <Autocomplete
                  multiple
                  options={voucherOptions}
                  getOptionLabel={(option) =>
                    `${option.code} - ${
                      option.discountValue
                        ? option.discountValue +
                          (option.type === "PERCENT" ? "%" : "đ")
                        : ""
                    }`
                  }
                  value={selectedVouchers}
                  onChange={(_, newValue) => setSelectedVouchers(newValue)}
                  loading={voucherLoading}
                  disabled={loading}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Chọn Vouchers"
                      placeholder="Tìm kiếm voucher..."
                    />
                  )}
                  renderOption={(props, option) => {
                    const { key, ...otherProps } = props;
                    return (
                      <li key={key} {...otherProps}>
                        <Box>
                          <Typography variant="body2" fontWeight="bold">
                            {option.code}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {option.name}
                          </Typography>
                        </Box>
                      </li>
                    );
                  }}
                />
                {isEditMode && existingVouchers.length > 0 && (
                  <Box mt={3} p={2} border="1px solid #e0e0e0" borderRadius={2}>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      mb={2}
                    >
                      <Typography variant="subtitle2" fontWeight="bold">
                        Ví Voucher ({existingVouchers.length})
                      </Typography>
                    </Stack>

                    {/* Ô tìm kiếm nhanh voucher trong ví */}
                    <TextField
                      placeholder="Tìm voucher trong ví..."
                      size="small"
                      fullWidth
                      value={filterVoucherText}
                      onChange={(e) => setFilterVoucherText(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <Search
                            fontSize="small"
                            sx={{ mr: 1, color: "text.secondary" }}
                          />
                        ),
                      }}
                      sx={{ mb: 2 }}
                    />

                    {/* Vùng danh sách CÓ THANH CUỘN (Scrollable) */}
                    <Box sx={{ maxHeight: 250, overflowY: "auto", pr: 1 }}>
                      <Stack spacing={1}>
                        {existingVouchers
                          // Lọc danh sách theo từ khóa tìm kiếm
                          .filter((item) => {
                            const searchText = filterVoucherText.toLowerCase();
                            const code =
                              item.voucher?.code?.toLowerCase() || "";
                            const name =
                              item.voucher?.name?.toLowerCase() || "";
                            return (
                              code.includes(searchText) ||
                              name.includes(searchText)
                            );
                          })
                          .map((item) => (
                            <Paper
                              key={item._id}
                              variant="outlined"
                              sx={{
                                p: 1.5,
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                bgcolor: item.isUsedUp ? "#fdfdfd" : "#f0fff4", // Xanh nhạt cho cái chưa dùng
                                borderColor: item.isUsedUp
                                  ? "#e0e0e0"
                                  : "#c6f6d5",
                                transition: "0.2s",
                                "&:hover": {
                                  boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                                },
                              }}
                            >
                              <Box sx={{ overflow: "hidden" }}>
                                <Typography
                                  variant="body2"
                                  fontWeight="bold"
                                  color={
                                    item.isUsedUp
                                      ? "text.secondary"
                                      : "success.dark"
                                  }
                                >
                                  {item.voucher?.code || "Mã lỗi"}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  display="block"
                                  noWrap
                                >
                                  {item.voucher?.name}
                                </Typography>
                                <Box
                                  display="flex"
                                  alignItems="center"
                                  mt={0.5}
                                >
                                  <Box
                                    sx={{
                                      width: 8,
                                      height: 8,
                                      borderRadius: "50%",
                                      bgcolor: item.isUsedUp
                                        ? "text.disabled"
                                        : "success.main",
                                      mr: 1,
                                    }}
                                  />
                                  <Typography
                                    variant="caption"
                                    sx={{
                                      fontWeight: 600,
                                      color: item.isUsedUp
                                        ? "text.disabled"
                                        : "success.main",
                                    }}
                                  >
                                    {item.isUsedUp ? "Đã dùng hết" : "Khả dụng"}
                                  </Typography>
                                </Box>
                              </Box>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() =>
                                  handleRemoveExistingVoucher(item._id)
                                }
                                disabled={loading}
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                            </Paper>
                          ))}

                        {/* Nếu tìm không thấy */}
                        {existingVouchers.length > 0 &&
                          existingVouchers.filter((i) =>
                            i.voucher?.code
                              ?.toLowerCase()
                              .includes(filterVoucherText.toLowerCase())
                          ).length === 0 && (
                            <Typography
                              variant="caption"
                              align="center"
                              color="text.secondary"
                              py={2}
                            >
                              Không tìm thấy voucher nào.
                            </Typography>
                          )}
                      </Stack>
                    </Box>
                  </Box>
                )}
              </Box>
            </Stack>
          </Grid>

          {/* Cột Phải: Form thông tin */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Typography variant="h6" mb={2} color="primary">
              Thông tin tài khoản
            </Typography>
            <Stack spacing={2}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label="Username"
                    value={form.username}
                    required
                    onChange={(e) =>
                      setForm({ ...form, username: e.target.value })
                    }
                    fullWidth
                    disabled={disabledBecauseAdmin}
                    error={!!errors.username}
                    helperText={errors.username}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  {!isEditMode ? (
                    <TextField
                      label="Mật khẩu"
                      type="password"
                      required
                      value={form.password}
                      onChange={(e) =>
                        setForm({ ...form, password: e.target.value })
                      }
                      fullWidth
                      error={!!errors.password}
                      helperText={errors.password}
                    />
                  ) : (
                    <TextField
                      label="Mật khẩu mới (Để trống nếu không đổi)"
                      type="password"
                      value={form.password}
                      onChange={(e) =>
                        setForm({ ...form, password: e.target.value })
                      }
                      fullWidth
                      disabled={disabledBecauseAdmin}
                    />
                  )}
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label="Họ"
                    value={form.firstName}
                    onChange={(e) =>
                      setForm({ ...form, firstName: e.target.value })
                    }
                    fullWidth
                    disabled={disabledBecauseAdmin}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label="Tên"
                    value={form.lastName}
                    onChange={(e) =>
                      setForm({ ...form, lastName: e.target.value })
                    }
                    fullWidth
                    disabled={disabledBecauseAdmin}
                  />
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label="Email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    fullWidth
                    disabled={disabledBecauseAdmin}
                    error={!!errors.email}
                    helperText={errors.email}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label="Số điện thoại"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    fullWidth
                    disabled={disabledBecauseAdmin}
                  />
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" color="primary">
                Phân quyền & Trạng thái
              </Typography>

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Autocomplete
                    options={roleOptions}
                    getOptionLabel={(option) => option.name || ""}
                    value={roleOptions.find((r) => r._id === form.role) || null}
                    onChange={(_, newValue) => {
                      setForm({ ...form, role: newValue?._id || "" });
                      setErrors({ ...errors, role: "" });
                    }}
                    loading={roleLoading}
                    onInputChange={(_, val, reason) => {
                      if (reason === "input") setRoleSearch(val);
                    }}
                    disabled={disabledBecauseAdmin}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Vai trò (Role)"
                        required
                        error={!!errors.role}
                        helperText={errors.role}
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {roleLoading && <CircularProgress size={20} />}
                              {params.InputProps.endAdornment}
                            </>
                          ),
                        }}
                      />
                    )}
                    isOptionEqualToValue={(opt, val) => opt._id === val._id}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label="Trạng thái"
                    select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                    fullWidth
                    disabled={disabledBecauseAdmin}
                  >
                    <MenuItem value="ACTIVE">Hoạt động (Active)</MenuItem>
                    <MenuItem value="SUSPENDED">Tạm khóa (Suspended)</MenuItem>
                    <MenuItem value="DELETED">Đã xóa (Deleted)</MenuItem>
                  </TextField>
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label="Giới tính"
                    select
                    value={form.gender}
                    onChange={(e) =>
                      setForm({ ...form, gender: e.target.value })
                    }
                    fullWidth
                    disabled={disabledBecauseAdmin}
                  >
                    <MenuItem value="">-- Chọn --</MenuItem>
                    <MenuItem value="MALE">Nam</MenuItem>
                    <MenuItem value="FEMALE">Nữ</MenuItem>
                    <MenuItem value="OTHER">Khác</MenuItem>
                  </TextField>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <LocalizationProvider
                    dateAdapter={AdapterDayjs}
                    adapterLocale="vi"
                  >
                    <DatePicker
                      label="Ngày sinh"
                      value={form.dateOfBirth ? dayjs(form.dateOfBirth) : null}
                      onChange={(newValue) =>
                        setForm({ ...form, dateOfBirth: newValue })
                      }
                      format="DD/MM/YYYY"
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          disabled: disabledBecauseAdmin,
                        },
                      }}
                    />
                  </LocalizationProvider>
                </Grid>
              </Grid>

              <FormControlLabel
                control={
                  <Checkbox
                    checked={!!form.isVerified}
                    onChange={(e) =>
                      setForm({ ...form, isVerified: e.target.checked })
                    }
                    disabled={disabledBecauseAdmin}
                  />
                }
                label="Đã xác minh tài khoản (Verified)"
              />
            </Stack>

            {/* --- [MỚI] BLOCK QUẢN LÝ ĐỊA CHỈ (Chỉ hiện khi Edit Mode) --- */}
            {isEditMode && (
              <>
                <Divider sx={{ my: 3 }} />
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  mb={2}
                >
                  <Typography variant="h6" color="primary">
                    Sổ địa chỉ ({addresses.length})
                  </Typography>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={handleAddAddress}
                    disabled={disabledBecauseAdmin}
                  >
                    + Thêm địa chỉ
                  </Button>
                </Box>

                {addressLoading ? (
                  <CircularProgress size={20} />
                ) : addresses.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    Chưa có địa chỉ nào.
                  </Typography>
                ) : (
                  <Grid container spacing={2}>
                    {addresses.map((addr) => (
                      <Grid size={{ xs: 12 }} key={addr._id}>
                        <Paper
                          variant="outlined"
                          sx={{
                            p: 2,
                            bgcolor: addr.isDefault ? "#f0f7ff" : "white",
                            borderColor: addr.isDefault
                              ? "primary.main"
                              : "divider",
                          }}
                        >
                          <Stack
                            direction="row"
                            justifyContent="space-between"
                            alignItems="start"
                          >
                            <Box>
                              <Typography variant="subtitle2" fontWeight="bold">
                                {addr.recipientName}
                                {addr.isDefault && (
                                  <Box
                                    component="span"
                                    sx={{
                                      ml: 1,
                                      px: 1,
                                      py: 0.5,
                                      bgcolor: "primary.main",
                                      color: "white",
                                      borderRadius: 1,
                                      fontSize: "0.7rem",
                                    }}
                                  >
                                    Mặc định
                                  </Box>
                                )}
                              </Typography>
                              <Typography variant="body2">
                                {addr.phone}
                              </Typography>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                              >
                                {addr.address}
                              </Typography>
                            </Box>
                            <Stack direction="row" spacing={1}>
                              <IconButton
                                size="small"
                                onClick={() => handleEditAddress(addr)}
                                disabled={disabledBecauseAdmin}
                              >
                                <Save fontSize="small" />{" "}
                                {/* Icon tạm, nên dùng Edit */}
                              </IconButton>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDeleteAddress(addr._id)}
                                disabled={disabledBecauseAdmin}
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                            </Stack>
                          </Stack>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                )}

                {/* Modal Địa Chỉ (Tái sử dụng) */}
                <AddressModal
                  open={openAddressModal}
                  onClose={() => setOpenAddressModal(false)}
                  editData={editAddressData}
                  onSuccess={handleAddressSaveSuccess}
                  targetAccountId={id}
                  // *Quan trọng*: Nếu Modal cũ của bạn chưa hỗ trợ truyền accountId từ ngoài vào (để Admin tạo hộ),
                  // bạn cần sửa AddressModal một chút hoặc truyền accountId vào props nếu Modal hỗ trợ.
                  // Nếu AddressModal tự lấy current user ID thì Admin sẽ tạo nhầm cho Admin.
                  // => GIẢI PHÁP: Truyền prop `targetAccountId={id}` vào Modal.
                  // (Bạn cần update AddressModal để nhận prop này và truyền xuống service create)
                />
              </>
            )}

            <Stack direction="row" spacing={2} justifyContent="flex-end" mt={4}>
              <Button
                variant="outlined"
                size="large"
                onClick={() => navigate("/admin/users")}
                disabled={loading}
              >
                Hủy bỏ
              </Button>
              <Button
                variant="contained"
                size="large"
                startIcon={
                  loading ? (
                    <CircularProgress size={20} color="inherit" />
                  ) : (
                    <Save />
                  )
                }
                onClick={handleSubmit}
                disabled={loading || disabledBecauseAdmin}
              >
                {isEditMode ? "Lưu thay đổi" : "Tạo người dùng"}
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default UserEditor;
