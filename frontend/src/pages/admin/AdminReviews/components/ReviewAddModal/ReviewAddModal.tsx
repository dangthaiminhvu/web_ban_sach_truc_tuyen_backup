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
import type { Review } from "../../../../../types/Review";
import { bookService } from "../../../../../services/bookService";
import { accountService } from "../../../../../services/accountService";
import { reviewService } from "../../../../../services/reviewService";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";
import useDebounce from "../../../../../hooks/useDebounce";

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
  const [saving, setSaving] = useState(false);

  const [bookOptions, setBookOptions] = useState<
    { _id: string; title: string }[]
  >([]);
  const [accountOptions, setAccountOptions] = useState<
    { _id: string; name: string }[]
  >([]);
  const [bookLoading, setBookLoading] = useState(false);
  const [accountLoading, setAccountLoading] = useState(false);
  const [bookSearch, setBookSearch] = useState("");
  const [accountSearch, setAccountSearch] = useState("");

  const debouncedBookSearch = useDebounce(bookSearch, 400);
  const debouncedAccountSearch = useDebounce(accountSearch, 400);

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

  // Load dữ liệu khi mở modal + khi search thay đổi
  // Effect khởi tạo Form khi Edit
  useEffect(() => {
    if (!open) return;

    // Reset form khi thêm mới
    if (!editData) {
      setFormData({ bookId: "", accountId: "", rating: 5, comment: "" });
      setBookSearch("");
      setAccountSearch("");
    } else {
      // Đổ dữ liệu khi sửa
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

      // Xử lý hiển thị tên Sách cũ trong Autocomplete
      if (editData.bookId && typeof editData.bookId === "object") {
        const b = editData.bookId as any;
        // Thêm vào options để không bị lỗi hiển thị value
        setBookOptions((prev) =>
          prev.some((x) => x._id === b._id)
            ? prev
            : [...prev, { _id: b._id, title: b.title }]
        );
        // (Tùy chọn) Điền tên vào ô search nếu muốn
        // setBookSearch(b.title);
      }

      // Xử lý hiển thị tên User cũ trong Autocomplete
      if (editData.accountId && typeof editData.accountId === "object") {
        const a = editData.accountId as any;
        setAccountOptions((prev) =>
          prev.some((x) => x._id === a._id)
            ? prev
            : [...prev, { _id: a._id, name: a.username }]
        );
        // setAccountSearch(a.username);
      }
    }
  }, [open, editData]);

  // Tìm sách server-side khi gõ
  useEffect(() => {
    if (!open) return;

    const fetchBooks = async () => {
      setBookLoading(true);
      try {
        const res = await bookService.get(0, 20, {
          search: debouncedBookSearch || undefined,
        });
        const list = res.data.map((b: any) => ({
          _id: b._id,
          title: b.title,
        }));
        setBookOptions(list);
      } catch (err) {
        setBookOptions([]);
      } finally {
        setBookLoading(false);
      }
    };

    fetchBooks();
  }, [debouncedBookSearch, open]);

  // Tìm người dùng server-side khi gõ
  useEffect(() => {
    if (!open) return;

    const fetchAccounts = async () => {
      setAccountLoading(true);
      try {
        const res = await accountService.get(0, 20, {
          search: debouncedAccountSearch || undefined,
        });
        const list = res.data.map((a: any) => ({
          _id: a._id,
          name: `${a.username}`,
        }));
        setAccountOptions(list);
      } catch (err) {
        setAccountOptions([]);
      } finally {
        setAccountLoading(false);
      }
    };

    fetchAccounts();
  }, [debouncedAccountSearch, open]);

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
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{
        sx: { height: "80vh" },
      }}
    >
      <DialogTitle fontWeight="bold">
        {editData ? "Chỉnh sửa đánh giá" : "Thêm đánh giá mới"}
      </DialogTitle>

      <DialogContent dividers>
        <Grid container spacing={3} mt={1}>
          {/* Sản phẩm */}
          <Grid size={12}>
            <Autocomplete
              options={bookOptions}
              getOptionLabel={(option) => option.title || ""}
              value={bookOptions.find((b) => b._id === formData.bookId) || null}
              onChange={(_, newValue) => {
                setFormData((prev) => ({
                  ...prev,
                  bookId: newValue?._id || "",
                }));
                setErrors((prev) => ({ ...prev, bookId: "" }));
              }}
              onInputChange={(_, newInputValue) => setBookSearch(newInputValue)}
              loading={bookLoading}
              filterOptions={(x) => x}
              noOptionsText={
                bookLoading ? "Đang tìm..." : "Không tìm thấy sách"
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Sản phẩm"
                  required
                  error={!!errors.bookId}
                  helperText={errors.bookId}
                  placeholder="Tìm tên sách..."
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {bookLoading && (
                          <CircularProgress color="inherit" size={20} />
                        )}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
            />
          </Grid>

          {/* Người đánh giá */}
          <Grid size={12}>
            <Autocomplete
              options={accountOptions}
              getOptionLabel={(option) => option.name || ""}
              value={
                accountOptions.find((a) => a._id === formData.accountId) || null
              }
              onChange={(_, newValue) => {
                setFormData((prev) => ({
                  ...prev,
                  accountId: newValue?._id || "",
                }));
                setErrors((prev) => ({ ...prev, accountId: "" }));
              }}
              onInputChange={(_, newInputValue) =>
                setAccountSearch(newInputValue)
              }
              loading={accountLoading}
              filterOptions={(x) => x}
              noOptionsText={
                accountLoading ? "Đang tìm..." : "Không tìm thấy người dùng"
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Người đánh giá"
                  required
                  error={!!errors.accountId}
                  helperText={errors.accountId}
                  placeholder="Tìm tên người dùng..."
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {accountLoading && (
                          <CircularProgress color="inherit" size={20} />
                        )}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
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
              rows={15}
              value={formData.comment}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, comment: e.target.value }))
              }
              placeholder="Viết nhận xét của bạn..."
              fullWidth
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 2 }}>
        <Button onClick={onClose} disabled={saving}>
          Hủy
        </Button>
        <Button
          variant="contained"
          color="success"
          onClick={handleSubmit}
          disabled={saving}
          startIcon={saving ? <CircularProgress size={20} /> : null}
        >
          {saving ? "Đang lưu..." : editData ? "Lưu thay đổi" : "Thêm đánh giá"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReviewAddModal;
