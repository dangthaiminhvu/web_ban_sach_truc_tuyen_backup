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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.firstName || !formData.lastName) {
      setSnackbar({
        open: true,
        message: "Họ và tên tác giả là bắt buộc",
        severity: "error",
      });
      return;
    }

    setLoading(true);
    try {
      const payload: Partial<Author> = {
        ...formData,
        dateOfBirth: formData.dateOfBirth || undefined, // fix type
      };

      let res;
      if (editData) res = await authorService.update(editData._id!, payload);
      else res = await authorService.create(payload);

      if (res.success) {
        setSnackbar({
          open: true,
          message: editData
            ? "Cập nhật tác giả thành công"
            : "Thêm tác giả thành công",
          severity: "success",
        });
        onSuccess?.();
        onClose();
      } else {
        setSnackbar({
          open: true,
          message: res.message || "Có lỗi xảy ra",
          severity: "error",
        });
      }
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err.message || "Lỗi khi lưu tác giả",
        severity: "error",
      });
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
            <Grid size={6}>
              <TextField
                label="Họ"
                name="firstName"
                fullWidth
                value={formData.firstName}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={6}>
              <TextField
                label="Tên"
                name="lastName"
                fullWidth
                value={formData.lastName}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={12}>
              <TextField
                label="Ngày sinh"
                name="dateOfBirth"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={formData.dateOfBirth}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={12}>
              <TextField
                label="Email"
                name="email"
                fullWidth
                value={formData.email}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={12}>
              <TextField
                label="Địa chỉ"
                name="address"
                fullWidth
                value={formData.address}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={12}>
              <TextField
                select
                label="Giới tính"
                name="gender"
                fullWidth
                value={formData.gender}
                onChange={handleChange}
              >
                {["MALE", "FEMALE", "OTHER"].map((g) => (
                  <MenuItem key={g} value={g}>
                    {g === "MALE" ? "Nam" : g === "FEMALE" ? "Nữ" : "Khác"}
                  </MenuItem>
                ))}
              </TextField>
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
