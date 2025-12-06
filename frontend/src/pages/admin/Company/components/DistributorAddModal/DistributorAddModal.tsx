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
  Autocomplete,
} from "@mui/material";
import type { Distributor } from "../../../../../types/Distributor";
import { distributorService } from "../../../../../services/distributorService";
import { companyService } from "../../../../../services/companyService";
import type { Company } from "../../../../../types/Company";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";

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
  const [errors, setErrors] = useState<any>({});

  const notification = useNotification();

  const validate = () => {
    const errs: any = {};

    // Bắt buộc
    if (!formData.name?.trim()) errs.name = "Vui lòng nhập tên nhà phân phối";
    if (!formData.company?._id) errs.companyId = "Vui lòng chọn công ty";

    if (formData.phone) {
      if (formData.phone.length > 400) {
        errs.phone = "Các số điện thoại không được dài quá 400 ký tự";
      } else if (!/^(\d{9,12})(\s-\s\d{9,12})*$/.test(formData.phone)) {
        errs.phone =
          "Số điện thoại không hợp lệ (định dạng: 0901234567 hoặc 0901234567 - 0912345678 - ...)";
      }
    }

    if (formData.name && formData.name.length > 400)
      errs.name = "Tên nhà phân phối không được dài quá 400 ký tự";

    if (formData.email) {
      if (formData.email.length > 400) {
        errs.email = "Email không được vượt quá 400 ký tự";
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        errs.email = "Email không hợp lệ";
      }
    }

    return errs;
  };

  const handleSubmit = async () => {
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      if (editData) {
        await distributorService.update(editData._id, formData);

        notification.showModal(
          "success",
          "Thành công!",
          "Cập nhật nhà phân phối thành công."
        );
      } else {
        await distributorService.create(formData);

        notification.showModal(
          "success",
          "Thành công!",
          "Tạo nhà phân phối thành công."
        );
      }

      onSuccess();
    } catch (err: any) {
      console.error(err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Có lỗi xảy ra khi lưu nhà phân phối."
      );
    }
  };

  useEffect(() => {
    setFormData(editData || {});
  }, [editData]);

  useEffect(() => {
    async () => {
      try {
        const res = await companyService.getAll();
        if (res.success) setCompanies(res.data);
      } catch (err: any) {
        console.error("Lỗi tải công ty:", err);

        notification.showModal(
          "error",
          "Lỗi!",
          err?.message || "Không tải được danh sách công ty."
        );
      }
    };
  }, []);

  const handleChange = (field: keyof Distributor, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev: any) => ({ ...prev, [field]: "" }));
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
              required
              value={formData.name || ""}
              onChange={(e) => handleChange("name", e.target.value)}
              error={!!errors.name}
              helperText={errors.name}
            />
          </Grid>
          <Grid size={12}>
            <Autocomplete
              options={companies}
              getOptionLabel={(option) => option.name}
              value={
                companies.find((c) => c._id === formData.companyId) || null
              }
              onChange={(_, newValue) =>
                setFormData((prev) => ({
                  ...prev,
                  companyId: newValue?._id || "",
                  company: newValue || ({} as Company),
                }))
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Thuộc công ty"
                  fullWidth
                  required
                  error={!!errors.companyId}
                  helperText={errors.companyId}
                  placeholder="== Chọn công ty =="
                />
              )}
              isOptionEqualToValue={(option, value) =>
                option._id === value?._id
              }
            />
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
              error={!!errors.status}
              helperText={errors.status}
            >
              <MenuItem value="">== Chọn trạng thái ==</MenuItem>
              <MenuItem value="ACTIVE">HOẠT ĐỘNG</MenuItem>
              <MenuItem value="INACTIVE">NGỪNG HOẠT ĐỘNG</MenuItem>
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
