import { Button, Typography, Box } from "@mui/material";
import { useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <Box textAlign="center" mt={10}>
      <Typography variant="h3" gutterBottom>
        404 - Trang không tồn tại
      </Typography>
      <Typography variant="body1" mb={3}>
        Có vẻ như bạn đã truy cập vào một liên kết không hợp lệ.
      </Typography>
      <Button variant="contained" color="primary" onClick={() => navigate("/")}>
        Quay lại trang chủ
      </Button>
    </Box>
  );
};

export default NotFound;
