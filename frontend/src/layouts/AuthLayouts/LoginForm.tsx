import { useState } from "react";
import {
  Button,
  TextField,
  Typography,
  Paper,
  InputAdornment,
  IconButton,
} from "@mui/material";
import { Eye, EyeOff, LogIn } from "lucide-react";

const LoginForm = () => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Paper
      elevation={3}
      sx={{
        width: "100%",
        maxWidth: 380,
        p: 4,
        borderRadius: 3,
      }}
    >
      <Typography variant="h5" fontWeight="bold" textAlign="center" mb={3}>
        Đăng nhập Admin
      </Typography>

      <TextField
        label="Tên đăng nhập"
        fullWidth
        margin="normal"
        variant="outlined"
      />
      <TextField
        label="Mật khẩu"
        fullWidth
        margin="normal"
        variant="outlined"
        type={showPassword ? "text" : "password"}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={() => setShowPassword((p) => !p)}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      <Button
        fullWidth
        variant="contained"
        color="primary"
        sx={{
          mt: 3,
          py: 1.2,
          borderRadius: 2,
          textTransform: "none",
          fontWeight: "bold",
        }}
        startIcon={<LogIn size={18} />}
      >
        Đăng nhập
      </Button>

      <Typography
        variant="body2"
        color="text.secondary"
        textAlign="center"
        mt={3}
      >
        © {new Date().getFullYear()} - Quản trị hệ thống
      </Typography>
    </Paper>
  );
};

export default LoginForm;
