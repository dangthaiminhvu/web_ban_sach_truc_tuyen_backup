import React, { useState, useEffect } from "react";
import {
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  TextField,
  Grid,
  Dialog,
} from "@mui/material";
import type { Publisher } from "../../../../../types/Publisher";
import { publisherService } from "../../../../../services/publisherService";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";

interface PublisherAddModalProps {
  open: boolean;
  onClose: () => void;
  editData?: Publisher | null;
  onSuccess: () => void;
}

const PublisherAddModal: React.FC<PublisherAddModalProps> = ({
  open,
  onClose,
  editData = null,
  onSuccess,
}) => {
  const [formData, setFormData] = useState<Partial<Publisher>>({
    name: "",
    address: "",
    phone: "",
    email: "",
    taxCode: "",
  });
  const notification = useNotification();

  useEffect(() => {
    if (editData) setFormData(editData);
    else
      setFormData({ name: "", address: "", phone: "", email: "", taxCode: "" });
  }, [editData]);

  const validate = () => {
    const errs: any = {};

    if (!formData.name || formData.name.trim() === "") {
      errs.name = "Tên nhà xuất bản là bắt buộc";
    }

    if (formData.name && formData.name.length > 400)
      errs.name = "Tên nhà xuất bản không được dài quá 400 ký tự";

    if (formData.address && formData.address.length > 400)
      errs.address = "Địa chỉ không được dài quá 400 ký tự";

    if (formData.taxCode && formData.taxCode.length > 400)
      errs.taxCode = "Mã số thuế không được dài quá 400 ký tự";

    if (formData.email) {
      if (formData.email.length > 400) {
        errs.email = "Email không được dài quá 400 ký tự";
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        errs.email = "Email không hợp lệ";
      }
    }

    return errs;
  };

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});

  const handleChange = (field: keyof Publisher, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      if (editData?._id) {
        await publisherService.update(editData._id, formData);
        notification.showModal(
          "success",
          "Thành công!",
          "Cập nhật nhà xuất bản thành công."
        );
      } else {
        await publisherService.create(formData);
        notification.showModal(
          "success",
          "Thành công!",
          "Tạo nhà xuất bản thành công."
        );
      }

      onSuccess();
    } catch (err: any) {
      console.error("Lỗi lưu nhà xuất bản:", err);
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Lưu nhà xuất bản thất bại. Vui lòng thử lại."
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
        sx: { height: "80vh" },
      }}
    >
      <DialogTitle>
        {editData ? "Chỉnh sửa nhà xuất bản" : "Thêm nhà xuất bản"}
      </DialogTitle>

      <DialogContent dividers>
        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          <Grid size={12}>
            <TextField
              fullWidth
              label="Tên nhà xuất bản *"
              value={formData.name || ""}
              onChange={(e) => handleChange("name", e.target.value)}
              error={!!errors.name}
              helperText={errors.name}
            />
          </Grid>
          <Grid size={12}>
            <TextField
              fullWidth
              label="Địa chỉ"
              value={formData.address || ""}
              onChange={(e) => handleChange("address", e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label="Điện thoại"
              value={formData.phone || ""}
              onChange={(e) => handleChange("phone", e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label="Email"
              value={formData.email || ""}
              onChange={(e) => handleChange("email", e.target.value)}
              error={!!errors.email}
              helperText={errors.email}
            />
          </Grid>
          <Grid size={12}>
            <TextField
              fullWidth
              label="Mã số thuế"
              value={formData.taxCode || ""}
              onChange={(e) => handleChange("taxCode", e.target.value)}
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ pr: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={loading}>
          Hủy
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          color="success"
          disabled={loading}
        >
          {editData ? "Cập nhật" : "Thêm"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PublisherAddModal;
