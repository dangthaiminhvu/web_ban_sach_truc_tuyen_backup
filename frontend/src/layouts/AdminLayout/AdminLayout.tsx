import { Box, CssBaseline } from "@mui/material";
import { Outlet } from "react-router-dom";
import { useState } from "react";
import Sidebar from "./components/Sidebar/Sidebar.tsx";
import Header from "./components/Header/Header.tsx";
import Footer from "./components/Footer/Footer.tsx";

const drawerWidth = 240;

const AdminLayout = () => {
  const [open, setOpen] = useState(true);

  const toggleSidebar = () => setOpen((prev) => !prev);

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: "background.default",
      }}
    >
      <CssBaseline />

      {/* Sidebar */}
      <Sidebar open={open} drawerWidth={drawerWidth} />

      {/* Main content area */}
      <Box
        sx={{
          flexGrow: 1,
          // ml: open ? `${drawerWidth}px` : "64px",
          transition: "margin-left 0.3s ease",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <Header onToggleSidebar={toggleSidebar} />

        {/* Content */}
        <Box component="main" sx={{ flex: 1, p: 3 }}>
          <Outlet />
        </Box>

        {/* Footer */}
        <Footer />
      </Box>
    </Box>
  );
};

export default AdminLayout;
