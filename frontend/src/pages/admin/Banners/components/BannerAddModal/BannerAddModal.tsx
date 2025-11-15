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
  Stack,
} from "@mui/material";
import type { Banner } from "../../../../../types/Banner";
import { bannerService } from "../../../../../services/bannerService";
import { uploadFile } from "../../../../../services/uploadService";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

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

  // Khi mở modal hoặc editData thay đổi thì reset form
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

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({ open: false, message: "", severity: "success" });
  const [errors, setErrors] = useState<any>({});

  const validate = () => {
    const newErrors: any = {};

    if (!formData.title) newErrors.title = "Vui lòng nhập tiêu đề banner";
    if (!formData.position) newErrors.position = "Vui lòng chọn vị trí";
    if (formData.isActive === undefined || formData.isActive === null)
      newErrors.isActive = "Vui lòng chọn trạng thái";

    return newErrors;
  };

  const handleChange = (field: keyof Banner, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const res = await uploadFile(file); // trả về { file: "https://..." }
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
    const v = validate();
    if (Object.keys(v).length > 0) {
      setErrors(v);
      return;
    }
    setErrors({});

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
      // ⭐ Chuyển các trường ngày sang ISO string nếu có
      const normalizeDate = (d: any) =>
        d ? dayjs(d).utc().toISOString() : undefined;

      const payload: Partial<Banner> = {
        ...formData,
        startDate: normalizeDate(formData.startDate),
        endDate: normalizeDate(formData.endDate),
      };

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
              label="Tiêu đề *"
              value={formData.title || ""}
              onChange={(e) => handleChange("title", e.target.value)}
              fullWidth
              error={!!errors.title}
              helperText={errors.title}
            />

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
              error={!!errors.title}
              helperText={errors.title}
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

          <Stack direction={"row"} spacing={2}>
            <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="vi">
              <DatePicker
                label="Ngày bắt đầu"
                value={formData.startDate ? dayjs(formData.startDate) : null}
                onChange={(newValue) => {
                  handleChange("startDate", newValue ?? null);
                }}
                format="DD/MM/YYYY"
                slotProps={{
                  textField: {
                    fullWidth: true,
                  },
                }}
              />
            </LocalizationProvider>
            <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="vi">
              <DatePicker
                label="Ngày kết thúc"
                value={formData.endDate ? dayjs(formData.endDate) : null}
                onChange={(newValue) => {
                  handleChange("endDate", newValue ?? null);
                }}
                format="DD/MM/YYYY"
                slotProps={{
                  textField: {
                    fullWidth: true,
                  },
                }}
              />
            </LocalizationProvider>
          </Stack>

          {/* Upload ảnh */}
          <Grid size={12}>
            <Button
              variant="outlined"
              component="label"
              disabled={uploading}
              fullWidth
              sx={{ mt: 2 }}
            >
              {uploading ? <CircularProgress size={20} /> : "Chọn ảnh"}
              <input
                hidden
                accept="image/*"
                type="file"
                onChange={handleFileUpload}
              />
            </Button>

            {formData.imageUrl && (
              <Box sx={{ mt: 2, position: "relative", width: "100%" }}>
                <img
                  src={formData.imageUrl}
                  alt="banner preview"
                  style={{
                    width: "100%",
                    maxHeight: 180,
                    objectFit: "cover",
                    borderRadius: 8,
                    boxShadow: "0 2px 10px rgba(0,0,0,0.15)",
                  }}
                />

                {/* Floating X button*/}
                <Button
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, imageUrl: "" }))
                  }
                  sx={{
                    position: "absolute",
                    top: 8,
                    right: 8,
                    minWidth: 28,
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    padding: 0,
                    fontSize: 14,
                    backgroundColor: "rgba(0,0,0,0.6)",
                    color: "white",
                    "&:hover": {
                      backgroundColor: "rgba(0,0,0,0.8)",
                    },
                  }}
                >
                  ✕
                </Button>
              </Box>
            )}
          </Grid>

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
