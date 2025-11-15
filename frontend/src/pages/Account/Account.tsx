import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Avatar,
  Paper,
} from "@mui/material";

export default function Account() {
  const { user, isLoggedIn, loading, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !isLoggedIn) navigate("/login");
  }, [loading, isLoggedIn, navigate]);

  if (loading)
    return (
      <Box sx={{ textAlign: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );

  if (!isLoggedIn) return null;

  return (
    <Box
      sx={{
        maxWidth: 500,
        mx: "auto",
        mt: 8,
        p: 4,
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 4,
          borderRadius: 3,
          textAlign: "center",
        }}
      >
        <Avatar
          src={user?.avatarUrl}
          sx={{ width: 80, height: 80, mx: "auto", mb: 2 }}
        >
          {user?.firstName?.[0] || user?.username[0]}
        </Avatar>

        <Typography variant="h6" gutterBottom>
          {user?.firstName} {user?.lastName}
        </Typography>
        <Typography color="text.secondary" gutterBottom>
          {user?.username} ({user?.email})
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Vai trò: {user?.role?.name || "Không xác định"}
        </Typography>

        <Button
          variant="contained"
          color="error"
          fullWidth
          onClick={() => {
            logout();
            navigate("/login");
          }}
        >
          Đăng xuất
        </Button>
      </Paper>
    </Box>
  );
}
