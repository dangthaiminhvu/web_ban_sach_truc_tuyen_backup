import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { lightTheme } from "./themes/theme.ts";
import ErrorBoundary from "./components/common/ErrorBoundary/ErrorBoundary.tsx";
import { NotificationProvider } from "./components/common/NotificationModal/NotificationProvider.tsx";
import { SplashProvider } from "./contexts/SplashContext.tsx";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <ThemeProvider theme={lightTheme}>
        <CssBaseline />
        <NotificationProvider>
          <SplashProvider>
            <App />
          </SplashProvider>
        </NotificationProvider>
      </ThemeProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
