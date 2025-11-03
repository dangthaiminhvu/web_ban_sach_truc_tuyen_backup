// 📁 src/pages/admin/Distributor/components/DistributorAddModal/DistributorAddModal.tsx
import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Grid,
} from "@mui/material";
import type { Distributor } from "../../../../../types/Distributor";
import { distributorService } from "../../../../../services/distributorService";
import { companyService } from "../../../../../services/companyService";
import type { Company } from "../../../../../types/Company";

interface DistributorAddModalProps {
  open: boolean;
  onClose: () => void;
  editData?: Distributor | null;
  onSuccess: () => void;
}

const DistributorAddModal: React.FC<DistributorAddModalProps> = ({
  open,
  onClose,
  editData,
  onSuccess,
}) => {
  const [formData, setFormData] = useState<Partial<Distributor>>({});
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFormData(editData || {});
  }, [editData]);

  useEffect(() => {
    (async () => {
      try {
        const res = await companyService.getAll();
        if (res.success) setCompanies(res.data);
      } catch (err) {
        console.error("Lỗi tải công ty:", err);
      }
    })();
  }, []);

  const handleChange = (field: keyof Distributor, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editData) {
        await distributorService.update(editData._id, formData);
      } else {
        await distributorService.create(formData);
      }
      onSuccess();
    } catch (err) {
      console.error(err);
      alert("Có lỗi xảy ra khi lưu nhà phân phối");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {editData ? "Chỉnh sửa nhà phân phối" : "Thêm nhà phân phối mới"}
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid size={12}>
            <TextField
              label="Tên nhà phân phối"
              fullWidth
              value={formData.name || ""}
              onChange={(e) => handleChange("name", e.target.value)}
            />
          </Grid>
          <Grid size={12}>
            <TextField
              select
              label="Thuộc công ty"
              fullWidth
              value={formData.companyId?._id || ""}
              onChange={(e) =>
                handleChange("companyId", { _id: e.target.value })
              }
            >
              {companies.map((c) => (
                <MenuItem key={c._id} value={c._id}>
                  {c.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={12}>
            <TextField
              label="Người liên hệ"
              fullWidth
              value={formData.contactPerson || ""}
              onChange={(e) => handleChange("contactPerson", e.target.value)}
            />
          </Grid>
          <Grid size={6}>
            <TextField
              label="Số điện thoại"
              fullWidth
              value={formData.phone || ""}
              onChange={(e) => handleChange("phone", e.target.value)}
            />
          </Grid>
          <Grid size={6}>
            <TextField
              label="Email"
              fullWidth
              value={formData.email || ""}
              onChange={(e) => handleChange("email", e.target.value)}
            />
          </Grid>
          <Grid size={12}>
            <TextField
              label="Địa chỉ"
              fullWidth
              value={formData.address || ""}
              onChange={(e) => handleChange("address", e.target.value)}
            />
          </Grid>
          <Grid size={12}>
            <TextField
              select
              label="Trạng thái"
              fullWidth
              value={formData.status || "ACTIVE"}
              onChange={(e) => handleChange("status", e.target.value)}
            >
              <MenuItem value="ACTIVE">Hoạt động</MenuItem>
              <MenuItem value="INACTIVE">Ngừng hoạt động</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          Hủy
        </Button>
        <Button
          variant="contained"
          color="success"
          onClick={handleSubmit}
          disabled={loading}
        >
          {editData ? "Cập nhật" : "Thêm mới"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DistributorAddModal;
