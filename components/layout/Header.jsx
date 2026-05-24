"use client";

import { AppBar, Toolbar, Typography, Button } from "@mui/material";
import Link from "next/link";

export default function Header({ darkMode }) {
  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: darkMode
          ? "rgba(15, 15, 20, 0.85)"
          : "rgba(255, 255, 255, 0.85)",
        backdropFilter: "blur(12px)",
        borderBottom: darkMode
          ? "1px solid rgba(255,255,255,0.06)"
          : "1px solid rgba(0,0,0,0.06)",
        transition: "all 0.3s ease",
      }}
    >
      <Toolbar sx={{ minHeight: { xs: 56, sm: 64 } }}>
        <Link
          href="/"
          style={{
            textDecoration: "none",
            color: "inherit",
            display: "flex",
            alignItems: "center",
          }}
        >
          <Typography
            variant="h6"
            component="span"
            sx={{
              fontWeight: 700,
              letterSpacing: "-0.02em",
              background: darkMode
                ? "linear-gradient(135deg, #a5b4fc 0%, #818cf8 100%)"
                : "linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            AI Website Builder
          </Typography>
        </Link>
        <span style={{ flex: 1 }} />
        <Button
          color="inherit"
          component={Link}
          href="/"
          sx={{
            opacity: 0.9,
            "&:hover": {
              opacity: 1,
              bgcolor: darkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)",
            },
          }}
        >
          New Project
        </Button>
      </Toolbar>
    </AppBar>
  );
}
