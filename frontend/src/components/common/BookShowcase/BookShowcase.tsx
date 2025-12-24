import React, { useState } from "react";
import { Box, Typography, Grid, IconButton } from "@mui/material";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

import type { Book } from "../../../types/Book";
import type { BookTypeTree } from "../../../services/bookTypeService";
import BookCard from "../BookCard/BookCard";
import ViewMoreButton from "../ViewMoreButton/ViewMoreButton";
import theme from "../../../themes/theme";

interface BookShowcaseProps {
  type: BookTypeTree;
  books?: Book[];
}

const BookShowcase: React.FC<BookShowcaseProps> = ({ type, books = [] }) => {
  const navigate = useNavigate();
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
          flexDirection: "column",
          px: 2,
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <Typography
            variant="subtitle1"
            fontWeight={700}
            onClick={() => navigate(`/products/${type?.slug}`)}
            sx={{ fontSize: 15, color: "#fff", cursor: "pointer" }}
          >
            {type?.name}
          </Typography>

          <Box sx={{ color: "#fff", display: "flex" }}>
            <IconButton
              size="small"
              color="inherit"
              onClick={handlePrev}
              disabled={currentIndex === 0}
            >
              <ChevronLeft />
            </IconButton>
            <IconButton
              size="small"
              color="inherit"
              onClick={handleNext}
              disabled={currentIndex === maxIndex}
            >
              <ChevronRight />
            </IconButton>
          </Box>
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
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          <ViewMoreButton onClick={() => navigate(`/products/${type?.slug}`)} />
        </Box>
      </Box>
    </Box>
  );
};

export default BookShowcase;
