// src/components/common/RelatedProducts.tsx

import { Box, Typography, Grid, Paper } from "@mui/material";
import type { Book } from "../../../types/Book";
import BookCard from "../BookCard/BookCard";

type Props = {
  books: Book[];
  title?: string;
};

export default function RelatedProducts({
  books = [],
  title = "SẢN PHẨM LIÊN QUAN",
}: Props) {
  const displayedBooks = books.slice(0, 8);

  return (
    <Box sx={{ my: { xs: 8, md: 12 } }}>
      <Typography
        variant="h4"
        component="h2"
        fontWeight="bold"
        textAlign="center"
        color="#1b5e20"
        mb={{ xs: 4, md: 6 }}
        sx={{ fontSize: { xs: "1.8rem", md: "2.2rem" } }}
      >
        {title}
      </Typography>

      <Paper
        sx={{
          p: 3,
          border: "1px solid #ddd",
          borderRadius: 0,
          boxShadow: "none",
        }}
      >
        {displayedBooks.length === 0 ? (
          <Box sx={{ py: 4, textAlign: "center" }}>
            <Typography>Hiện chưa có sách nào</Typography>
          </Box>
        ) : (
          <Grid container spacing={{ xs: 2, md: 3 }}>
            {displayedBooks.map((book) => (
              <Grid
                key={book._id}
                size={{
                xs: 6,
                sm: 4,
                md: 3}}
              >
                <BookCard book={book} />
              </Grid>
            ))}
          </Grid>
        )}
      </Paper>
    </Box>
  );
}
