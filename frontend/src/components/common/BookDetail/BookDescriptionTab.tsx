// src/components/common/BookDetail/BookDescriptionTab.tsx
import { Box, Tabs, Tab, Typography, TextField, Button, Paper } from "@mui/material";
import { useState } from "react";

type Props = {
  description: string;
};

export default function BookDescriptionTab({ description }: Props) {
  const [tabValue, setTabValue] = useState(0);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<string[]>([]);

  const handleSubmit = () => {
    if (!comment.trim()) return;
    setComments((prev) => [...prev, comment]);
    setComment("");
  };

  return (
    <Paper
  elevation={0}
  sx={{
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    overflow: "hidden",
  }}
>
  {/* Tabs */}
  <Tabs
    value={tabValue}
    onChange={(_, v) => setTabValue(v)}
    centered
    sx={{
      bgcolor: "primary.main",
      borderTopLeftRadius: 12,
      borderTopRightRadius: 12,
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
        "&.Mui-selected": {
          color: "#fff",
        },
      }}
    />

    <Tab
      label="BÌNH LUẬN"
      sx={{
        color: "rgba(255,255,255,0.7)",
        fontWeight: 600,
        minHeight: 48,
        "&.Mui-selected": {
          color: "#fff",
        },
      }}
    />
  </Tabs>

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
      <Box>
        {/* Form nhập bình luận */}
        <Box
          sx={{
            display: "flex",
            gap: 2,
            mb: 4,
            alignItems: "flex-start",
          }}
        >
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Viết bình luận của bạn..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Chia sẻ cảm nhận của bạn về cuốn sách này..."
          />

          <Button
            variant="contained"
            size="large"
            onClick={handleSubmit}
            sx={{ minWidth: 100, alignSelf: "flex-end" }}
          >
            Gửi
          </Button>
        </Box>

        {/* Danh sách bình luận */}
        {comments.length === 0 ? (
          <Typography color="text.secondary" fontStyle="italic">
            Chưa có bình luận nào. Hãy là người đầu tiên!
          </Typography>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            {comments.map((cmt, i) => (
              <Paper
                key={i}
                elevation={1}
                sx={{ p: 3, bgcolor: "#f8fff8" }}
              >
                <Typography variant="body1" sx={{ lineHeight: 1.7 }}>
                  {cmt}
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ mt: 1 }}
                >
                  Khách hàng · Vừa xong
                </Typography>
              </Paper>
            ))}
          </Box>
        )}
      </Box>
    )}
  </Box>
</Paper>

  );
}
