import { Box, Link, Typography } from "@mui/material";
import type { Book } from "../../../types/Book";
import BookCarouselNoTitle from "../BookCarouselNoTitle/BookCarouselNoTitle";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";

interface NewBooksSectionProps {
  title: string;
  imageUrl: string;
  books: Book[];
}

const NewBooksSection: React.FC<NewBooksSectionProps> = ({
  title,
  imageUrl,
  books,
}) => {
  return (
    <Box borderRadius={1} sx={{ width: "100%", overflow: "hidden" }}>
      {/* Phần 1: Phần tiêu đề */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          bgcolor: "white",
          px: 0,
          py: 0,
          mb: 0,
        }}
      >
        <Box
          sx={{
            backgroundColor: "primary.main",
            px: 2,
            py: 0.5,
            borderTopLeftRadius: 8,
            borderTopRightRadius: 12,
            borderBottomLeftRadius: 0,
            borderBottomRightRadius: 0,
            display: "inline-block", // hoặc width: "max-content"
          }}
        >
          <Typography variant="body1" color="white">
            {title}
          </Typography>
        </Box>

        <Link
          href="/products"
          sx={{
            ml: 2,
            color: "primary.main",
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
          }}
        >
          xem tất cả
          <ArrowForwardIosIcon sx={{ fontSize: "0.8em", ml: 0.5 }} />
        </Link>
      </Box>

      {/* Phần 2: Ảnh responsive */}
      <Box sx={{ width: "100%", mt: 0, mb: 0 }}>
        <img
          src={imageUrl}
          alt="Banner sách mới"
          style={{
            width: "100%",
            height: "auto",
            objectFit: "cover",
            display: "block",
          }}
        />
      </Box>

      {/* Phần 3: Carousel */}
      <BookCarouselNoTitle books={books} />
    </Box>
  );
};

export default NewBooksSection;
