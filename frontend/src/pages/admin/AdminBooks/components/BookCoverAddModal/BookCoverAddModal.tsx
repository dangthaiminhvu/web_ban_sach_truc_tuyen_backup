import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  CircularProgress,
  Grid,
  Box,
  Typography,
} from "@mui/material";
import type { BookCover } from "../../../../../types/BookCover";
import { bookCoverService } from "../../../../../services/bookCoverService";
import { uploadFile } from "../../../../../services/uploadService";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  editData?: BookCover | null;
}

const BookCoverModal: React.FC<Props> = ({
  open,
  onClose,
  onSuccess,
  editData,
}) => {
  const [formData, setFormData] = useState<Partial<BookCover>>({
    name: "",
    description: "",
    imageUrl: "",
  });

  const notification = useNotification();

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [errors, setErrors] = useState<any>({});

  const validate = () => {
    const newErrors: any = {};

    if (!formData.name || formData.name.trim() === "") {
      newErrors.name = "Tên loại bìa là bắt buộc";
    }

    if (
      formData.name &&
      formData.name.length < 3 &&
      formData.name.length > 400
    ) {
      newErrors.description =
        "Tên loại bìa phải có ít nhất 3 ký tự và không vượt quá 400 ký tự";
    }

    if (
      formData.description &&
      formData.description.length < 3 &&
      formData.description.length > 400
    ) {
      newErrors.description =
        "Mô tả phải có ít nhất 3 ký tự và không vượt quá 400 ký tự";
    }

    if (formData.imageUrl && formData.imageUrl.length < 5) {
      newErrors.imageUrl = "URL ảnh không hợp lệ";
    }

    return newErrors;
  };

  useEffect(() => {
    if (editData) setFormData({ ...editData });
    else
      setFormData({
        name: "",
        description: "",
        imageUrl: "",
      });
  }, [editData, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const uploaded = await uploadFile(file);
      setFormData((prev) => ({
        ...prev,
        imageUrl: uploaded.file || uploaded.url,
      }));
    } catch (err: any) {
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Upload ảnh thất bại."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      const payload: Partial<BookCover> = { ...formData };
      let res;

      if (editData) res = await bookCoverService.update(editData._id!, payload);
      else res = await bookCoverService.create(payload);

      if (res.success) {
        notification.showModal(
          "success",
          "Thành công!",
          editData ? "Cập nhật loại bìa thành công" : "Thêm loại bìa thành công"
        );

        onSuccess?.();
        onClose();
      } else {
        notification.showModal(
          "error",
          "Lỗi!",
          res.message || "Có lỗi xảy ra khi lưu loại bìa"
        );
      }
    } catch (err: any) {
      notification.showModal(
        "error",
        "Lỗi!",
        err.message || "Có lỗi xảy ra khi lưu loại bìa"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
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
          {editData ? "Chỉnh sửa loại bìa" : "Thêm loại bìa"}
        </DialogTitle>

        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={12}>
              <TextField
                label="Tên loại bìa"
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
                label="Mô tả"
                name="description"
                fullWidth
                multiline
                rows={15}
                value={formData.description}
                onChange={handleChange}
                error={!!errors.description}
                helperText={errors.description}
              />
            </Grid>

            <Grid size={12}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Ảnh minh họa
              </Typography>
              <Button variant="outlined" component="label" disabled={uploading}>
                {uploading ? <CircularProgress size={20} /> : "Tải ảnh lên"}
                <input
                  hidden
                  accept="image/*"
                  type="file"
                  onChange={handleFileUpload}
                />
              </Button>
              {errors.imageUrl && (
                <Typography
                  variant="caption"
                  color="error"
                  sx={{ display: "block", mt: 0.5 }}
                >
                  {errors.imageUrl}
                </Typography>
              )}
              {formData.imageUrl && (
                <Box sx={{ mt: 1, display: "flex", justifyContent: "center" }}>
                  <img
                    src={formData.imageUrl}
                    alt="preview"
                    style={{
                      maxHeight: 180,
                      borderRadius: 6,
                      objectFit: "cover",
                    }}
                  />
                </Box>
              )}
            </Grid>

            {formData.imageUrl && formData.imageUrl.trim() !== "" && (
              <Grid size={12}>
                <Box sx={{ display: "flex", justifyContent: "center", mt: 1 }}>
                  <Box
                    component="img"
                    src={formData.imageUrl}
                    alt="preview"
                    sx={{
                      maxHeight: 180,
                      borderRadius: 2,
                      boxShadow: 2,
                      objectFit: "cover",
                    }}
                  />
                </Box>
              </Grid>
            )}
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose}>Hủy</Button>

          <Button
            variant="contained"
            color="success"
            onClick={handleSubmit}
            disabled={loading || uploading}
          >
            {loading || uploading ? (
              <CircularProgress size={24} />
            ) : editData ? (
              "Lưu thay đổi"
            ) : (
              "Thêm mới"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default BookCoverModal;
