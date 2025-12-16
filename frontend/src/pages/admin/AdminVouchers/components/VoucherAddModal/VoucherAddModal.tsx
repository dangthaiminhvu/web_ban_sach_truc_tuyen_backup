import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { vi } from "date-fns/locale";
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
import type { Voucher } from "../../../../../types/Voucher";
import { voucherService } from "../../../../../services/voucherService";
import dayjs from "dayjs";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";

interface VoucherAddModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  editData?: Voucher | null;
}

const VoucherAddModal: React.FC<VoucherAddModalProps> = ({
  open,
  onClose,
  onSuccess,
  editData,
}) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<
    Omit<Voucher, "_id" | "createdAt" | "updatedAt" | "usedCount">
  >({
    code: "",
    description: "",
    discountType: "PERCENTAGE",
    discountValue: 0,
    minOrderAmount: 0,
    maxDiscount: 0,
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    quantity: 0,
    usageLimit: 0,
    status: "ACTIVE",
    isActive: true,
  });
  const [errors, setErrors] = useState<any>({});
  const notification = useNotification();
  const isLocked = !!editData && (editData.usedCount || 0) > 0;

  const validate = () => {
    const newErrors: any = {};

    if (!formData.code) newErrors.code = "Vui lòng nhập mã voucher";
    if (!formData.discountType)
      newErrors.discountType = "Vui lòng chọn loại giảm";
    if (formData.discountValue === undefined || formData.discountValue === null)
      newErrors.discountValue = "Vui lòng nhập giá trị giảm";
    if (!formData.startDate) newErrors.startDate = "Vui lòng chọn ngày bắt đầu";
    if (!formData.endDate) newErrors.endDate = "Vui lòng chọn ngày kết thúc";
    if (
      formData.endDate &&
      formData.startDate &&
      formData.endDate < formData.startDate
    )
      newErrors.endDate = "Ngày kết thúc phải sau ngày bắt đầu";

    return newErrors;
  };

  useEffect(() => {
    if (editData) {
      setFormData({
        code: editData.code,
        description: editData.description ?? "",
        discountType: editData.discountType,
        discountValue: editData.discountValue,
        minOrderAmount: editData.minOrderAmount ?? 0,
        maxDiscount: editData.maxDiscount ?? 0,
        startDate: editData.startDate
          ? new Date(editData.startDate)
          : undefined,
        endDate: editData.endDate ? new Date(editData.endDate) : undefined,
        quantity: editData.quantity ?? 0,
        usageLimit: editData.usageLimit ?? 0,
        status: editData.status ?? "ACTIVE",
        isActive: editData.isActive ?? true,
      });
    } else {
      setFormData({
        code: "",
        description: "",
        discountType: "PERCENTAGE",
        discountValue: 0,
        minOrderAmount: 0,
        maxDiscount: 0,
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        quantity: 0,
        usageLimit: 0,

        status: "ACTIVE",
        isActive: true,
      });
    }
  }, [editData, open]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: [
        "discountValue",
        "minOrderAmount",
        "maxDiscount",
        "quantity",
        "usageLimit",
      ].includes(name)
        ? Number(value) || 0
        : name === "discountType"
        ? (value as "PERCENTAGE" | "FIXED_AMOUNT")
        : value || "",
    }));
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setErrors(errors);
      return;
    }

    setLoading(true);
    try {
      let resData;

      if (editData) {
        resData = await voucherService.update(editData._id!, formData);
      } else {
        resData = await voucherService.create(formData);
      }

      // Show success modal
      notification.showModal(
        "success",
        resData.message || "Thành công!",
        resData.message ||
          (editData
            ? "Cập nhật voucher thành công."
            : "Tạo voucher thành công.")
      );

      onSuccess?.();
      onClose();
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || // message do backend gửi lên
        err.message ||
        (editData ? "Lỗi cập nhật voucher!" : "Lỗi tạo voucher!");

      notification.showModal("error", "Lỗi!", errorMessage);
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
        {editData ? "Chỉnh sửa voucher" : "Thêm voucher mới"}
      </DialogTitle>
      <DialogContent dividers>
        <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={vi}>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid size={6}>
                <TextField
                  label="Mã voucher"
                  name="code"
                  required
                  fullWidth
                  value={formData.code}
                  onChange={handleChange}
                  error={!!errors.code}
                  helperText={errors.code}
                />
              </Grid>
              <Grid size={6}>
                <TextField
                  select
                  label="Loại giảm"
                  name="discountType"
                  fullWidth
                  value={formData.discountType}
                  onChange={handleChange}
                  error={!!errors.discountType}
                  helperText={errors.discountType}
                  disabled={isLocked}
                >
                  <MenuItem value="">== Chọn loại giảm ==</MenuItem>
                  <MenuItem value="PERCENTAGE">PHẦN TRĂM (%)</MenuItem>
                  <MenuItem value="FIXED_AMOUNT">SỐ TIỀN CỐ ĐỊNH</MenuItem>
                </TextField>
              </Grid>
              <Grid size={6}>
                <TextField
                  label="Giá trị giảm"
                  name="discountValue"
                  type="number"
                  fullWidth
                  required
                  value={formData.discountValue}
                  onChange={handleChange}
                  error={!!errors.discountValue}
                  helperText={errors.discountValue}
                  disabled={isLocked}
                />
              </Grid>
              <Grid size={6}>
                <TextField
                  label="Giá trị giảm tối đa"
                  name="maxDiscount"
                  type="number"
                  fullWidth
                  value={formData.maxDiscount}
                  onChange={handleChange}
                  disabled={isLocked}
                />
              </Grid>
              <Grid size={6}>
                <TextField
                  label="Đơn tối thiểu"
                  name="minOrderAmount"
                  type="number"
                  fullWidth
                  value={formData.minOrderAmount}
                  onChange={handleChange}
                  disabled={isLocked}
                />
              </Grid>
              <Grid size={6}>
                <TextField
                  label="Số lượng"
                  name="quantity"
                  type="number"
                  fullWidth
                  value={formData.quantity}
                  onChange={handleChange}
                />
              </Grid>
              <Grid size={6}>
                <TextField
                  label="Giới hạn sử dụng"
                  name="usageLimit"
                  type="number"
                  fullWidth
                  value={formData.usageLimit}
                  onChange={handleChange}
                />
              </Grid>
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
                  <MenuItem value="ACTIVE">ĐANG HOẠT ĐỘNG</MenuItem>
                  <MenuItem value="EXPIRED">HẾT HẠN</MenuItem>
                  <MenuItem value="DELETED">ĐÃ XÓA</MenuItem>
                </TextField>
              </Grid>

              <Grid container spacing={2}>
                <Grid size={6}>
                  <LocalizationProvider
                    dateAdapter={AdapterDayjs}
                    adapterLocale="vi"
                  >
                    <DatePicker
                      label="Ngày bắt đầu"
                      value={
                        formData.startDate ? dayjs(formData.startDate) : null
                      }
                      onChange={(newValue) =>
                        setFormData((prev) => ({
                          ...prev,
                          startDate: newValue
                            ? typeof newValue === "object" &&
                              "toDate" in newValue
                              ? newValue.toDate()
                              : newValue
                            : undefined,
                        }))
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
                </Grid>

                <Grid size={6}>
                  <LocalizationProvider
                    dateAdapter={AdapterDayjs}
                    adapterLocale="vi"
                  >
                    <DatePicker
                      label="Ngày kết thúc"
                      value={formData.endDate ? dayjs(formData.endDate) : null}
                      onChange={(newValue) =>
                        setFormData((prev) => ({
                          ...prev,
                          endDate: newValue
                            ? typeof newValue === "object" &&
                              "toDate" in newValue
                              ? newValue.toDate()
                              : newValue
                            : undefined,
                        }))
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
                </Grid>
              </Grid>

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
        </LocalizationProvider>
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
            "Thêm voucher"
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default VoucherAddModal;
