import Box from "@mui/material/Box";
import { Grid } from "@mui/material";

import BookImageGallery from "./BookImageGallery";
import BookInfoPanel from "./BookInfoPanel";

import type { Book } from "../../../types/Book";

type Props = {
  images: string[];
  book: Book;
};

export default function BookDetailLayout({ images, book }: Props) {
  return (
    <Box
      sx={{
        width: "100%",
        mt: 4,
        mb: 8,
        bgcolor: "white",
        borderRadius: 0,
        boxShadow: "none",
        p: { xs: 2, md: 4 },
      }}
    >
      <Grid container spacing={4}>
        
        {/* LEFT COLUMN – IMAGE GALLERY */}
        <Grid size={{ xs: 12, md: 5 }}>
          <BookImageGallery images={images} />
        </Grid>

        {/* RIGHT COLUMN – BOOK INFO */}
        <Grid size={{ xs: 12, md: 7 }}>
          <BookInfoPanel book={book} />
        </Grid>

      </Grid>
    </Box>
  );
}
