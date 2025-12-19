import { Box } from "@mui/material";

const SplashScreen = () => {
  return (
    <Box
      sx={{
        position: "fixed", // QUAN TRỌNG: Để nó nổi lên trên, không chiếm diện tích layout
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 9999, // Đảm bảo nằm trên cùng của mọi thứ
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        bgcolor: "#4CAF50",
        color: "white",
      }}
    >
      {/* Nội dung Typography và Progress của bạn */}
    </Box>
  );
};
export default SplashScreen;
