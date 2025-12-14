// src/components/common/BookDetail/BookDescriptionLayout.tsx

import { Grid, Box } from "@mui/material";
import BookDescriptionTab from "./BookDescriptionTab";
import BookShowcase from "../BookShowcase/BookShowcase";
import type { Book } from "../../../types/Book";

type Props = {
  book: Book;
  bestSellingBooks?: Book[];
};

export default function BookDescriptionLayout({
  book,
  bestSellingBooks = [],
}: Props) {
  return (
    <Box sx={{ mt: { xs: 4, md: 6 } }}>
      <Grid container spacing={{ xs: 3, md: 4 }} alignItems="flex-start">
        {/* =========================
            CỘT TRÁI: MÔ TẢ + BÌNH LUẬN
        ========================= */}
        <Grid size={{ xs: 12, md: 8 }}>
          <BookDescriptionTab description={book.description ?? ""} />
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
              <BookShowcase
                title="SÁCH BÁN CHẠY"
                books={bestSellingBooks}
                onViewMore={() => console.log("Xem thêm sách bán chạy")}
              />
            </Box>
          )}
        </Grid>
      </Grid>
    </Box>
  );
}
