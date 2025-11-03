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
import type { Review } from "../../../../types/Review";
import type { Book } from "../../../../types/Book";
import type { Account } from "../../../../types/Account";
import { bookService } from "../../../../services/bookService";
import { accountService } from "../../../../services/accountService";
import { reviewService } from "../../../../services/reviewService";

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

  const [formData, setFormData] = useState<Partial<Review>>({
    bookId: "",
    accountId: "",
    rating: 5,
    comment: "",
  });

  // ✅ Load dữ liệu khi mở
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

  // ✅ Cập nhật input
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "rating" ? Number(value) : value,
    }));
  };

  // ✅ Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
                label="Sách"
                name="bookId"
                fullWidth
                required
                value={formData.bookId}
                onChange={handleChange}
              >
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
              >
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
              >
                {[1, 2, 3, 4, 5].map((v) => (
                  <MenuItem key={v} value={v}>
                    {`${v} ★`}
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
          {loading
            ? "Đang lưu..."
            : editData
            ? "Lưu thay đổi"
            : "Thêm đánh giá"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReviewAddModal;
