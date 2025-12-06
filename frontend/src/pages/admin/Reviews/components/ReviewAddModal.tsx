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
  const [debouncedBookSearch, setDebouncedBookSearch] = useState("");
  const [debouncedAccountSearch, setDebouncedAccountSearch] = useState("");

  // Debounce cho sách
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedBookSearch(bookSearch), 400);
    return () => clearTimeout(timer);
  }, [bookSearch]);

  // Debounce cho người dùng
  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedAccountSearch(accountSearch),
      400
    );
    return () => clearTimeout(timer);
  }, [accountSearch]);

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
  useEffect(() => {
    if (!open) return;

    const loadInitialData = async () => {
      setLoading(true);
      try {
        const [booksRes, accountsRes] = await Promise.all([
          bookService.get(0, 100, {}),
          accountService.get(0, 100, {}),
        ]);

        const bookList = booksRes.data.map((b: any) => ({
          _id: b._id,
          title: b.title,
        }));
        setBookOptions(bookList);

        const accountList = accountsRes.data.map((a: any) => ({
          _id: a._id,
          name: `${a.username}`,
        }));
        setAccountOptions(accountList);

        // Reset form khi thêm mới hoặc edit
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

          // Nếu đang edit và bookId/accountId là object đầy đủ thì thêm vào options để hiển thị tên
          if (
            editData?.bookId &&
            typeof editData.bookId === "object" &&
            "_id" in editData.bookId
          ) {
            const bookObj = editData.bookId as { _id: string; title: string };
            setBookOptions((prev) =>
              prev.some((b) => b._id === bookObj._id)
                ? prev
                : [...prev, bookObj]
            );
          }
          if (
            editData?.accountId &&
            typeof editData.accountId === "object" &&
            "_id" in editData.accountId
          ) {
            const accountObj = editData.accountId as {
              _id: string;
              name: string;
            };
            setAccountOptions((prev) =>
              prev.some((a) => a._id === accountObj._id)
                ? prev
                : [...prev, accountObj]
            );
          }
        }
      } catch (err) {
        console.error("Lỗi tải dữ liệu modal:", err);
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, [open, editData]);

  // Tìm sách server-side khi gõ
  useEffect(() => {
    if (!open) return;

    const fetchBooks = async () => {
      setBookLoading(true);
      try {
        const res = await bookService.get(0, 100, {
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
        const res = await accountService.get(0, 100, {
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
                onInputChange={(_, newInputValue) =>
                  setBookSearch(newInputValue)
                }
                loading={bookLoading}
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
                onInputChange={(_, newInputValue) =>
                  setAccountSearch(newInputValue)
                }
                loading={accountLoading}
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
