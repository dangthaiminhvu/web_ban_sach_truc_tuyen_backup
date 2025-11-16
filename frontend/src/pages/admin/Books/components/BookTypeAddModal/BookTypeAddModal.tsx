import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  CircularProgress,
  Snackbar,
  Alert,
  Grid,
} from "@mui/material";
import type { BookType } from "../../../../../types/BookType";
import { bookTypeService } from "../../../../../services/bookTypeService";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  editData?: BookType | null;
}

const BookTypeAddModal: React.FC<Props> = ({
  open,
  onClose,
  onSuccess,
  editData,
}) => {
  const [formData, setFormData] = useState<Partial<BookType>>({ name: "" });
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({ open: false, message: "", severity: "success" });
  const [errors, setErrors] = useState<any>({});

  const validate = () => {
    const newErrors: any = {};

    if (!formData.name || formData.name.trim() === "") {
      newErrors.name = "Tên thể loại là bắt buộc";
    }

    // parent: optional, nhưng nếu nhập phải ≥ 2 ký tự
    if (formData.parent && formData.parent.trim().length < 2) {
      newErrors.parent = "Tên thể loại cha phải có ít nhất 2 ký tự";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    if (editData) setFormData({ ...editData });
    else setFormData({ name: "" });
  }, [editData, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const payload: Partial<BookType> = { ...formData };
      let res;
      if (editData) res = await bookTypeService.update(editData._id!, payload);
      else res = await bookTypeService.create(payload);

      if (res.success) {
        setSnackbar({
          open: true,
          message: editData ? "Cập nhật thành công" : "Thêm thành công",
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
        message: err.message || "Lỗi khi lưu thể loại",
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
          {editData ? "Chỉnh sửa thể loại" : "Thêm thể loại"}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={12}>
              <TextField
                label="Tên thể loại"
                name="name"
                fullWidth
                required
                value={formData.name}
                onChange={handleChange}
                error={!!errors.name}
                helperText={errors.name}
              />
            </Grid>

            <Grid size={12}>
              <TextField
                label="Tên thể loại cha"
                name="parent"
                fullWidth
                value={formData.parent}
                onChange={handleChange}
                error={!!errors.parent}
                helperText={errors.parent}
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

export default BookTypeAddModal;
