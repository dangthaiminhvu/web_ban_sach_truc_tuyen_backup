import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Button,
  Box,
  FormControlLabel,
  Checkbox,
  CircularProgress,
} from "@mui/material";
import type { Address } from "../../../types/Address";
import { addressService } from "../../../services/addressService";
import { useNotification } from "../../../components/common/NotificationModal/NotificationProvider";

interface Props {
  open: boolean;
  onClose: () => void;
  editData: Address | null;
  onSuccess: () => void;
  targetAccountId?: string; // [MỚI] Để Admin tạo hộ user khác
}

const AddressModal: React.FC<Props> = ({
  open,
  onClose,
  editData,
  onSuccess,
  targetAccountId, // [MỚI] Nhận prop này
}) => {
  const notification = useNotification();
  const [formData, setFormData] = useState({
    recipientName: "",
    address: "",
    phone: "",
    isDefault: false,
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (editData) {
      setFormData({
        recipientName: editData.recipientName || "",
        address: editData.address || "",
        phone: editData.phone || "",
        isDefault: editData.isDefault || false,
      });
    } else {
      setFormData({
        recipientName: "",
        address: "",
        phone: "",
        isDefault: false,
      });
    }
    setErrors({});
  }, [editData, open]);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.recipientName.trim()) {
      newErrors.recipientName = "Vui lòng nhập tên người nhận";
    }

    if (!formData.address.trim()) {
      newErrors.address = "Vui lòng nhập địa chỉ";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Vui lòng nhập số điện thoại";
    } else if (!/^[0-9]{10}$/.test(formData.phone.replace(/\s/g, ""))) {
      newErrors.phone = "Số điện thoại không hợp lệ";
    }

    return newErrors;
  };

  const handleSubmit = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    // Chuẩn bị payload: Nếu có targetAccountId thì thêm vào
    const payload = {
      ...formData,
      accountId: targetAccountId, // Backend sẽ dùng cái này để gán chủ sở hữu
    };

    const result = editData
      ? await addressService.update(editData._id, formData) // Update không cần gửi accountId
      : await addressService.create(payload); // Create cần accountId (nếu tạo hộ)

    if (result.success) {
      notification.showModal(
        "success",
        "Thành công!",
        editData ? "Cập nhật địa chỉ thành công" : "Thêm địa chỉ thành công"
      );
      onSuccess();
      onClose();
    } else {
      notification.showModal(
        "error",
        "Lỗi!",
        result.message || "Có lỗi xảy ra"
      );
    }

    setLoading(false);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {editData ? "Chỉnh sửa địa chỉ" : "Thêm địa chỉ mới"}
      </DialogTitle>
      <DialogContent>
        <Box display="flex" flexDirection="column" gap={2} mt={1}>
          <TextField
            label="Tên người nhận *"
            value={formData.recipientName}
            onChange={(e) =>
              setFormData({ ...formData, recipientName: e.target.value })
            }
            fullWidth
            error={!!errors.recipientName}
            helperText={errors.recipientName}
          />

          <TextField
            label="Địa chỉ *"
            value={formData.address}
            onChange={(e) =>
              setFormData({ ...formData, address: e.target.value })
            }
            fullWidth
            multiline
            error={!!errors.address}
            helperText={errors.address}
          />

          <TextField
            label="Số điện thoại *"
            value={formData.phone}
            onChange={(e) =>
              setFormData({ ...formData, phone: e.target.value })
            }
            fullWidth
            error={!!errors.phone}
            helperText={errors.phone}
          />

          <FormControlLabel
            control={
              <Checkbox
                checked={formData.isDefault}
                onChange={(e) =>
                  setFormData({ ...formData, isDefault: e.target.checked })
                }
              />
            }
            label="Đặt làm địa chỉ mặc định"
          />

          <Box display="flex" justifyContent="flex-end" gap={2}>
            <Button onClick={onClose} variant="outlined" disabled={loading}>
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
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default AddressModal;
