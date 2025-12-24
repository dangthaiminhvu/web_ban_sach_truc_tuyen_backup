import {
  Box,
  Typography,
  Rating,
  Avatar,
  Stack,
  useTheme,
} from "@mui/material";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import type { Review } from "../../../types/Review";

interface Props {
  review: Review;
}

const ReviewItem = ({ review }: Props) => {
  const theme = useTheme();
  const account =
    typeof review.accountId === "object" ? review.accountId : null;

  const displayName = account
    ? `${account.firstName} ${account.lastName}`
    : "Người dùng";
  const username = account?.username ? `@${account.username}` : "";

  const getSafeAvatar = (url?: string) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    // Nếu là đường dẫn tương đối (ví dụ /uploads/...), ta ép nó về gốc (/)
    // để tránh bị cộng dồn vào URL của trang sản phẩm
    return url.startsWith("/") ? url : `/${url}`;
  };

  return (
    <Box
      py={3}
      sx={{
        transition: "all 300ms ease",
        borderBottom: `1px solid ${theme.palette.divider}`,
        "&:hover": {
          bgcolor: "rgba(0,0,0,0.01)",
          // Chỉ scale nhẹ cái frame và đổi màu border
          "& .avatar-frame": {
            borderColor: theme.palette.primary.main,
            boxShadow: `0 0 0 2px ${theme.palette.primary.main}`, // Dùng shadow thay cho scale mạnh để tránh lệch
          },
        },
      }}
    >
      <Stack direction="row" spacing={3} alignItems="flex-start">
        {/* Avatar Frame - Đã tối ưu để không bị lệch */}
        <Box
          className="avatar-frame"
          sx={{
            width: 52,
            height: 52,
            minWidth: 52, // Cố định chiều rộng để không bị đẩy khi text quá dài
            borderRadius: "50%",
            border: `2px solid ${theme.palette.grey[200]}`,
            padding: "2px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 300ms cubic-bezier(0.4, 0, 0.2, 1)",
            bgcolor: "white",
          }}
        >
          <Avatar
            src={getSafeAvatar(account?.avatarUrl)}
            alt={account?.username}
            sx={{
              width: "100%",
              height: "100%",
              fontSize: "1.2rem",
              fontWeight: 700,
              bgcolor: theme.palette.primary.light,
              color: theme.palette.primary.contrastText,
            }}
          >
            {account?.firstName?.charAt(0).toUpperCase()}
          </Avatar>
        </Box>

        <Box flex={1} sx={{ minWidth: 0 }}>
          {/* minWidth: 0 giúp xử lý text-overflow nếu cần */}
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="flex-start"
          >
            <Box>
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Typography
                  variant="subtitle1"
                  fontWeight={700}
                  color="text.primary"
                >
                  {displayName}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: "text.secondary",
                    fontWeight: 600,
                    borderRadius: "4px",
                    fontSize: "0.7rem",
                    letterSpacing: 0.5,
                  }}
                >
                  {username}
                </Typography>
              </Stack>

              <Typography
                variant="caption"
                color="text.disabled"
                sx={{ mt: 0.5, display: "block" }}
              >
                {review.createdAt
                  ? format(
                      new Date(review.createdAt),
                      "dd/MM/yyyy 'lúc' HH:mm",
                      { locale: vi }
                    )
                  : "N/A"}
              </Typography>
            </Box>

            <Rating
              value={review.rating}
              readOnly
              size="small"
              precision={0.5}
              sx={{ color: theme.palette.warning.main }}
            />
          </Box>
          {/* Comment Bubble */}
          <Box
            sx={{
              mt: 2,
              p: 2,
              bgcolor: theme.palette.grey[50],
              borderRadius: "4px",
              borderLeft: `4px solid ${theme.palette.primary.main}`,
              position: "relative",
              transition: "transform 0.2s ease",
              "&:hover": {
                bgcolor: theme.palette.grey[100],
              },
            }}
          >
            <Typography
              variant="body2"
              sx={{
                lineHeight: 1.8,
                color: "text.primary",
                whiteSpace: "pre-line",
              }}
            >
              {review.comment || "Người dùng không để lại bình luận."}
            </Typography>
          </Box>
        </Box>
      </Stack>
    </Box>
  );
};

export default ReviewItem;
