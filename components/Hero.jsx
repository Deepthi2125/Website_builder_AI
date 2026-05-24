"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Typography,
  TextField,
  Button,
  Chip,
  Stack,
  CircularProgress,
  Snackbar,
  Alert,
} from "@mui/material";
import RocketLaunchIcon from "@mui/icons-material/RocketLaunch";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import { useTheme } from "@mui/material/styles";

const SUGGESTIONS = [
  "Create a Todo App",
  "Landing page for a SaaS product",
  "Recipe finder with search",
  "Portfolio website",
  "Weather dashboard",
];

export default function Hero() {
  const router = useRouter();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [enhancing, setEnhancing] = useState(false);
  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const handleEnhance = async () => {
    const trimmed = prompt.trim();
    if (!trimmed || enhancing) return;

    setEnhancing(true);
    try {
      const res = await fetch("/api/enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Enhance failed");
      setPrompt(data.enhanced);
      setSnackbar({
        open: true,
        message: "Prompt enhanced",
        severity: "success",
      });
    } catch (err) {
      setSnackbar({ open: true, message: err.message, severity: "error" });
    } finally {
      setEnhancing(false);
    }
  };

  const handleGenerate = async () => {
    const trimmed = prompt.trim();
    if (!trimmed) {
      setSnackbar({
        open: true,
        message: "Please enter a description",
        severity: "warning",
      });
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/gen-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmed }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to generate");
      }

      router.push(`/workspace/${data.id}`);
    } catch (err) {
      setError(err.message);
      setSnackbar({ open: true, message: err.message, severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "calc(100vh - 64px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        p: 3,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background gradient orbs */}
      <Box
        sx={{
          position: "absolute",
          top: "-20%",
          left: "-10%",
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: isDark
            ? "radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(99, 102, 241, 0.12) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />
      <Box
        sx={{
          position: "absolute",
          bottom: "-10%",
          right: "-10%",
          width: 350,
          height: 350,
          borderRadius: "50%",
          background: isDark
            ? "radial-gradient(circle, rgba(14, 165, 233, 0.1) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(14, 165, 233, 0.08) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Full-screen loading overlay when generating */}
      {loading && (
        <Box
          sx={{
            position: "fixed",
            inset: 0,
            zIndex: 1300,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: isDark ? "rgba(15, 15, 20, 0.92)" : "rgba(250, 250, 254, 0.92)",
            backdropFilter: "blur(8px)",
          }}
        >
          <CircularProgress size={56} sx={{ color: "primary.main", mb: 2 }} />
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
            Generating your website...
          </Typography>
          <Typography variant="body2" color="text.secondary">
            This may take 30–60 seconds
          </Typography>
        </Box>
      )}

      <Box sx={{ maxWidth: 640, mx: "auto", position: "relative", zIndex: 1 }}>
        {/* Badge */}
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0.5,
            px: 2,
            py: 0.75,
            mb: 3,
            borderRadius: 20,
            bgcolor: isDark
              ? "rgba(129, 140, 248, 0.15)"
              : "rgba(99, 102, 241, 0.1)",
            border: `1px solid ${
              isDark ? "rgba(129, 140, 248, 0.3)" : "rgba(99, 102, 241, 0.2)"
            }`,
          }}
        >
          <AutoAwesomeIcon sx={{ fontSize: 16, color: "primary.main" }} />
          <Typography
            variant="caption"
            sx={{ fontWeight: 600, color: "primary.main" }}
          >
            Powered by AI
          </Typography>
        </Box>

        <Typography
          variant="h3"
          component="h1"
          gutterBottom
          textAlign="center"
          sx={{
            fontWeight: 700,
            letterSpacing: "-0.03em",
            lineHeight: 1.2,
            mb: 2,
            background: isDark
              ? "linear-gradient(135deg, #fff 0%, #e2e8f0 100%)"
              : "linear-gradient(135deg, #1e293b 0%, #334155 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Build websites with AI
        </Typography>
        <Typography
          variant="body1"
          color="text.secondary"
          sx={{
            mb: 4,
            textAlign: "center",
            maxWidth: 480,
            mx: "auto",
            lineHeight: 1.7,
          }}
        >
          Describe your idea in natural language and get a live React app in
          seconds. Edit, preview, and export — all in the browser.
        </Typography>

        <TextField
          fullWidth
          multiline
          rows={4}
          placeholder="e.g. I want a simple app where I can add tasks and mark them done when I'm finished..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={loading}
          sx={{
            mb: 2,
            "& .MuiOutlinedInput-root": {
              bgcolor: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
            },
          }}
        />

        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 3 }}>
          <Button
            variant="outlined"
            onClick={handleEnhance}
            disabled={loading || enhancing || !prompt.trim()}
            startIcon={
              enhancing ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <AutoAwesomeIcon />
              )
            }
          >
            {enhancing ? "Enhancing..." : "Enhance prompt"}
          </Button>
          <Button
            variant="contained"
            size="large"
            onClick={handleGenerate}
            disabled={loading}
            startIcon={
              loading ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <RocketLaunchIcon />
              )
            }
            sx={{ minWidth: 200, px: 3 }}
          >
            {loading ? "Generating..." : "Generate Website"}
          </Button>
        </Box>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 1.5, textAlign: "center" }}
        >
          Or try a suggestion:
        </Typography>
        <Stack direction="row" flexWrap="wrap" gap={1} justifyContent="center">
          {SUGGESTIONS.map((s) => (
            <Chip
              key={s}
              label={s}
              onClick={() => setPrompt(s)}
              disabled={loading}
              variant="outlined"
              sx={{
                borderColor: isDark
                  ? "rgba(255,255,255,0.12)"
                  : "rgba(0,0,0,0.12)",
                "&:hover": {
                  borderColor: "primary.main",
                  bgcolor: isDark
                    ? "rgba(129, 140, 248, 0.08)"
                    : "rgba(99, 102, 241, 0.06)",
                },
              }}
            />
          ))}
        </Stack>
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((p) => ({ ...p, open: false }))}
          variant="filled"
          sx={{ borderRadius: 2 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
