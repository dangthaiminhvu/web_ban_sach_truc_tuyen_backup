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

    // Tiêu đề
    if (!formData.title?.trim()) {
      newErrors.title = "Vui lòng nhập tiêu đề banner";
    } else if (formData.title.trim().length < 3) {
      newErrors.title = "Tiêu đề phải có ít nhất 3 ký tự";
    }

    // Vị trí
    if (!formData.position || !positions.includes(formData.position)) {
      newErrors.position = "Vui lòng chọn vị trí hiển thị hợp lệ";
    }

    // Ngày bắt đầu & kết thúc
    const start = formData.startDate ? dayjs(formData.startDate) : null;
    const end = formData.endDate ? dayjs(formData.endDate) : null;

    if (!start || !start.isValid()) {
      newErrors.startDate = "Vui lòng chọn ngày bắt đầu hợp lệ";
    }

    if (!end || !end.isValid()) {
      newErrors.endDate = "Vui lòng chọn ngày kết thúc hợp lệ";
    }

    if (start && end && end.isBefore(start, "day")) {
      newErrors.endDate = "Ngày kết thúc không được trước ngày bắt đầu";
    }

    // Ảnh
    if (!formData.imageUrl) {
      newErrors.imageUrl = "Vui lòng tải lên ảnh banner";
    }

    // LinkUrl (nếu nhập phải hợp lệ)
    if (formData.linkUrl && !/^https?:\/\/.+\..+/.test(formData.linkUrl)) {
      newErrors.linkUrl =
        "Liên kết không hợp lệ, phải là URL bắt đầu bằng http:// hoặc https://";
    }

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
      const res = await uploadFile(file);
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
              error={!!errors.position}
              helperText={errors.position}
            >
              <MenuItem value="">== Chọn vị trí hiển thị banner ==</MenuItem>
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
                onChange={(newValue) =>
                  handleChange("startDate", newValue ?? null)
                }
                format="DD/MM/YYYY"
                slotProps={{
                  textField: {
                    fullWidth: true,
                    error: !!errors.startDate,
                    helperText: errors.startDate,
                  },
                }}
              />
            </LocalizationProvider>

            <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="vi">
              <DatePicker
                label="Ngày kết thúc"
                value={formData.endDate ? dayjs(formData.endDate) : null}
                onChange={(newValue) =>
                  handleChange("endDate", newValue ?? null)
                }
                format="DD/MM/YYYY"
                slotProps={{
                  textField: {
                    fullWidth: true,
                    error: !!errors.endDate,
                    helperText: errors.endDate,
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

            {/* Hiển thị lỗi nếu chưa có ảnh */}
            {errors.imageUrl && (
              <Box sx={{ color: "error.main", mt: 1, fontSize: 13 }}>
                {errors.imageUrl}
              </Box>
            )}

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

                {/* Floating X button */}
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
              {loading ? <CircularProgress size={24} /> : "Lưu"}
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
