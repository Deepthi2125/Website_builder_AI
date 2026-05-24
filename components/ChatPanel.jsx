"use client";

import { useState, useRef, useEffect } from "react";
import {
  Box,
  TextField,
  IconButton,
  Paper,
  Typography,
  CircularProgress,
  Snackbar,
  Alert,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import PersonIcon from "@mui/icons-material/Person";
import CloseIcon from "@mui/icons-material/Close";
import ReactMarkdown from "react-markdown";
import { useTheme } from "@mui/material/styles";

export default function ChatPanel({
  workspaceId,
  messages,
  files,
  onMessagesChange,
  onFilesChange,
  onClose,
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "error",
  });
  const messagesEndRef = useRef(null);
  const scrollRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const newMessages = [...messages, { role: "user", content: trimmed }];
    onMessagesChange(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId,
          messages: newMessages,
          files,
          userMessage: trimmed,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Chat failed");
      }

      const updatedMessages = [
        ...newMessages,
        { role: "ai", content: data.aiMessage },
      ];
      onMessagesChange(updatedMessages);

      if (data.updatedFiles && Object.keys(data.updatedFiles).length > 0) {
        onFilesChange(data.updatedFiles);
      }
    } catch (err) {
      setSnackbar({ open: true, message: err.message, severity: "error" });
      onMessagesChange(messages);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.default",
      }}
    >
      {onClose && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            p: 1,
            borderBottom: `1px solid ${
              isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"
            }`,
          }}
        >
          <IconButton onClick={onClose} size="small" aria-label="Close chat">
            <CloseIcon />
          </IconButton>
        </Box>
      )}
      <Box
        ref={scrollRef}
        sx={{
          flex: 1,
          overflow: "auto",
          p: 2,
        }}
      >
        {messages.length === 0 ? (
          <Box
            sx={{
              textAlign: "center",
              mt: 4,
              px: 2,
            }}
          >
            <Box
              sx={{
                width: 56,
                height: 56,
                mx: "auto",
                mb: 2,
                borderRadius: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: isDark
                  ? "rgba(129, 140, 248, 0.15)"
                  : "rgba(99, 102, 241, 0.1)",
              }}
            >
              <SmartToyIcon sx={{ fontSize: 28, color: "primary.main" }} />
            </Box>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
              Ask for changes to your code
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ opacity: 0.8 }}
            >
              The AI can update components, add features, or fix bugs.
            </Typography>
          </Box>
        ) : (
          messages.map((msg, i) => (
            <Box
              key={i}
              sx={{
                display: "flex",
                gap: 1.5,
                mb: 2,
                flexDirection: msg.role === "user" ? "row-reverse" : "row",
              }}
            >
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  flexShrink: 0,
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  bgcolor:
                    msg.role === "user"
                      ? isDark
                        ? "rgba(56, 189, 248, 0.2)"
                        : "rgba(14, 165, 233, 0.15)"
                      : isDark
                      ? "rgba(129, 140, 248, 0.2)"
                      : "rgba(99, 102, 241, 0.15)",
                }}
              >
                {msg.role === "user" ? (
                  <PersonIcon sx={{ fontSize: 18, color: "secondary.main" }} />
                ) : (
                  <SmartToyIcon sx={{ fontSize: 18, color: "primary.main" }} />
                )}
              </Box>
              <Paper
                elevation={0}
                sx={{
                  flex: 1,
                  maxWidth: "85%",
                  p: 2,
                  borderRadius: 2,
                  border: `1px solid ${
                    isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"
                  }`,
                  bgcolor:
                    msg.role === "user"
                      ? isDark
                        ? "rgba(56, 189, 248, 0.08)"
                        : "rgba(14, 165, 233, 0.06)"
                      : isDark
                      ? "rgba(129, 140, 248, 0.06)"
                      : "rgba(99, 102, 241, 0.05)",
                  transition: "box-shadow 0.2s ease",
                  "&:hover": {
                    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                  },
                }}
              >
                {msg.role === "ai" ? (
                  <Box
                    sx={{
                      "& p": { m: 0, mb: 0.5 },
                      "& p:last-child": { mb: 0 },
                      "& pre": {
                        overflow: "auto",
                        p: 1.5,
                        borderRadius: 1,
                        bgcolor: isDark
                          ? "rgba(0,0,0,0.2)"
                          : "rgba(0,0,0,0.04)",
                        fontSize: "0.85rem",
                        my: 1,
                      },
                      "& code": {
                        fontFamily: "monospace",
                        fontSize: "0.8em",
                      },
                    }}
                  >
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </Box>
                ) : (
                  <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                    {msg.content}
                  </Typography>
                )}
              </Paper>
            </Box>
          ))
        )}
        {loading && (
          <Box
            sx={{
              display: "flex",
              gap: 1.5,
              alignItems: "center",
              mb: 2,
            }}
          >
            <Box
              sx={{
                width: 36,
                height: 36,
                flexShrink: 0,
                borderRadius: "10px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: isDark
                  ? "rgba(129, 140, 248, 0.2)"
                  : "rgba(99, 102, 241, 0.15)",
              }}
            >
              <CircularProgress size={18} sx={{ color: "primary.main" }} />
            </Box>
            <Paper
              elevation={0}
              sx={{
                p: 1.5,
                borderRadius: 2,
                border: `1px solid ${
                  isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"
                }`,
                bgcolor: isDark
                  ? "rgba(129, 140, 248, 0.06)"
                  : "rgba(99, 102, 241, 0.05)",
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Thinking...
              </Typography>
            </Paper>
          </Box>
        )}
        <div ref={messagesEndRef} />
      </Box>

      <Box
        sx={{
          p: 2,
          borderTop: `1px solid ${
            isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"
          }`,
          bgcolor: isDark ? "rgba(0,0,0,0.2)" : "rgba(0,0,0,0.02)",
        }}
      >
        <TextField
          fullWidth
          multiline
          maxRows={4}
          placeholder="Ask for changes..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          disabled={loading}
          size="small"
          sx={{
            mb: 1,
            "& .MuiOutlinedInput-root": {
              borderRadius: 2,
              bgcolor: "background.paper",
              "&:hover": {
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "primary.main",
                },
              },
            },
          }}
        />
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <IconButton
            color="primary"
            onClick={handleSend}
            disabled={loading || !input.trim()}
            sx={{
              bgcolor: "primary.main",
              color: "primary.contrastText",
              "&:hover": {
                bgcolor: "primary.dark",
                transform: "scale(1.05)",
              },
              "&:disabled": {
                bgcolor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)",
                color: "text.disabled",
              },
              transition: "all 0.2s ease",
            }}
          >
            <SendIcon />
          </IconButton>
        </Box>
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
