// src/components/common/BookDetail/BookDescriptionLayout.tsx

import { Grid, Box } from "@mui/material";
import BookDescriptionTab from "./BookDescriptionTab";
import type { Book } from "../../../types/Book";
import SimpleBookShowcase from "../SimpleBookShowcase/SimpleBookShowcase";

type Props = {
  book: Book;
  bestSellingBooks?: Book[];
  accountId?: string;

};

export default function BookDescriptionLayout({
  book,
  bestSellingBooks = [],
  accountId
}: Props) {
  return (

    <Box sx={{ mt: { xs: 4, md: 6 } }}>

      <Grid container spacing={{ xs: 3, md: 4 }} alignItems="flex-start">
        {/* =========================
            CỘT TRÁI: MÔ TẢ + BÌNH LUẬN
        ========================= */}
        <Grid size={{ xs: 12, md: 8 }}>
          <BookDescriptionTab
            description={book.description ?? ""}
            bookId={book._id}
            accountId={accountId}
          />
        </Grid>

        {/* =========================
            CỘT PHẢI: SÁCH BÁN CHẠY
        ========================= */}
        <Grid size={{ xs: 12, md: 4 }}>
          {bestSellingBooks.length > 0 && (
            <Box
              sx={{
                position: { md: "sticky" },
                top: { md: 100 },
                maxWidth: 320,
                mx: "auto",
              }}
            >
              <SimpleBookShowcase
                title="SÁCH BÁN CHẠY"
                books={bestSellingBooks}
              />
            </Box>
          )}
        </Grid>
      </Grid>
    </Box>
  );
}
