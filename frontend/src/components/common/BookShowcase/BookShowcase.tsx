import React, { useState } from "react";
import { Box, Typography, Grid, Button, IconButton } from "@mui/material";
import { ChevronLeft, ChevronRight } from "lucide-react";

import type { Book } from "../../../types/Book";
import BookCard from "../BookCard/BookCard";
import theme from "../../../themes/theme";

interface BookShowcaseProps {
  title?: string;
  books?: Book[];
  onViewMore?: () => void;
}

const BookShowcase: React.FC<BookShowcaseProps> = ({
  title = "SÁCH MỚI LÊN KỆ",
  books = [],
  onViewMore,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const itemsPerPage = 3;

  const maxIndex = Math.max(0, Math.ceil(books.length / itemsPerPage) - 1);

  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));
  };

  const visibleProducts = books.slice(
    currentIndex * itemsPerPage,
    currentIndex * itemsPerPage + itemsPerPage
  );

  console.log("[BookShowcase]", {
    title,
    booksLength: books?.length ?? 0,
    sample: books?.[0],
  });

  return (
    <Box
      borderRadius={1}
      sx={{ width: "100%", backgroundColor: "#fff", overflow: "hidden" }}
    >
      {/* Thanh tiêu đề */}
      <Box
        bgcolor={theme.palette.primary.main}
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: 2.5,
          py: 0.5,
          borderBottom: "1px solid rgba(0,0,0,0.08)",
        }}
      >
        <Typography
          variant="subtitle1"
          fontWeight={700}
          sx={{ fontSize: 16, color: "#fff" }}
        >
          {title}
        </Typography>

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <IconButton
            size="small"
            onClick={handlePrev}
            disabled={currentIndex === 0}
            sx={{
              p: 0.5,
              color: "#fff",
              backgroundColor: "transparent",
              "&:hover": {
                backgroundColor: "transparent",
                textDecoration: "underline",
              },
            }}
          >
            <ChevronLeft size={24} />
          </IconButton>

          <IconButton
            size="small"
            onClick={handleNext}
            disabled={currentIndex === maxIndex}
            sx={{
              p: 0.5,
              color: "#fff",
              backgroundColor: "transparent",
              "&:hover": {
                backgroundColor: "transparent",
                textDecoration: "underline",
              },
            }}
          >
            <ChevronRight size={24} />
          </IconButton>
        </Box>
      </Box>

      {/* Danh sách sản phẩm */}
      <Box sx={{ px: 2.5, pt: 2, pb: 2 }}>
        <Grid container direction="column" spacing={2.5}>
          {visibleProducts.length > 0 ? (
            visibleProducts.map((book) => (
              <Grid key={book._id} size={{ xs: 12 }}>
                <BookCard
                  book={book}
                  onClick={() => console.log("Click", book.title)}
                />
              </Grid>
            ))
          ) : (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ px: 2, py: 4, width: "100%", textAlign: "center" }}
            >
              Hiện chưa có sách nào được thêm.
            </Typography>
          )}
        </Grid>

        {/* Nút Xem thêm */}
        <Box textAlign="center" mt={2.5}>
          <Button
            variant="text"
            size="small"
            sx={{
              color: "primary.main",
              fontSize: 13,
              fontWeight: 600,
              textTransform: "none",
              "&:hover": {
                textDecoration: "underline",
                backgroundColor: "transparent",
              },
            }}
            onClick={onViewMore}
          >
            Xem thêm
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default BookShowcase;
