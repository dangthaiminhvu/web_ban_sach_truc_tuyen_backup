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
  Autocomplete,
} from "@mui/material";
import type { Branch } from "../../../../../types/Branch";
import type { Company } from "../../../../../types/Company";
import { branchService } from "../../../../../services/branchService";
import { companyService } from "../../../../../services/companyService";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";
import useDebounce from "../../../../../hooks/useDebounce";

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

  const [companySearch, setCompanySearch] = useState("");
  const debouncedCompanySearch = useDebounce(companySearch, 400);
  const [loadingCompanies, setLoadingCompanies] = useState(false);

  const [formData, setFormData] = useState<Partial<Branch>>({
    companyId: "",
    name: "",
    address: "",
    phone: "",
    email: "",
    status: "ACTIVE",
  });

  const [errors, setErrors] = useState<any>({});

  const notification = useNotification();

  const validate = () => {
    const errs: any = {};

    // Required fields
    if (!formData.companyId) errs.companyId = "Vui lòng chọn công ty";
    if (!formData.name) errs.name = "Vui lòng nhập tên chi nhánh";

    // Optional fields but must validate if have value
    if (formData.address && formData.address.length > 400) {
      errs.address = "Địa chỉ không được vượt quá 400 ký tự";
    }

    if (formData.phone) {
      if (formData.phone.length > 400) {
        errs.phone = "Số điện thoại không được vượt quá 400 ký tự";
      } else if (!/^(\d{9,12})(\s-\s\d{9,12})*$/.test(formData.phone)) {
        errs.phone =
          "Số điện thoại không hợp lệ (định dạng: 0901234567 hoặc 0901234567 - 0912345678 - ...)";
      }
    }

    if (formData.email) {
      if (formData.email.length > 400) {
        errs.email = "Email không được vượt quá 400 ký tự";
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        errs.email = "Email không hợp lệ";
      }
    }

    return errs;
  };

  // 1. Effect tìm kiếm Công ty (Chạy khi mở modal hoặc khi gõ tìm kiếm)
  useEffect(() => {
    if (!open) return;

    const fetchCompanies = async () => {
      setLoadingCompanies(true);
      try {
        // Gọi API tìm kiếm công ty (get phân trang thay vì getAll)
        const res = await companyService.get(0, 20, {
          search: debouncedCompanySearch,
        });
        setCompanies(res.data || []);
      } catch (err) {
        console.error("Lỗi tìm công ty:", err);
      } finally {
        setLoadingCompanies(false);
      }
    };

    fetchCompanies();
  }, [open, debouncedCompanySearch]);

  // 2. Effect khởi tạo Form khi Edit (Chỉ chạy khi mở modal hoặc editData đổi)
  useEffect(() => {
    if (open) {
      setFormData({
        name: "",
        address: "",
        phone: "",
        email: "",
        status: "ACTIVE",
        ...editData,
        // Lấy ID công ty ra để lưu vào form
        companyId:
          typeof editData?.companyId === "object"
            ? (editData?.companyId as any)?._id
            : editData?.companyId || "",
      });

      // Mẹo nhỏ: Nếu đang Edit, set ô tìm kiếm thành tên công ty cũ để hiển thị đẹp luôn
      if (editData?.companyId && typeof editData.companyId === "object") {
        // (Tùy chọn) setCompanySearch((editData.companyId as any).name);
      } else {
        setCompanySearch("");
      }
    }
  }, [open, editData]);

  // Thay đổi input
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Gửi form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);

    try {
      if (editData) {
        await branchService.update(editData._id!, formData);

        notification.showModal(
          "success",
          "Thành công!",
          "Cập nhật chi nhánh thành công."
        );
      } else {
        await branchService.create(formData);

        notification.showModal(
          "success",
          "Thành công!",
          "Tạo chi nhánh thành công."
        );
      }

      onSuccess?.();
      onClose();
    } catch (err: any) {
      console.error("❌ Lỗi khi lưu chi nhánh:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không thể lưu chi nhánh. Vui lòng thử lại."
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
        {editData ? "Chỉnh sửa chi nhánh" : "Thêm chi nhánh mới"}
      </DialogTitle>

      <DialogContent dividers>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            {/* Công ty */}
            <Grid size={12}>
              <Autocomplete
                options={companies}
                getOptionLabel={(option) => option.name}
                // 1. Tìm trong danh sách companies (kết quả search)
                // 2. Nếu không thấy (do search từ khóa khác), lấy từ editData (nếu đang sửa) để không bị mất hiển thị
                value={
                  companies.find((c) => c._id === formData.companyId) ||
                  (editData?.companyId &&
                  typeof editData.companyId === "object" &&
                  (editData.companyId as any)._id === formData.companyId
                    ? (editData.companyId as Company)
                    : null) ||
                  null
                }
                onChange={(_, newValue) =>
                  setFormData((prev) => ({
                    ...prev,
                    companyId: newValue?._id || "",
                  }))
                }
                // --- THÊM PHẦN TÌM KIẾM ---
                filterOptions={(x) => x} // Tắt lọc client
                loading={loadingCompanies} // Hiển thị vòng quay loading
                onInputChange={(_, newInputValue, reason) => {
                  if (reason === "input") {
                    setCompanySearch(newInputValue);
                  }
                }}
                // --------------------------

                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Công ty"
                    name="companyId"
                    fullWidth
                    required
                    error={!!errors.companyId}
                    helperText={errors.companyId}
                    placeholder="Nhập tên để tìm công ty..."
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {loadingCompanies ? (
                            <CircularProgress color="inherit" size={20} />
                          ) : null}
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    }}
                  />
                )}
                isOptionEqualToValue={(option, value) =>
                  option._id === value._id
                }
              />
            </Grid>

            {/* Tên chi nhánh */}
            <Grid size={12}>
              <TextField
                label="Tên chi nhánh"
                name="name"
                fullWidth
                required
                value={formData.name}
                onChange={handleChange}
                error={!!errors.name}
                helperText={errors.name}
              />
            </Grid>

            {/* Địa chỉ */}
            <Grid size={12}>
              <TextField
                label="Địa chỉ"
                name="address"
                fullWidth
                value={formData.address}
                onChange={handleChange}
                error={!!errors.address}
                helperText={errors.address}
              />
            </Grid>

            {/* Điện thoại */}
            <Grid size={6}>
              <TextField
                label="Điện thoại"
                name="phone"
                fullWidth
                value={formData.phone}
                onChange={handleChange}
                error={!!errors.phone}
                helperText={errors.phone}
              />
            </Grid>

            {/* Email */}
            <Grid size={6}>
              <TextField
                label="Email"
                name="email"
                type="email"
                fullWidth
                value={formData.email}
                onChange={handleChange}
                error={!!errors.email}
                helperText={errors.email}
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
                <MenuItem value="CLOSED">ĐÃ ĐÓNG</MenuItem>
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
          {loading ? (
            <CircularProgress size={24} />
          ) : editData ? (
            "Lưu thay đổi"
          ) : (
            "Thêm chi nhánh"
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default BranchAddModal;
