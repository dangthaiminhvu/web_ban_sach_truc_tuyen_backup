import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  MenuItem,
  FormControlLabel,
  Switch,
  CircularProgress,
  Snackbar,
  Alert,
  Grid,
} from "@mui/material";
import type { Banner } from "../../../../../types/Banner";
import { bannerService } from "../../../../../services/bannerService";
import { uploadFile } from "../../../../../services/uploadService"; // 🔧 bạn kiểm tra đúng đường dẫn file upload

interface Props {
  open: boolean;
  onClose: () => void;
  editData: Banner | null;
  onSuccess: () => void;
}

const positions = ["HOME_TOP", "HOME_MIDDLE", "SIDEBAR", "FOOTER"];

const BannerAddModal: React.FC<Props> = ({
  open,
  onClose,
  editData,
  onSuccess,
}) => {
  const [formData, setFormData] = useState<Partial<Banner>>({
    title: "",
    position: "HOME_TOP",
    isActive: true,
    imageUrl: "",
    linkUrl: "",
  });

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({ open: false, message: "", severity: "success" });

  // Khi mở modal hoặc editData thay đổi → reset form
  useEffect(() => {
    if (editData) setFormData({ ...editData });
    else
      setFormData({
        title: "",
        position: "HOME_TOP",
        isActive: true,
        imageUrl: "",
        linkUrl: "",
      });
  }, [editData, open]);

  const handleChange = (field: keyof Banner, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const res = await uploadFile(file); // 🔧 phải trả về { file: "https://..." }
      setFormData((prev) => ({ ...prev, imageUrl: res.file }));
      setSnackbar({
        open: true,
        message: "Tải ảnh thành công",
        severity: "success",
      });
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: "Upload ảnh thất bại",
        severity: "error",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.title) {
      setSnackbar({
        open: true,
        message: "Tiêu đề banner là bắt buộc",
        severity: "error",
      });
      return;
    }

    setLoading(true);
    try {
      const payload: Partial<Banner> = { ...formData };
      const res = editData
        ? await bannerService.update(editData._id!, payload)
        : await bannerService.create(payload);

      if (res.success) {
        setSnackbar({
          open: true,
          message: editData ? "Cập nhật thành công" : "Thêm thành công",
          severity: "success",
        });
        onSuccess();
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
        message: err.message || "Lỗi khi lưu banner",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
        <DialogTitle>
          {editData ? "Chỉnh sửa Banner" : "Thêm Banner mới"}
        </DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <TextField
              label="Tiêu đề"
              value={formData.title || ""}
              onChange={(e) => handleChange("title", e.target.value)}
              fullWidth
            />

            {/* Upload ảnh */}
            <Grid size={12}>
              <Button variant="outlined" component="label" disabled={uploading}>
                {uploading ? <CircularProgress size={20} /> : "Tải ảnh lên"}
                <input
                  hidden
                  accept="image/*"
                  type="file"
                  onChange={handleFileUpload}
                />
              </Button>

              {formData.imageUrl && (
                <Box
                  sx={{ position: "relative", display: "inline-block", mt: 1 }}
                >
                  <img
                    src={formData.imageUrl}
                    alt="banner"
                    style={{
                      height: 120,
                      borderRadius: 6,
                      objectFit: "cover",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                    }}
                  />
                  <Button
                    size="small"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, imageUrl: "" }))
                    }
                    sx={{
                      position: "absolute",
                      top: -10,
                      right: -10,
                      minWidth: 24,
                      height: 24,
                      borderRadius: "50%",
                      color: "white",
                      backgroundColor: "error.main",
                      "&:hover": { backgroundColor: "error.dark" },
                    }}
                  >
                    ✕
                  </Button>
                </Box>
              )}
            </Grid>

            <TextField
              label="Liên kết"
              value={formData.linkUrl || ""}
              onChange={(e) => handleChange("linkUrl", e.target.value)}
              fullWidth
            />
            <TextField
              select
              label="Vị trí"
              value={formData.position || "HOME_TOP"}
              onChange={(e) => handleChange("position", e.target.value)}
              fullWidth
            >
              {positions.map((pos) => (
                <MenuItem key={pos} value={pos}>
                  {pos}
                </MenuItem>
              ))}
            </TextField>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.isActive || false}
                  onChange={(e) => handleChange("isActive", e.target.checked)}
                />
              }
              label="Đang hiển thị"
            />
          </Box>

          <Box display="flex" justifyContent="flex-end" gap={2} mt={3}>
            <Button onClick={onClose} variant="outlined">
              Hủy
            </Button>
            <Button
              onClick={handleSubmit}
              variant="contained"
              color="primary"
              disabled={loading}
            >
              {loading ? "Đang lưu..." : "Lưu"}
            </Button>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default BannerAddModal;
