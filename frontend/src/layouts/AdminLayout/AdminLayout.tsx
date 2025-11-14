import { Box, CssBaseline } from "@mui/material";
import { Outlet } from "react-router-dom";
import Header from "./components/Header/Header.tsx";
import Footer from "./components/Footer/Footer.tsx";

const AdminLayout = () => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        bgcolor: "background.default",
      }}
    >
      <CssBaseline />

      {/* Header */}
      <Header />

      {/* Main content */}
      <Box component="main" sx={{ flex: 1, p: 3 }}>
        <Outlet />
      </Box>

      {/* Footer */}
      <Footer />
    </Box>
  );
};

export default AdminLayout;
