import { Box, CircularProgress, useTheme } from "@mui/material";
import logoTrang from "../../assets/logo_trang.png";

const SplashScreen = () => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        bgcolor: theme.palette?.primary?.main || "#4CAF50",
        color: "white",
        gap: 3,
      }}
    >
      <Box
        component="img"
        src={logoTrang} // 4. Sử dụng biến đã import
        alt="Logo Mùi Mực"
        sx={{
          width: 600,
          maxWidth: "80%",
          objectFit: "contain",
        }}
      />

      <CircularProgress color="inherit" size={40} thickness={4} />
    </Box>
  );
};

export default SplashScreen;
