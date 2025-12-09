import { createTheme } from "@mui/material/styles";

declare module "@mui/material/styles" {
  interface Palette {
    green: {
      50: string;
      100: string;
      200: string;
      300: string;
      400: string;
      500: string;
      600: string;
      700: string;
      800: string;
      900: string;
      950: string;
    };
  }

  interface PaletteOptions {
    green?: {
      50?: string;
      100?: string;
      200?: string;
      300?: string;
      400?: string;
      500?: string;
      600?: string;
      700?: string;
      800?: string;
      900?: string;
      950?: string;
    };
  }
}

export const lightTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#059448",
    },
    secondary: {
      main: "#81C784",
    },
    background: {
      default: "#F4F4F4",
      paper: "#FFFFFF",
    },
    green: {
      50: "#E6FEF1",
      100: "#CEFDE4",
      200: "#9DFBC9",
      300: "#6BFAAE",
      400: "#3AF893",
      500: "#09F678",
      600: "#07C560",
      700: "#059448", // Đây là màu main ('''0-0)
      800: "#046D35",
      900: "#023118",
      950: "#012211",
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
