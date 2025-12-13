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
  CircularProgress,
} from "@mui/material";
import type { Company } from "../../../../../types/Company";
import { companyService } from "../../../../../services/companyService";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";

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

  const notification = useNotification();

  // Khi mở dialog thì load dữ liệu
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

  const [errors, setErrors] = useState<any>({});

  const validate = () => {
    const errs: any = {};

    if (!formData.name) errs.name = "Vui lòng nhập tên công ty";
    if (!formData.mainPhone) errs.mainPhone = "Vui lòng nhập số điện thoại";
    if (!formData.mainEmail) errs.mainEmail = "Vui lòng nhập email";

    if (formData.mainEmail) {
      if (formData.mainEmail.length > 400) {
        errs.mainEmail = "Email không được dài quá 400 ký tự";
      } else if (!/\S+@\S+\.\S+/.test(formData.mainEmail)) {
        errs.mainEmail = "Email không hợp lệ";
      }
    }

    if (formData.name && formData.name.length > 400)
      errs.name = "Tên công ty không được dài hơn 400 ký tự";

    if (formData.mainPhone) {
      if (formData.mainPhone.length > 400) {
        errs.mainPhone = "Các số điện thoại không được dài hơn 400 ký tự";
      } else if (!/^(\d{9,12})(\s-\s\d{9,12})*$/.test(formData.mainPhone)) {
        errs.mainPhone =
          "Số điện thoại không hợp lệ (dùng định dạng: 0901234567 - 0912345678)";
      }
    }

    return errs;
  };

  // Cập nhật input form
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Gửi form lên server
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);

    try {
      if (editData) {
        await companyService.update(editData._id!, formData);

        notification.showModal(
          "success",
          "Thành công!",
          "Cập nhật công ty thành công."
        );
      } else {
        await companyService.create(formData);

        notification.showModal(
          "success",
          "Thành công!",
          "Tạo công ty thành công."
        );
      }

      onSuccess?.();
    } catch (err: any) {
      console.error("Lỗi khi lưu công ty:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không thể lưu công ty. Vui lòng thử lại."
      );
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
        {editData ? "Chỉnh sửa công ty" : "Thêm công ty mới"}
      </DialogTitle>

      <DialogContent dividers>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            {/* Tên công ty */}
            <Grid size={12}>
              <TextField
                label="Tên công ty"
                name="name"
                fullWidth
                required
                value={formData.name}
                onChange={handleChange}
                error={!!errors.name}
                helperText={errors.name}
              />
            </Grid>

            {/* Mã số thuế */}
            <Grid size={6}>
              <TextField
                label="Mã số thuế"
                name="taxCode"
                fullWidth
                value={formData.taxCode}
                onChange={handleChange}
              />
            </Grid>

            {/* Trạng thái */}
            <Grid size={6}>
              <TextField
                select
                label="Trạng thái"
                name="status"
                fullWidth
                value={formData.status}
                onChange={handleChange}
              >
                <MenuItem value="">== Chọn trạng thái ==</MenuItem>
                <MenuItem value="ACTIVE">HOẠT ĐỘNG</MenuItem>
                <MenuItem value="INACTIVE">NGỪNG HOẠT ĐỘNG</MenuItem>
              </TextField>
            </Grid>

            {/* Điện thoại */}
            <Grid size={6}>
              <TextField
                label="Số điện thoại"
                name="mainPhone"
                fullWidth
                required
                value={formData.mainPhone}
                onChange={handleChange}
                error={!!errors.mainPhone}
                helperText={errors.mainPhone}
              />
            </Grid>

            {/* Email */}
            <Grid size={6}>
              <TextField
                label="Email"
                name="mainEmail"
                type="email"
                fullWidth
                required
                value={formData.mainEmail}
                onChange={handleChange}
                error={!!errors.mainEmail}
                helperText={errors.mainEmail}
              />
            </Grid>

            {/* Địa chỉ */}
            <Grid size={12}>
              <TextField
                label="Địa chỉ cửa hàng"
                name="storeAddress"
                fullWidth
                value={formData.storeAddress}
                onChange={handleChange}
              />
            </Grid>

            {/* Mô tả */}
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
          {loading ? (
            <CircularProgress size={24} />
          ) : editData ? (
            "Lưu thay đổi"
          ) : (
            "Thêm công ty"
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CompanyAddModal;
