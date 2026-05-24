"use client";

import { useState, useMemo } from "react";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { lightTheme, darkTheme } from "./theme";
import Header from "@/components/layout/Header";
import "./globals.css";

export default function RootLayout({ children }) {
  const [darkMode, setDarkMode] = useState(true);

  const theme = useMemo(() => (darkMode ? darkTheme : lightTheme), [darkMode]);

  return (
    <html lang="en" data-theme={darkMode ? "dark" : "light"}>
      <body>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <Header darkMode={darkMode} />
          <main>{children}</main>
        </ThemeProvider>
      </body>
    </html>
  );
}
