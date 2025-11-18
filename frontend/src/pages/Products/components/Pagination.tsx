import { Box, Button, Typography } from "@mui/material";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  maxVisiblePages?: number; // Số trang tối đa hiển thị (mặc định 3)
  showNextButton?: boolean; // Hiển thị nút "Sau" (mặc định true)
  sx?: object;
};

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  maxVisiblePages = 3,
  showNextButton = true,
  sx,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const defaultSx = {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 1,
    p: "15px",
  };

  const mergedSx = sx ? { ...defaultSx, ...sx } : defaultSx;

  return (
    <Box sx={mergedSx}>
      {Array.from({ length: Math.min(totalPages, maxVisiblePages) }, (_, i) => i + 1).map((pageNum) => (
        <Button
          key={pageNum}
          onClick={() => onPageChange(pageNum)}
          sx={{
            minWidth: "32px",
            height: "32px",
            backgroundColor: currentPage === pageNum ? "primary.main" : "transparent",
            color: currentPage === pageNum ? "#fff" : "text.primary",
            border: currentPage === pageNum ? "none" : "1px solid #ddd",
            borderRadius: "4px",
            fontSize: 14,
            fontWeight: currentPage === pageNum ? 600 : 400,
            "&:hover": {
              backgroundColor: currentPage === pageNum ? "primary.dark" : "rgba(0,0,0,0.04)",
            },
          }}
        >
          {pageNum}
        </Button>
      ))}
      {totalPages > maxVisiblePages && currentPage < totalPages && (
        <>
          {currentPage > maxVisiblePages && <Typography sx={{ px: 1 }}>...</Typography>}
          {showNextButton && (
            <Button
              onClick={() => onPageChange(currentPage + 1)}
              sx={{
                minWidth: "auto",
                height: "32px",
                padding: "0 12px",
                color: "text.primary",
                fontSize: 14,
                textTransform: "none",
                "&:hover": {
                  backgroundColor: "rgba(0,0,0,0.04)",
                },
              }}
            >
              Sau
            </Button>
          )}
        </>
      )}
    </Box>
  );
}

