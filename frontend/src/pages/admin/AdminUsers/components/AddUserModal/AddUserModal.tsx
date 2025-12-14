import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Stack,
  MenuItem,
  Avatar,
  IconButton,
  CircularProgress,
  Typography,
  FormControlLabel,
  Checkbox,
  Autocomplete,
  Grid,
} from "@mui/material";
import { Photo, Delete } from "@mui/icons-material";
import type { Account } from "../../../../../types/Account";
import { accountService } from "../../../../../services/accountService";
import { uploadFile } from "../../../../../services/uploadService";
import { AppConfig } from "../../../../../config/appConfig";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import utc from "dayjs/plugin/utc";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";
import useDebounce from "../../../../../hooks/useDebounce";

dayjs.extend(utc);

interface AddUserModalProps {
  open: boolean;
  onClose: () => void;
  editData?: Account | null;
  onSuccess?: () => void;
}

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
  status: "" as "" | "ACTIVE" | "SUSPENDED" | "DELETED",
  avatarUrl: "",
  dateOfBirth: "",
  isVerified: false,
};

type FormState = typeof defaultForm;

const AddUserModal: React.FC<AddUserModalProps> = ({
  open,
  onClose,
  editData,
  onSuccess,
}) => {
  const [form, setForm] = useState<any>(defaultForm);
  const [loading, setLoading] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const [roleOptions, setRoleOptions] = useState<any[]>([]);
  const [roleLoading, setRoleLoading] = useState(false);
  const [roleSearch, setRoleSearch] = useState("");
  const debouncedRoleSearch = useDebounce(roleSearch, 400);

  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<any>({});

  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;

  const notification = useNotification();

  useEffect(() => {
    // Chỉ chạy khi modal mở
    if (!open) return;

    if (editData) {
      // --- TRƯỜNG HỢP SỬA (EDIT) ---
      setForm({
        username: editData.username ?? "",
        password: "", // Không điền password cũ
        firstName: editData.firstName ?? "",
        lastName: editData.lastName ?? "",
        email: editData.email ?? "",
        phone: editData.phone ?? "",
        address: editData.address ?? "",
        gender: editData.gender ?? "OTHER",
        // Lấy ID của role (dù backend trả về object hay string)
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
      setAvatarFile(null);

      // --- Thêm Role hiện tại vào danh sách options ---
      // Mục đích: Để Autocomplete có dữ liệu hiển thị tên Role ngay lập tức
      // (tránh trường hợp danh sách search rỗng làm ô Role bị trắng)
      if (editData.role) {
        const roleObj =
          typeof editData.role === "object"
            ? editData.role
            : { _id: editData.role, name: "Đang tải..." }; // Fallback nếu chỉ có ID

        setRoleOptions((prev) =>
          prev.some((r) => r._id === roleObj._id) ? prev : [...prev, roleObj]
        );
      }
    } else {
      // --- TRƯỜNG HỢP THÊM MỚI (ADD) ---
      setForm({
        ...defaultForm,
        dateOfBirth: dayjs(), // Mặc định là hôm nay
      });
      setAvatarFile(null);
    }

    setError(null);
  }, [open, editData]);

  useEffect(() => {
    if (!open) return;
    const fetchRoles = async () => {
      setRoleLoading(true);
      try {
        const res = await AppConfig.api.get("/roles", {
          params: { search: debouncedRoleSearch || undefined, limit: 100 },
        });
        if (res?.data?.success) {
          setRoleOptions(res.data.data || []);
        } else if (Array.isArray(res?.data)) {
          setRoleOptions(res.data || []);
        }
      } catch (err) {
        setRoleOptions([]);
      } finally {
        setRoleLoading(false);
      }
    };
    fetchRoles();
  }, [debouncedRoleSearch, open]);

  const isEditingAdminAccount = !!(
    editData &&
    editData.role &&
    // role may be object {name} or string; check both
    ((typeof editData.role === "object" && editData.role.name === "ADMIN") ||
      editData.role.name === "ADMIN")
  );

  const currentIsAdmin = !!(
    currentUser &&
    currentUser.role &&
    ((typeof currentUser.role === "object" &&
      currentUser.role.name === "ADMIN") ||
      currentUser.role === "ADMIN")
  );

  const disabledBecauseAdmin = isEditingAdminAccount && !currentIsAdmin;

  const handleFileChange = (f?: File) => {
    if (!f) return;
    setAvatarFile(f);
    // show preview url in avatarUrl (temporary using object URL)
    setForm((s: any) => ({ ...s, avatarUrl: URL.createObjectURL(f) }));
  };

  const handleRemoveAvatar = () => {
    setAvatarFile(null);
    setForm((s: any) => ({ ...s, avatarUrl: "" }));
  };

  const validate = () => {
    const newErrors: any = {};

    if (!form.username) newErrors.username = "Vui lòng nhập username";
    if (!editData && !form.password)
      newErrors.password = "Vui lòng nhập mật khẩu";
    if (!form.email) newErrors.email = "Vui lòng nhập email";
    if (!form.role) newErrors.role = "Vui lòng chọn role";
    if (!form.status) newErrors.status = "Vui lòng chọn trạng thái";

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
      const payload: any = {
        username: form.username,
        firstName: form.firstName || undefined,
        lastName: form.lastName || undefined,
        email: form.email,
        phone: form.phone || undefined,
        address: form.address || undefined,
        gender: form.gender || undefined,
        status: form.status || undefined,
      };

      if (form.role) payload.role = form.role;
      if (!editData && form.password) payload.password = form.password;
      if (editData && form.password) payload.password = form.password;

      if (form.dateOfBirth)
        payload.dateOfBirth = form.dateOfBirth.format("YYYY-MM-DD");

      payload.isVerified = !!form.isVerified;

      // upload avatar if new file selected
      if (avatarFile) {
        const up = await uploadFile(avatarFile);
        if (up?.file) payload.avatarUrl = up.file;
        else if (up?.data?.file) payload.avatarUrl = up.data.file;
      } else if (form.avatarUrl && !form.avatarUrl.startsWith("blob:")) {
        payload.avatarUrl = form.avatarUrl;
      }

      let res;
      if (editData) {
        res = await accountService.update(editData._id, payload);
      } else {
        res = await accountService.create(payload);
      }

      if (res?.success) {
        notification.showModal(
          "success",
          "Thành công!",
          editData
            ? "Cập nhật tài khoản thành công."
            : "Tạo tài khoản thành công."
        );

        onSuccess?.();
        onClose();
      } else {
        const msg = res?.message ?? "Thao tác thất bại";
        setError(msg);

        notification.showModal("error", "Lỗi!", msg);
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || err.message || "Lỗi server";

      setError(errorMessage);

      notification.showModal("error", "Lỗi!", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{
        sx: { height: "80vh" },
      }}
    >
      <DialogTitle>
        {editData ? "Chỉnh sửa người dùng" : "Thêm người dùng"}
      </DialogTitle>
      <DialogContent dividers>
        {disabledBecauseAdmin && (
          <Typography color="error" mb={2}>
            Bạn không có quyền chỉnh sửa thông tin ADMIN.
          </Typography>
        )}

        <Stack spacing={2} mt={1}>
          {/* Avatar + Buttons đẹp hơn, căn giữa */}
          <Stack alignItems="center" spacing={1}>
            <Avatar
              src={form.avatarUrl || undefined}
              alt={form.username || "avatar"}
              sx={{ width: 90, height: 90 }}
            />

            {/* Hàng nút căn giữa */}
            <Stack direction="row" spacing={1}>
              <input
                id="avatar-file"
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={(e) => {
                  const f = e.target.files && e.target.files[0];
                  if (f) handleFileChange(f);
                }}
              />
              <label htmlFor="avatar-file">
                <IconButton
                  component="span"
                  color="primary"
                  size="small"
                  disabled={disabledBecauseAdmin}
                >
                  <Photo fontSize="small" />
                </IconButton>
              </label>

              <IconButton
                onClick={handleRemoveAvatar}
                color="error"
                size="small"
                disabled={disabledBecauseAdmin}
              >
                <Delete fontSize="small" />
              </IconButton>
            </Stack>
          </Stack>

          <TextField
            label="Username"
            value={form.username}
            required
            onChange={(e) =>
              setForm((s: any) => ({ ...s, username: e.target.value }))
            }
            fullWidth
            disabled={disabledBecauseAdmin}
            error={!!errors.username}
            helperText={errors.username}
          />

          {!editData && (
            <TextField
              label="Mật khẩu"
              type="password"
              required
              value={form.password}
              onChange={(e) =>
                setForm((s: any) => ({ ...s, password: e.target.value }))
              }
              fullWidth
              disabled={disabledBecauseAdmin}
              error={!!errors.password}
              helperText={errors.password}
            />
          )}

          <Stack direction="row" spacing={2}>
            <TextField
              label="Họ"
              value={form.firstName}
              onChange={(e) =>
                setForm((s: any) => ({ ...s, firstName: e.target.value }))
              }
              fullWidth
              disabled={disabledBecauseAdmin}
            />
            <TextField
              label="Tên"
              value={form.lastName}
              onChange={(e) =>
                setForm((s: any) => ({ ...s, lastName: e.target.value }))
              }
              fullWidth
              disabled={disabledBecauseAdmin}
            />
          </Stack>

          <TextField
            label="Email"
            value={form.email}
            onChange={(e) =>
              setForm((s: any) => ({ ...s, email: e.target.value }))
            }
            fullWidth
            disabled={disabledBecauseAdmin}
            error={!!errors.email}
            helperText={errors.email}
          />

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 5 }}>
              {" "}
              <TextField
                label="Số điện thoại"
                value={form.phone}
                onChange={(e) =>
                  setForm((s: any) => ({ ...s, phone: e.target.value }))
                }
                fullWidth
                disabled={disabledBecauseAdmin}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 7 }}>
              <Autocomplete
                options={roleOptions}
                getOptionLabel={(option) => option.name || ""}
                value={
                  roleOptions.find((r) => r._id === form.role) ||
                  (editData?.role &&
                  typeof editData.role === "object" &&
                  (editData.role as any)._id === form.role
                    ? (editData.role as any)
                    : null) ||
                  null
                }
                onChange={(_, newValue) => {
                  setForm((prev: any) => ({
                    ...prev,
                    role: newValue?._id || "",
                  }));
                  setErrors((prev: any) => ({ ...prev, role: "" }));
                }}
                filterOptions={(x) => x} // Tắt lọc client
                loading={roleLoading}
                onInputChange={(_, newInputValue, reason) => {
                  if (reason === "input") setRoleSearch(newInputValue);
                }}
                disabled={disabledBecauseAdmin} // Giữ nguyên logic khóa quyền admin
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Vai trò"
                    fullWidth
                    required
                    error={!!errors.role}
                    helperText={errors.role}
                    placeholder="Tìm vai trò..."
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {roleLoading && (
                            <CircularProgress color="inherit" size={20} />
                          )}
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    }}
                  />
                )}
                isOptionEqualToValue={(option, value) =>
                  option._id === value._id
                }
              />
            </Grid>
          </Grid>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Giới tính"
                select
                value={form.gender}
                onChange={(e) =>
                  setForm((s: any) => ({ ...s, gender: e.target.value }))
                }
                fullWidth
                disabled={disabledBecauseAdmin}
              >
                <MenuItem value="">== Chọn giới tính ==</MenuItem>
                <MenuItem value="MALE">NAM</MenuItem>
                <MenuItem value="FEMALE">NỮ</MenuItem>
                <MenuItem value="OTHER">KHÁC</MenuItem>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Trạng thái"
                select
                value={form.status}
                onChange={(e) =>
                  setForm((s: any) => ({ ...s, status: e.target.value }))
                }
                fullWidth
                disabled={disabledBecauseAdmin}
                error={!!errors.status}
                helperText={errors.status}
              >
                <MenuItem value="ACTIVE">ACTIVE</MenuItem>
                <MenuItem value="SUSPENDED">SUSPENDED</MenuItem>
                <MenuItem value="DELETED">DELETED</MenuItem>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <LocalizationProvider
                dateAdapter={AdapterDayjs}
                adapterLocale="vi"
              >
                <DatePicker
                  label="Ngày sinh"
                  value={form.dateOfBirth ? dayjs(form.dateOfBirth) : undefined}
                  onChange={(newValue) => {
                    setForm((prev: FormState) => ({
                      ...prev,
                      dateOfBirth: newValue ?? undefined,
                    }));
                  }}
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
                  setForm((s: any) => ({
                    ...s,
                    isVerified: e.target.checked,
                  }))
                }
                disabled={disabledBecauseAdmin}
              />
            }
            label="Đã xác minh"
          />

          {error && (
            <Typography color="error" variant="body2">
              {error}
            </Typography>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} variant="outlined" disabled={loading}>
          Hủy
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={loading || disabledBecauseAdmin}
        >
          {loading ? (
            <CircularProgress size={20} color="inherit" />
          ) : editData ? (
            "Lưu"
          ) : (
            "Tạo"
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddUserModal;
