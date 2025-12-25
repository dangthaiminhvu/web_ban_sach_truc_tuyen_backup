import { Box, Typography, Grid, IconButton } from "@mui/material";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import type { Book } from "../../../types/Book";
import BookCard from "../BookCard/BookCard";
import ViewMoreButton from "../ViewMoreButton/ViewMoreButton";
import theme from "../../../themes/theme";

interface SimpleBookShowcaseProps {
  title: string;
  books?: Book[];
  viewAllPath?: string; // link "Xem tất cả"
}

const SimpleBookShowcase = ({
  title,
  books = [],
  viewAllPath = "/products",
}: SimpleBookShowcaseProps) => {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const itemsPerPage = 3;

  const maxIndex = Math.max(0, Math.ceil(books.length / itemsPerPage) - 1);

  const visibleBooks = books.slice(
    currentIndex * itemsPerPage,
    currentIndex * itemsPerPage + itemsPerPage
  );

  return (
    <Box borderRadius={1} sx={{ backgroundColor: "#fff", overflow: "hidden" }}>
      {/* ===== HEADER ===== */}
      <Box
        bgcolor={theme.palette.primary.main}
        sx={{ px: 2, py: 1 }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography
            fontWeight={700}
            sx={{ fontSize: 15, color: "#fff" }}
          >
            {title}
          </Typography>

          <Box sx={{ color: "#fff" }}>
            <IconButton
              size="small"
              color="inherit"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(i - 1, 0))}
            >
              <ChevronLeft />
            </IconButton>
            <IconButton
              size="small"
              color="inherit"
              disabled={currentIndex === maxIndex}
              onClick={() => setCurrentIndex((i) => Math.min(i + 1, maxIndex))}
            >
              <ChevronRight />
            </IconButton>
          </Box>
        </Box>
      </Box>

      {/* ===== LIST ===== */}
      <Box sx={{ px: 2.5, pt: 2, pb: 2 }}>
        <Grid container direction="column" spacing={2.5}>
          {visibleBooks.length > 0 ? (
            visibleBooks.map((book) => (
              <Grid key={book._id}>
                <BookCard book={book} />
              </Grid>
            ))
          ) : (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ py: 4, textAlign: "center" }}
            >
              Hiện chưa có sách nào.
            </Typography>
          )}
        </Grid>

        {/* ===== VIEW MORE ===== */}
        <Box display="flex" justifyContent="center">
          <ViewMoreButton onClick={() => navigate(viewAllPath)} />
        </Box>
      </Box>
    </Box>
  );
};

export default SimpleBookShowcase;
