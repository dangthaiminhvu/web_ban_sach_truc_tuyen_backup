import {
  Box,
  Typography,
  TextField,
  Button,
  Rating,
} from "@mui/material";
import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";
import type { Review } from "../../../types/Review";
import { reviewService } from "../../../services/reviewService";
import ReviewItem from "./ReviewItem";

interface Props {
  bookId: string;
  accountId?: string; // 👈 cho phép undefined
}

const BookReviewSection = ({ bookId, accountId }: Props) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState<number | null>(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const isLoggedIn = Boolean(accountId);

 const fetchReviews = async () => {
  const res = await reviewService.getByBook(bookId);
  console.log("REVIEWS:", res.data);
  if (res.success) {
    setReviews(res.data);
  }
};


  useEffect(() => {
    fetchReviews();
  }, [bookId]);

  const handleSubmit = async () => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    if (!rating || !comment.trim()) return;

    setLoading(true);
    try {
      const res = await reviewService.create({
        bookId,
        accountId: accountId!, // chắc chắn đã login
        rating,
        comment,
      });

      if (res.success) {
        setComment("");
        setRating(5);
        fetchReviews();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box mt={5}>
      <Typography variant="h6" mb={2}>
        Bình luận ({reviews.length})
      </Typography>

      {/* FORM BÌNH LUẬN */}
      {isLoggedIn ? (
        <Box mb={3}>
          <Rating
            value={rating}
            onChange={(_, value) => setRating(value)}
          />

          <TextField
            fullWidth
            multiline
            rows={3}
            placeholder="Viết bình luận của bạn..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            sx={{ mt: 1 }}
          />

          <Button
            variant="contained"
            sx={{ mt: 1 }}
            onClick={handleSubmit}
            disabled={loading}
          >
            Gửi bình luận
          </Button>
        </Box>
      ) : (
        <Box
          p={2}
          mb={3}
          bgcolor="#f5f5f5"
          borderRadius={1}
          textAlign="center"
        >
          <Typography>
            Bạn cần đăng nhập để viết bình luận
          </Typography>

          <Button
            variant="outlined"
            sx={{ mt: 1 }}
            onClick={() => navigate("/login")}
          >
            Đăng nhập
          </Button>
        </Box>
      )}

      {/* DANH SÁCH BÌNH LUẬN */}
      {reviews.map((review) => (
        <ReviewItem key={review._id} review={review} />
      ))}
    </Box>
  );
};

export default BookReviewSection;
