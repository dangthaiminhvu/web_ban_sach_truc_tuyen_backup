import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import type {
  ShippingMethod,
  ShippingMethodPayload,
} from "../../../../../types/ShippingMethod";
import { useEffect, useState } from "react";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";
import { shippingMethodService } from "../../../../../services/shippingMethodService";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  editData?: ShippingMethod | null;
}

const ShippingMethodAddModal: React.FC<Props> = ({
  open,
  onClose,
  onSuccess,
  editData,
}) => {
  const [formData, setFormData] = useState<Partial<ShippingMethodPayload>>({
    name: "",
    price: 0,
    estimatedDeliveryTime: "",
    description: "",
    isActive: true,
  });

  const notification = useNotification();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});

  const validate = () => {
    const newErrors: any = {};

    if (!formData.name || formData.name.trim() === "") {
      newErrors.name = "Tên phương thức là bắt buộc";
    }

    if (formData.price === undefined || formData.price < 0) {
      newErrors.price = "Giá cước không được âm";
    }

    if (
      formData.estimatedDeliveryTime &&
      formData.estimatedDeliveryTime.length > 100
    ) {
      newErrors.estimatedDeliveryTime = "Thời gian giao hàng quá dài";
    }

    if (formData.description && formData.description.length > 500) {
      newErrors.description = "Mô tả không được vượt quá 500 ký tự";
    }

    return newErrors;
  };

  useEffect(() => {
    if (editData) {
      setFormData({
        name: editData.name,
        price: editData.price,
        estimatedDeliveryTime: editData.estimatedDeliveryTime || "",
        description: editData.description || "",
        isActive: editData.isActive,
      });
    } else {
      setFormData({
        name: "",
        price: 0,
        estimatedDeliveryTime: "",
        description: "",
        isActive: true,
      });
    }
  }, [editData, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      // Ép kiểu chuẩn trước khi gửi
      const payload: any = {
        ...formData,
        price: Number(formData.price), // Đảm bảo là số
      };

      let res;
      if (editData) {
        res = await shippingMethodService.update(editData._id, payload);
      } else {
        res = await shippingMethodService.create(payload);
      }

      if (res.success) {
        notification.showModal(
          "success",
          "Thành công!",
          editData
            ? "Cập nhật phương thức thành công"
            : "Thêm phương thức mới thành công"
        );
        onSuccess?.();
        onClose();
      } else {
        notification.showModal(
          "error",
          "Lỗi!",
          res.message || "Có lỗi xảy ra khi lưu"
        );
      }
    } catch (err: any) {
      notification.showModal(
        "error",
        "Lỗi!",
        err.message || "Có lỗi xảy ra khi lưu"
      );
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
        sx: { height: "auto", maxHeight: "90vh" }, // Chỉnh height auto cho đẹp vì ít trường hơn sách
      }}
    >
      <DialogTitle>
        {editData
          ? "Chỉnh sửa phương thức vận chuyển"
          : "Thêm phương thức vận chuyển"}
      </DialogTitle>

      <DialogContent dividers>
        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          {/* Tên */}
          <Grid size={12}>
            <TextField
              label="Tên phương thức"
              name="name"
              fullWidth
              required
              value={formData.name}
              onChange={handleChange}
              error={!!errors.name}
              helperText={errors.name}
              placeholder="Ví dụ: Giao hàng nhanh, Hỏa tốc..."
            />
          </Grid>

          {/* Giá cước & Thời gian */}
          <Grid size={6}>
            <TextField
              label="Giá cước (VNĐ)"
              name="price"
              type="number"
              fullWidth
              required
              value={formData.price}
              onChange={handleChange}
              error={!!errors.price}
              helperText={errors.price}
              InputProps={{ inputProps: { min: 0 } }}
            />
          </Grid>
          <Grid size={6}>
            <TextField
              label="Thời gian giao dự kiến"
              name="estimatedDeliveryTime"
              fullWidth
              value={formData.estimatedDeliveryTime}
              onChange={handleChange}
              error={!!errors.estimatedDeliveryTime}
              helperText={errors.estimatedDeliveryTime}
              placeholder="VD: 2-3 ngày"
            />
          </Grid>

          {/* Mô tả */}
          <Grid size={12}>
            <TextField
              label="Mô tả"
              name="description"
              fullWidth
              multiline
              rows={4}
              value={formData.description}
              onChange={handleChange}
              error={!!errors.description}
              helperText={errors.description}
            />
          </Grid>

          {/* Trạng thái (Switch) */}
          <Grid size={12}>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.isActive}
                  onChange={handleChange}
                  name="isActive"
                  color="success"
                />
              }
              label={
                <Typography>
                  Trạng thái hoạt động:{" "}
                  <Box
                    component="span"
                    fontWeight="bold"
                    color={
                      formData.isActive ? "success.main" : "text.secondary"
                    }
                  >
                    {formData.isActive ? "Đang bật" : "Đang tắt"}
                  </Box>
                </Typography>
              }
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
  );
};

export default ShippingMethodAddModal;
