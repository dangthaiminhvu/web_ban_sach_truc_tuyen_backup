import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  TextField,
  CircularProgress,
  Snackbar,
  Alert,
  MenuItem,
} from "@mui/material";
import type { Author } from "../../../../../types/Author";
import { authorService } from "../../../../../services/authorService";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  editData?: Author | null;
}

const AuthorAddModal: React.FC<Props> = ({
  open,
  onClose,
  onSuccess,
  editData,
}) => {
  const [formData, setFormData] = useState<Partial<Author>>({
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    email: "",
    address: "",
    gender: "OTHER",
  });
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({ open: false, message: "", severity: "success" });
  const [errors, setErrors] = useState<Partial<Record<keyof Author, string>>>(
    {}
  );
  const notification = useNotification();

  const validate = () => {
    const errs: Partial<Record<keyof Author, string>> = {};

    if (
      !formData.firstName ||
      formData.firstName.trim().length < 2 ||
      formData.firstName.trim().length > 300
    ) {
      errs.firstName =
        "Họ phải có ít nhất 2 ký tự và không được vượt quá 300 ký tự";
    }

    if (
      !formData.lastName ||
      formData.lastName.trim().length < 2 ||
      formData.lastName.trim().length > 300
    ) {
      errs.lastName =
        "Tên phải có ít nhất 2 ký tự và không được vượt quá 300 ký tự";
    }

    if (formData.email && formData.email.length > 300) {
      errs.email = "Email không được vượt quá 300 ký tự";
    }

    if (formData.email && !/^\S+@\S+\.\S+$/.test(formData.email)) {
      errs.email = "Email không hợp lệ";
    }

    if (formData.dateOfBirth && dayjs(formData.dateOfBirth).isAfter(dayjs())) {
      errs.dateOfBirth = "Ngày sinh không được ở tương lai";
    }

    return errs;
  };

  // Khi modal mở hoặc editData thay đổi, cập nhật formData
  useEffect(() => {
    if (editData) {
      setFormData({
        ...editData,
        dateOfBirth: editData.dateOfBirth
          ? new Date(editData.dateOfBirth).toISOString().split("T")[0]
          : "",
        gender: editData.gender || "OTHER",
      });
    } else {
      setFormData({
        firstName: "",
        lastName: "",
        dateOfBirth: "",
        email: "",
        address: "",
        gender: "OTHER",
      });
    }
  }, [editData, open]);

  const handleChange = (field: keyof Author, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSnackbar({
        open: true,
        message: "Vui lòng sửa các lỗi trong form",
        severity: "error",
      });
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      const payload: Partial<Author> = {
        ...formData,
        dateOfBirth: formData.dateOfBirth || undefined,
      };

      let res;
      if (editData) res = await authorService.update(editData._id!, payload);
      else res = await authorService.create(payload);

      if (res.success) {
        notification.showModal(
          "success",
          "Thành công!",
          editData ? "Cập nhật tác giả thành công" : "Thêm tác giả thành công"
        );
        onSuccess?.();
        onClose();
      } else {
        notification.showModal("error", "Lỗi!", res.message || "Có lỗi xảy ra");
      }
    } catch (err: any) {
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Lỗi khi lưu tác giả"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={onClose}>
        <DialogTitle>
          {editData ? "Chỉnh sửa tác giả" : "Thêm tác giả"}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            {/* Họ */}
            <Grid size={6}>
              <TextField
                label="Họ"
                fullWidth
                required
                value={formData.firstName}
                onChange={(e) => handleChange("firstName", e.target.value)}
                error={!!errors.firstName}
                helperText={errors.firstName}
              />
            </Grid>

            {/* Tên */}
            <Grid size={6}>
              <TextField
                label="Tên"
                fullWidth
                required
                value={formData.lastName}
                onChange={(e) => handleChange("lastName", e.target.value)}
                error={!!errors.lastName}
                helperText={errors.lastName}
              />
            </Grid>

            {/* Ngày sinh + Giới tính */}
            <Grid size={6}>
              <LocalizationProvider
                dateAdapter={AdapterDayjs}
                adapterLocale="vi"
              >
                <DatePicker
                  label="Ngày sinh"
                  value={
                    formData.dateOfBirth ? dayjs(formData.dateOfBirth) : null
                  }
                  onChange={(newValue) => {
                    handleChange(
                      "dateOfBirth",
                      newValue ? dayjs(newValue).format("YYYY-MM-DD") : ""
                    );
                  }}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: !!errors.dateOfBirth,
                      helperText: errors.dateOfBirth,
                    },
                  }}
                />
              </LocalizationProvider>
            </Grid>

            <Grid size={6}>
              <TextField
                select
                label="Giới tính"
                fullWidth
                value={formData.gender}
                onChange={(e) => handleChange("gender", e.target.value)}
              >
                <MenuItem value="">== Chọn giới tính ==</MenuItem>
                {["MALE", "FEMALE", "OTHER"].map((g) => (
                  <MenuItem key={g} value={g}>
                    {g === "MALE" ? "NAM" : g === "FEMALE" ? "NỮ" : "KHÁC"}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Email */}
            <Grid size={12}>
              <TextField
                label="Email"
                fullWidth
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                error={!!errors.email}
                helperText={errors.email}
              />
            </Grid>

            {/* Địa chỉ */}
            <Grid size={12}>
              <TextField
                label="Địa chỉ"
                fullWidth
                value={formData.address}
                onChange={(e) => handleChange("address", e.target.value)}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Hủy</Button>
          <Button
            variant="contained"
            color="success"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <CircularProgress size={24} />
            ) : editData ? (
              "Lưu thay đổi"
            ) : (
              "Thêm mới"
            )}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} sx={{ width: "100%" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default AuthorAddModal;
