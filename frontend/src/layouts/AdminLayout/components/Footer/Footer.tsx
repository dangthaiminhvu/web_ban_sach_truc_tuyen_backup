import { Box, Typography } from "@mui/material";

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        textAlign: "center",
        py: 2,
        borderTop: "1px solid",
        borderColor: "divider",
        backgroundColor: "background.paper",
      }}
    >
      <Typography variant="body2" color="text.secondary">
        © {new Date().getFullYear()} - Hệ thống quản trị | All rights reserved.
      </Typography>
    </Box>
  );
};

export default Footer;
