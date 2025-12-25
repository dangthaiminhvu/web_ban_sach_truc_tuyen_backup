import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { lightTheme } from "./themes/theme.ts";
import ErrorBoundary from "./components/common/ErrorBoundary/ErrorBoundary.tsx";
import { NotificationProvider } from "./components/common/NotificationModal/NotificationProvider.tsx";
import { SplashProvider } from "./contexts/SplashContext.tsx";

import { BrowserRouter } from "react-router-dom";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <ThemeProvider theme={lightTheme}>
        <CssBaseline />
        <BrowserRouter>
          <NotificationProvider>
            <SplashProvider>
              <App />
            </SplashProvider>
          </NotificationProvider>
        </BrowserRouter>
      </ThemeProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
