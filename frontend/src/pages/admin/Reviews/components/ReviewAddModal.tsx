import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  TextField,
  Autocomplete,
  Rating,
  Box,
  CircularProgress,
  Typography,
} from "@mui/material";
import type { Review } from "../../../../types/Review";
import { bookService } from "../../../../services/bookService";
import { accountService } from "../../../../services/accountService";
import { reviewService } from "../../../../services/reviewService";
import { useNotification } from "../../../../components/common/NotificationModal/NotificationProvider";

interface ReviewAddModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  editData?: Review | null;
}

const ReviewAddModal: React.FC<ReviewAddModalProps> = ({
  open,
  onClose,
  onSuccess,
  editData,
}) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Dữ liệu cho autocomplete
  const [bookOptions, setBookOptions] = useState<
    { _id: string; title: string }[]
  >([]);
  const [accountOptions, setAccountOptions] = useState<
    { _id: string; name: string }[]
  >([]);

  const [formData, setFormData] = useState({
    bookId: "",
    accountId: "",
    rating: 5,
    comment: "",
  });

  const [errors, setErrors] = useState({
    bookId: "",
    accountId: "",
    rating: "",
    comment: "",
  });

  const notification = useNotification();

  // Load dữ liệu khi mở modal
  useEffect(() => {
    if (!open) return;

    const loadData = async () => {
      setLoading(true);
      try {
        const [booksRes, accountsRes] = await Promise.all([
          bookService.getListForFilter(),
          accountService.getListForFilter(),
        ]);

        setBookOptions(booksRes);
        setAccountOptions(accountsRes);

        // Reset form khi thêm mới
        if (!editData) {
          setFormData({ bookId: "", accountId: "", rating: 5, comment: "" });
        } else {
          setFormData({
            bookId:
              typeof editData.bookId === "object"
                ? editData.bookId._id
                : editData.bookId || "",
            accountId:
              typeof editData.accountId === "object"
                ? editData.accountId._id
                : editData.accountId || "",
            rating: editData.rating || 5,
            comment: editData.comment || "",
          });
        }
      } catch (err) {
        console.error("Lỗi tải dữ liệu modal:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [open, editData]);

  const validate = () => {
    const newErrors = { bookId: "", accountId: "", rating: "", comment: "" };

    if (!formData.bookId) newErrors.bookId = "Vui lòng chọn sách";
    if (!formData.accountId)
      newErrors.accountId = "Vui lòng chọn người đánh giá";
    if (!formData.rating || formData.rating < 1 || formData.rating > 5)
      newErrors.rating = "Vui lòng chọn số sao";

    setErrors(newErrors);
    return Object.values(newErrors).every((e) => e === "");
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setSaving(true);
    try {
      let resData;
      if (editData) {
        resData = await reviewService.update(editData._id!, {
          rating: formData.rating,
          comment: formData.comment,
        });
      } else {
        resData = await reviewService.create({
          bookId: formData.bookId,
          accountId: formData.accountId,
          rating: formData.rating,
          comment: formData.comment,
        });
      }

      // Show success modal
      notification.showModal(
        "success",
        resData.message || "Thành công!",
        resData.message ||
          (editData
            ? "Cập nhật đánh giá thành công."
            : "Tạo đánh giá thành công.")
      );
      onSuccess?.();
      onClose();
    } catch (err: any) {
      const errorMessage =
        err.message ||
        (editData ? "Lỗi cập nhật đánh giá!" : "Lỗi tạo đánh giá!");
      notification.showModal("error", "Lỗi!", errorMessage);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle fontWeight="bold">
        {editData ? "Chỉnh sửa đánh giá" : "Thêm đánh giá mới"}
      </DialogTitle>

      <DialogContent dividers>
        {loading ? (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress />
          </Box>
        ) : (
          <Grid container spacing={3} mt={1}>
            {/* Sản phẩm */}
            <Grid size={12}>
              <Autocomplete
                options={bookOptions}
                getOptionLabel={(option) => option.title || ""}
                value={
                  bookOptions.find((b) => b._id === formData.bookId) || null
                }
                onChange={(_, newValue) => {
                  setFormData((prev) => ({
                    ...prev,
                    bookId: newValue?._id || "",
                  }));
                  setErrors((prev) => ({ ...prev, bookId: "" }));
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Sản phẩm"
                    required
                    error={!!errors.bookId}
                    helperText={errors.bookId}
                    placeholder="Tìm tên sách..."
                  />
                )}
                loading={loading}
                noOptionsText="Không tìm thấy sách"
              />
            </Grid>

            {/* Người đánh giá */}
            <Grid size={12}>
              <Autocomplete
                options={accountOptions}
                getOptionLabel={(option) => option.name || ""}
                value={
                  accountOptions.find((a) => a._id === formData.accountId) ||
                  null
                }
                onChange={(_, newValue) => {
                  setFormData((prev) => ({
                    ...prev,
                    accountId: newValue?._id || "",
                  }));
                  setErrors((prev) => ({ ...prev, accountId: "" }));
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Người đánh giá"
                    required
                    error={!!errors.accountId}
                    helperText={errors.accountId}
                    placeholder="Tìm tên người dùng..."
                  />
                )}
                loading={loading}
                noOptionsText="Không tìm thấy người dùng"
              />
            </Grid>

            {/* Số sao */}
            <Grid size={12}>
              <Box>
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <Typography color="text.primary">Số sao đánh giá</Typography>
                </Box>
                <Rating
                  value={formData.rating}
                  onChange={(_, newValue) => {
                    setFormData((prev) => ({ ...prev, rating: newValue || 5 }));
                    setErrors((prev) => ({ ...prev, rating: "" }));
                  }}
                  size="large"
                  sx={{
                    "& .MuiRating-iconFilled": { color: "#ff9800" },
                    "& .MuiRating-iconHover": { color: "#ff6d00" },
                  }}
                />
                {errors.rating && (
                  <Typography color="error" fontSize="0.75rem" mt={0.5}>
                    {errors.rating}
                  </Typography>
                )}
              </Box>
            </Grid>

            {/* Bình luận */}
            <Grid size={12}>
              <TextField
                label="Bình luận (tùy chọn)"
                multiline
                rows={4}
                value={formData.comment}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, comment: e.target.value }))
                }
                placeholder="Viết nhận xét của bạn..."
                fullWidth
              />
            </Grid>
          </Grid>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 2 }}>
        <Button onClick={onClose} disabled={saving}>
          Hủy
        </Button>
        <Button
          variant="contained"
          color="success"
          onClick={handleSubmit}
          disabled={saving || loading}
          startIcon={saving ? <CircularProgress size={20} /> : null}
        >
          {saving ? "Đang lưu..." : editData ? "Lưu thay đổi" : "Thêm đánh giá"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReviewAddModal;
