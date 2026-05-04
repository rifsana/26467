import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";
import Navbar from "./components/Navbar";
import AllNotificationsPage from "./pages/AllNotificationsPage";
import PriorityInboxPage from "./pages/PriorityInboxPage";
import { Log } from "./middleware/logger";

const theme = createTheme({
  palette: {
    primary:   { main: "#1565c0" },
    secondary: { main: "#e65100" },
    background: { default: "#f5f7fa" },
  },
  typography: {
    fontFamily: "'Segoe UI', 'Roboto', sans-serif",
  },
});

export default function App() {
  useEffect(() => {
    Log("frontend", "info", "page", "Campus Notifications App initialized");
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/"         element={<AllNotificationsPage />} />
          <Route path="/priority" element={<PriorityInboxPage />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}