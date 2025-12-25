import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Typography,
  useTheme,
} from "@mui/material";
import HoverCardContainer from "../HoverCardContainer/HoverCardContainer";
import { Calendar } from "lucide-react";
import { Link } from "react-router-dom";

/**
 * PostCard Component
 * ------------------
 * Hiển thị một bài viết dạng thẻ (card) gồm:
 * - Hình ảnh phía trên
 * - Tiêu đề rút gọn (2 dòng)
 * - Tác giả
 * - Nội dung rút gọn (3 dòng)
 * - Ngày đăng
 *
 * Component tự động áp dụng hiệu ứng hover thông qua HoverCardContainer:
 * - Khi hover, toàn bộ card sẽ "nhấn xuống" và lệch sang trái (hiệu ứng 3D nhẹ)
 *
 * Props có thể truyền vào để tùy chỉnh:
 * - imageUrl?: string
 *     URL hình ảnh hiển thị phía trên (mặc định: placeholder)
 * - title?: string
 *     Tiêu đề bài viết (mặc định: "(không có)")
 * - author?: string
 *     Tên người đăng (mặc định: "(không có)")
 * - content?: string
 *     Nội dung rút gọn (mặc định: "(không có)")
 * - date?: string
 *     Ngày đăng (mặc định: "(không có)")
 *
 * (Tùy chọn) Màu sắc từng phần tử:
 * - dividerColor?: string
 *     Màu divider giữa tác giả và nội dung (mặc định: theme.palette.divider hoặc "#e0e0e0")
 * - titleColor?: string
 *     Màu chữ tiêu đề (mặc định: theme.palette.text.primary)
 * - authorColor?: string
 *     Màu chữ tác giả (mặc định: theme.palette.text.secondary)
 * - contentColor?: string
 *     Màu chữ nội dung (mặc định: theme.palette.text.primary)
 * - dateColor?: string
 *     Màu chữ ngày đăng (mặc định: theme.palette.primary.main)
 *
 * Lưu ý:
 * - Component sẽ tự động lấy theme hiện tại thông qua `useTheme()` nếu không truyền màu.
 * - Các màu truyền vào sẽ override màu mặc định theo theme.
 */

interface PostCardProps {
  slug?: string;
  imageUrl?: string;
  title?: string;
  author?: string;
  content?: string;
  date?: string;
  dividerColor?: string;
  titleColor?: string;
  authorColor?: string;
  contentColor?: string;
  dateColor?: string;
  foregroundColor?: string;
  backgroundColor?: string;
  offsetX?: number;
  offsetY?: number;
  hoverDuration?: string;
  hoverEasing?: string;
}

const PostCard: React.FC<PostCardProps> = ({
  slug,
  imageUrl = "https://via.placeholder.com/300x200?text=Default+Image",
  title = "(không có)",
  author = "(không có)",
  content = "(không có)",
  date = "(không có)",
  dividerColor,
  titleColor,
  authorColor,
  contentColor,
  dateColor,
  foregroundColor,
  backgroundColor,
  offsetX,
  offsetY,
  hoverDuration,
  hoverEasing,
}) => {
  const theme = useTheme();

  // Lấy màu thực tế: dùng props nếu có, nếu không dùng theme
  const actualDividerColor = dividerColor ?? theme.palette.divider ?? "#e0e0e0";
  const actualTitleColor = titleColor ?? theme.palette.text.primary;
  const actualAuthorColor = authorColor ?? theme.palette.text.secondary;
  const actualContentColor = contentColor ?? "#6e6e6e";
  const actualDateColor = dateColor ?? theme.palette.primary.main;

  const sanitizedContent = removeEmptyLines(content);
  function removeEmptyLines(html: string) {
    return html
      .split(/\n/) // tách theo dòng
      .filter((line) => line.trim() !== "") // giữ những dòng có chữ
      .join("\n");
  }

  return (
    <HoverCardContainer
      foregroundColor={foregroundColor}
      backgroundColor={backgroundColor}
      offsetX={offsetX}
      offsetY={offsetY}
      hoverDuration={hoverDuration}
      hoverEasing={hoverEasing}
    >
      <Link to={`/article/${slug}`} style={{ textDecoration: "none" }}>
        <Card
          sx={{
            width: "100%",
            maxWidth: "100%",
            borderRadius: 0,
            boxShadow: "none",
          }}
        >
          <CardContent
            sx={{
              padding: "8px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            <CardMedia
              component="img"
              image={imageUrl}
              alt={title}
              sx={{
                width: "100%",
                height: "auto",
                objectFit: "cover",
                aspectRatio: "3/2",
                backgroundColor: "#f0f0f0",
              }}
            />

            <Typography
              variant="h6"
              sx={{
                fontWeight: "bold",
                lineHeight: 1.2,
                minHeight: "calc(1.2em * 2)",
                color: actualTitleColor,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {title}
            </Typography>

            <Typography
              variant="body2"
              sx={{
                fontStyle: "italic",
                color: actualAuthorColor,
                minHeight: "1.5em",
                lineHeight: 1.5,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              Đăng bởi: {author}
            </Typography>

            <Box
              sx={{
                width: "100%",
                height: "1px",
                backgroundColor: actualDividerColor,
                my: 1,
              }}
            />

            <Box
              sx={{
                color: actualContentColor,
                display: "-webkit-box",
                WebkitLineClamp: 3,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                textOverflow: "ellipsis",
                lineHeight: 1.4,
                minHeight: `calc(1.4em * 3)`,
                "& *": {
                  fontSize: "0.95rem !important",
                  lineHeight: "1.4 !important",
                  color: actualContentColor + " !important",
                  fontWeight: "normal !important",
                  fontStyle: "normal !important",
                  textDecoration: "none !important",
                  textTransform: "none !important",
                  margin: 0,
                  padding: 0,
                },
                "& img": {
                  display: "none !important",
                },
              }}
              dangerouslySetInnerHTML={{ __html: sanitizedContent }}
            />

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                marginTop: "auto",
              }}
            >
              <Calendar strokeWidth={1} size={16} color={actualDateColor} />
              <Typography variant="caption" sx={{ color: actualDateColor }}>
                {date}
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Link>
    </HoverCardContainer>
  );
};

export default PostCard;
