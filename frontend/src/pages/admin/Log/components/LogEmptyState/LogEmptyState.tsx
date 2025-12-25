import { Box, Typography } from "@mui/material";

export default function LogEmptyState() {
  return (
    <Box
      sx={{
        color: "#999",
        textAlign: "center",
        mt: 10,
      }}
    >
      <Typography variant="h6">No logs to show</Typography>
      <Typography sx={{ mt: 1 }}>
        New log entries that match your search parameters will appear here.
      </Typography>
    </Box>
  );
}
