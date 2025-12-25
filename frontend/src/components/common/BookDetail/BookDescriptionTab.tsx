// src/components/common/BookDetail/BookDescriptionTab.tsx
import { Box, Tabs, Tab, Typography, Paper } from "@mui/material";
import { useState } from "react";
import BookReviewSection from "./BookReviewSection";

type Props = {
  description: string;
  bookId: string;
  accountId?: string;
};

export default function BookDescriptionTab({
  description,
  bookId,
  accountId,
}: Props) {
  const [tabValue, setTabValue] = useState(0);

  return (
    <Paper
      elevation={0}
      sx={{
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
        overflow: "hidden",
      }}
    >
      {/* ===== TABS ===== */}
      <Tabs
        value={tabValue}
        onChange={(_, v) => setTabValue(v)}
        centered
        sx={{
          bgcolor: "primary.main",
          minHeight: 48,
          "& .MuiTabs-indicator": {
            height: 3,
            bgcolor: "#fff",
            borderRadius: 2,
          },
        }}
      >
        <Tab
          label="MÔ TẢ"
          sx={{
            color: "rgba(255,255,255,0.7)",
            fontWeight: 600,
            minHeight: 48,
            "&.Mui-selected": { color: "#fff" },
          }}
        />
        <Tab
          label="BÌNH LUẬN"
          sx={{
            color: "rgba(255,255,255,0.7)",
            fontWeight: 600,
            minHeight: 48,
            "&.Mui-selected": { color: "#fff" },
          }}
        />
      </Tabs>

      {/* ===== CONTENT ===== */}
      <Box sx={{ p: 4 }}>
        {/* TAB MÔ TẢ */}
        {tabValue === 0 && (
          <Box>
            <Typography variant="h5" fontWeight="bold" mb={3}>
              Mô tả sản phẩm
            </Typography>

            <Typography sx={{ lineHeight: 2, whiteSpace: "pre-line" }}>
              {description}
            </Typography>
          </Box>
        )}

        {/* TAB BÌNH LUẬN */}
        {tabValue === 1 && (
          <BookReviewSection
            bookId={bookId}
            accountId={accountId}
          />
        )}
      </Box>
    </Paper>
  );
}
