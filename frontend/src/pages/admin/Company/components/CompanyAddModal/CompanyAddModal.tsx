import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  TextField,
  MenuItem,
} from "@mui/material";
import type { Company } from "../../../../../types/Company";
import { companyService } from "../../../../../services/companyService";

interface CompanyAddModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  editData?: Company | null;
}

const CompanyAddModal: React.FC<CompanyAddModalProps> = ({
  open,
  onClose,
  onSuccess,
  editData,
}) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<Company>>({
    name: "",
    taxCode: "",
    description: "",
    storeAddress: "",
    mainPhone: "",
    mainEmail: "",
    status: "ACTIVE",
  });

  // ✅ Khi mở dialog thì load dữ liệu
  useEffect(() => {
    if (open) {
      setFormData({
        name: "",
        taxCode: "",
        description: "",
        storeAddress: "",
        mainPhone: "",
        mainEmail: "",
        status: "ACTIVE",
        ...editData,
      });
    }
  }, [open, editData]);

  // ✅ Cập nhật input form
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ✅ Gửi form lên server
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editData) {
        await companyService.update(editData._id!, formData);
      } else {
        await companyService.create(formData);
      }
      onSuccess?.();
    } catch (err) {
      console.error("❌ Lỗi khi lưu công ty:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {editData ? "Chỉnh sửa công ty" : "Thêm công ty mới"}
      </DialogTitle>

      <DialogContent dividers>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            {/* 🏷️ Tên công ty */}
            <Grid size={12}>
              <TextField
                label="Tên công ty"
                name="name"
                fullWidth
                required
                value={formData.name}
                onChange={handleChange}
              />
            </Grid>

            {/* 💳 Mã số thuế */}
            <Grid size={6}>
              <TextField
                label="Mã số thuế"
                name="taxCode"
                fullWidth
                value={formData.taxCode}
                onChange={handleChange}
              />
            </Grid>

            {/* 📍 Địa chỉ */}
            <Grid size={6}>
              <TextField
                label="Địa chỉ cửa hàng"
                name="storeAddress"
                fullWidth
                value={formData.storeAddress}
                onChange={handleChange}
              />
            </Grid>

            {/* ☎️ Điện thoại */}
            <Grid size={6}>
              <TextField
                label="Số điện thoại"
                name="mainPhone"
                fullWidth
                value={formData.mainPhone}
                onChange={handleChange}
              />
            </Grid>

            {/* 📧 Email */}
            <Grid size={6}>
              <TextField
                label="Email"
                name="mainEmail"
                type="email"
                fullWidth
                value={formData.mainEmail}
                onChange={handleChange}
              />
            </Grid>

            {/* 🔘 Trạng thái */}
            <Grid size={6}>
              <TextField
                select
                label="Trạng thái"
                name="status"
                fullWidth
                value={formData.status}
                onChange={handleChange}
              >
                <MenuItem value="ACTIVE">Hoạt động</MenuItem>
                <MenuItem value="INACTIVE">Ngừng hoạt động</MenuItem>
              </TextField>
            </Grid>

            {/* 📝 Mô tả */}
            <Grid size={12}>
              <TextField
                label="Mô tả"
                name="description"
                fullWidth
                multiline
                rows={3}
                value={formData.description}
                onChange={handleChange}
              />
            </Grid>
          </Grid>
        </form>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Hủy</Button>
        <Button
          variant="contained"
          color="success"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Đang lưu..." : editData ? "Lưu thay đổi" : "Thêm công ty"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CompanyAddModal;
