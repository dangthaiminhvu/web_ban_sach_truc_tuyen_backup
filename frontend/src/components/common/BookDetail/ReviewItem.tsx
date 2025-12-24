import { Box, Typography, Rating, Divider } from "@mui/material";
import type { Review } from "../../../types/Review";

interface Props {
  review: Review;
}

const ReviewItem = ({ review }: Props) => {
  const renderAccountName = () => {
    if (typeof review.accountId === "object" && review.accountId !== null) {
      return `${review.accountId.firstName} ${review.accountId.lastName}`;
    }
    return "Người dùng";
  };

  return (
    <Box py={2}>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography fontWeight={600}>
          {renderAccountName()}
        </Typography>

        <Rating value={review.rating} readOnly size="small" />
      </Box>

      {review.comment && (
        <Typography mt={1}>
          {review.comment}
        </Typography>
      )}

      <Typography variant="caption" color="text.secondary">
        {new Date(review.createdAt).toLocaleDateString("vi-VN")}
      </Typography>

      <Divider sx={{ mt: 2 }} />
    </Box>
  );
};

export default ReviewItem;
