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

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editData) setFormData(editData);
    else
      setFormData({ name: "", address: "", phone: "", email: "", taxCode: "" });
  }, [editData]);

  const handleChange = (field: keyof Publisher, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      alert("Tên nhà xuất bản là bắt buộc!");
      return;
    }
    setLoading(true);
    try {
      if (editData?._id) {
        await publisherService.update(editData._id, formData);
      } else {
        await publisherService.create(formData);
      }
      onSuccess();
    } catch (err) {
      console.error(err);
      alert("Lỗi khi lưu nhà xuất bản");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {editData ? "Chỉnh sửa nhà xuất bản" : "Thêm nhà xuất bản"}
      </DialogTitle>

      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          <Grid size={12}>
            <TextField
              fullWidth
              label="Tên nhà xuất bản"
              value={formData.name || ""}
              onChange={(e) => handleChange("name", e.target.value)}
              required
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
