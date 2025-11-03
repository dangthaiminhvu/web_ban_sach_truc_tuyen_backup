import { createTheme } from "@mui/material/styles";

export const lightTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#046D35",
    },
    secondary: {
      main: "#81C784",
    },
    background: {
      default: "#F4F4F4", // Nền mặc định cho toàn bộ trang
      paper: "#FFFFFF", // Nền của thẻ Card, Paper, Dialog...
    },
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily: "'Roboto', sans-serif",
  },
});

export const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#000000",
    },
    secondary: {
      main: "#333333",
    },
    background: {
      default: "#121212", // Nền tối cho dark mode
      paper: "#1E1E1E",
    },
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily: "'Roboto', sans-serif",
  },
});

export default lightTheme;
