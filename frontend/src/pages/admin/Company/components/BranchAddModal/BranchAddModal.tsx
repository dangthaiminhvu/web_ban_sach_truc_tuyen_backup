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
import type { Branch } from "../../../../../types/Branch";
import type { Company } from "../../../../../types/Company";
import { branchService } from "../../../../../services/branchService";
import { companyService } from "../../../../../services/companyService";

interface BranchAddModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  editData?: Branch | null;
}

const BranchAddModal: React.FC<BranchAddModalProps> = ({
  open,
  onClose,
  onSuccess,
  editData,
}) => {
  const [loading, setLoading] = useState(false);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [formData, setFormData] = useState<Partial<Branch>>({
    companyId: "",
    name: "",
    address: "",
    phone: "",
    email: "",
    status: "ACTIVE",
  });

  // ✅ Load danh sách công ty khi mở modal
  useEffect(() => {
    if (open) {
      companyService
        .getAll?.()
        .then((res) => {
          if (res.success) setCompanies(res.data);
          else setCompanies([]);
        })
        .catch((err) => {
          console.error("Lỗi khi tải danh sách công ty:", err);
          setCompanies([]);
        });

      setFormData({
        name: "",
        address: "",
        phone: "",
        email: "",
        status: "ACTIVE",
        ...editData,
        companyId:
          typeof editData?.companyId === "object"
            ? editData?.companyId?._id
            : editData?.companyId || "",
      });
    }
  }, [open, editData]);

  // ✅ Thay đổi input
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ✅ Gửi form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editData) {
        await branchService.update(editData._id!, formData);
      } else {
        await branchService.create(formData);
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error("❌ Lỗi khi lưu chi nhánh:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {editData ? "Chỉnh sửa chi nhánh" : "Thêm chi nhánh mới"}
      </DialogTitle>

      <DialogContent dividers>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            {/* 🏢 Công ty */}
            <Grid size={12}>
              <TextField
                select
                label="Công ty"
                name="companyId"
                fullWidth
                required
                value={formData.companyId}
                onChange={handleChange}
              >
                {companies.map((c) => (
                  <MenuItem key={c._id} value={c._id}>
                    {c.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* 🏷️ Tên chi nhánh */}
            <Grid size={12}>
              <TextField
                label="Tên chi nhánh"
                name="name"
                fullWidth
                required
                value={formData.name}
                onChange={handleChange}
              />
            </Grid>

            {/* 📍 Địa chỉ */}
            <Grid size={12}>
              <TextField
                label="Địa chỉ"
                name="address"
                fullWidth
                value={formData.address}
                onChange={handleChange}
              />
            </Grid>

            {/* ☎️ Điện thoại */}
            <Grid size={6}>
              <TextField
                label="Điện thoại"
                name="phone"
                fullWidth
                value={formData.phone}
                onChange={handleChange}
              />
            </Grid>

            {/* 📧 Email */}
            <Grid size={6}>
              <TextField
                label="Email"
                name="email"
                type="email"
                fullWidth
                value={formData.email}
                onChange={handleChange}
              />
            </Grid>

            {/* ⚙️ Trạng thái */}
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
                <MenuItem value="CLOSED">Đã đóng</MenuItem>
              </TextField>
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
          {loading
            ? "Đang lưu..."
            : editData
            ? "Lưu thay đổi"
            : "Thêm chi nhánh"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default BranchAddModal;
