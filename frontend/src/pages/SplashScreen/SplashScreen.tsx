import { Box, CircularProgress, Typography } from "@mui/material";

const SplashScreen = () => {
  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        bgcolor: "#4CAF50",
        color: "white",
      }}
    >
      <Typography variant="h4" mb={2}>
        WEB MUA BÁN SÁCH TRỰC TUYẾN
      </Typography>
      <CircularProgress color="inherit" />
    </Box>
  );
};

export default SplashScreen;
