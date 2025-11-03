import React from "react";
import { Box, Typography, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

const Forbidden: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        p: 2,
      }}
    >
      <Typography variant="h1" color="error" sx={{ fontSize: 100, mb: 2 }}>
        403
      </Typography>
      <Typography variant="h4" sx={{ mb: 1 }}>
        Không có quyền truy cập
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Bạn không đủ quyền để xem trang này.
      </Typography>
      <Button variant="contained" color="primary" onClick={() => navigate(-1)}>
        Quay lại
      </Button>
    </Box>
  );
};

export default Forbidden;
