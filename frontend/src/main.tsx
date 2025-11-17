import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { lightTheme } from "./themes/theme.ts";
import ErrorBoundary from "./components/common/ErrorBoundary/ErrorBoundary.tsx";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {/* ErrorBoundary để bắt lỗi và hiển thị trang lỗi, có thể bỏ nếu không muốn bắt lỗi */}
    <ErrorBoundary>  
      <ThemeProvider theme={lightTheme}>
        <CssBaseline /> {/* reset CSS mặc định */}
        <App />
      </ThemeProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
