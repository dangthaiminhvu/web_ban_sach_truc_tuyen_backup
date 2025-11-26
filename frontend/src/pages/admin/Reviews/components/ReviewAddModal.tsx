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
import type { Review } from "../../../../types/Review";
import type { Book } from "../../../../types/Book";
import type { Account } from "../../../../types/Account";
import { bookService } from "../../../../services/bookService";
import { accountService } from "../../../../services/accountService";
import { reviewService } from "../../../../services/reviewService";
import { Star } from "lucide-react";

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
  const [books, setBooks] = useState<Book[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof Review, string>>>(
    {}
  );

  const validate = () => {
    const newErrors: Partial<Record<keyof Review, string>> = {};

    if (!formData.bookId) newErrors.bookId = "Vui lòng chọn sách";
    if (!formData.accountId)
      newErrors.accountId = "Vui lòng chọn người đánh giá";
    if (!formData.rating || formData.rating < 1 || formData.rating > 5)
      newErrors.rating = "Số sao phải từ 1 đến 5";
    if (formData.comment && formData.comment.length > 500)
      newErrors.comment = "Bình luận không được quá 500 ký tự";

    return newErrors;
  };

  const [formData, setFormData] = useState<Partial<Review>>({
    bookId: "",
    accountId: "",
    rating: 5,
    comment: "",
  });

  // Load dữ liệu khi mở
  useEffect(() => {
    if (!open) return;
    const fetchData = async () => {
      try {
        const [booksRes, accountsRes] = await Promise.all([
          bookService.getAll(),
          accountService.getAll(1, 1000),
        ]);

        setBooks(booksRes.data || []);
        setAccounts(accountsRes.data || []);

        setFormData({
          bookId:
            typeof editData?.bookId === "object"
              ? (editData.bookId as any)?._id
              : editData?.bookId || "",
          accountId:
            typeof editData?.accountId === "object"
              ? (editData.accountId as any)?._id
              : editData?.accountId || "",
          rating: editData?.rating || 5,
          comment: editData?.comment || "",
        });
      } catch (err) {
        console.error("❌ Lỗi tải dữ liệu:", err);
      }
    };
    fetchData();
  }, [open, editData]);

  // Cập nhật input
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "rating" ? Number(value) : value,
    }));
  };

  // Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});

    setLoading(true);

    try {
      if (editData) {
        await reviewService.update(editData._id!, {
          rating: formData.rating!,
          comment: formData.comment!,
        });
      } else {
        await reviewService.create({
          bookId: formData.bookId!,
          accountId: formData.accountId!,
          rating: formData.rating!,
          comment: formData.comment,
        });
      }
      onSuccess?.();
    } catch (err) {
      console.error("❌ Lỗi lưu đánh giá:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {editData ? "Chỉnh sửa đánh giá" : "Thêm đánh giá mới"}
      </DialogTitle>
      <DialogContent dividers>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={12}>
              <TextField
                select
                label="Sản phẩm"
                name="bookId"
                fullWidth
                required
                value={formData.bookId}
                onChange={handleChange}
                error={!!errors.bookId}
                helperText={errors.bookId}
              >
                <MenuItem value="">== Chọn sản phẩm ==</MenuItem>
                {books.map((b) => (
                  <MenuItem key={b._id} value={b._id}>
                    {b.title}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={12}>
              <TextField
                select
                label="Người đánh giá"
                name="accountId"
                fullWidth
                required
                value={formData.accountId}
                onChange={handleChange}
                error={!!errors.accountId}
                helperText={errors.accountId}
              >
                <MenuItem value="">== Chọn người đánh giá ==</MenuItem>
                {accounts.map((a) => (
                  <MenuItem key={a._id} value={a._id}>
                    {a.firstName + " " + a.lastName}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={12}>
              <TextField
                select
                label="Số sao"
                name="rating"
                fullWidth
                required
                value={formData.rating}
                onChange={handleChange}
                error={!!errors.rating}
                helperText={errors.rating}
              >
                <MenuItem value="">== Chọn số sao ==</MenuItem>
                {[1, 2, 3, 4, 5].map((v) => (
                  <MenuItem key={v} value={v}>
                    <span
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        gap: 2,
                      }}
                    >
                      {Array.from({ length: v }).map((_, idx) => (
                        <Star key={idx} size={18} color="#ff9800" />
                      ))}
                    </span>
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={12}>
              <TextField
                label="Bình luận"
                name="comment"
                fullWidth
                multiline
                rows={3}
                value={formData.comment}
                onChange={handleChange}
                error={!!errors.comment}
                helperText={errors.comment}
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
            "Thêm đánh giá"
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReviewAddModal;
