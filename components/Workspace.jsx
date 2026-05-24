"use client";

import { useState, useCallback } from "react";
import {
  Box,
  useMediaQuery,
  useTheme,
  Drawer,
  IconButton,
} from "@mui/material";
import ChatIcon from "@mui/icons-material/Chat";
import CloseIcon from "@mui/icons-material/Close";
import ChatPanel from "./ChatPanel";
import CodePanel from "./CodePanel";

export default function Workspace({
  workspaceId,
  initialMessages,
  initialFiles,
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [messages, setMessages] = useState(initialMessages);
  const [files, setFiles] = useState(initialFiles);
  const [chatOpen, setChatOpen] = useState(false);

  const onMessagesChange = useCallback((newMessages) => {
    setMessages(newMessages);
  }, []);

  const onFilesChange = useCallback((newFiles) => {
    setFiles(newFiles);
  }, []);

  const chatDrawer = (
    <Box sx={{ width: { xs: "100%", sm: 380 }, height: "100%" }}>
      <ChatPanel
        workspaceId={workspaceId}
        messages={messages}
        files={files}
        onMessagesChange={onMessagesChange}
        onFilesChange={onFilesChange}
        onClose={() => setChatOpen(false)}
      />
    </Box>
  );

  return (
    <Box
      sx={{
        height: "calc(100vh - 64px)",
        overflow: "hidden",
        bgcolor: "background.default",
        position: "relative",
      }}
    >
      {/* Full screen preview */}
      <CodePanel
        files={files}
        onFilesChange={onFilesChange}
        workspaceId={workspaceId}
        fullScreen
        onChatClick={() => setChatOpen(true)}
      />

      {/* Floating Chat button */}
      <IconButton
        onClick={() => setChatOpen(true)}
        sx={{
          position: "fixed",
          bottom: 24,
          right: 24,
          width: 56,
          height: 56,
          bgcolor: "primary.main",
          color: "primary.contrastText",
          boxShadow: "0 4px 20px rgba(99, 102, 241, 0.4)",
          "&:hover": {
            bgcolor: "primary.dark",
            transform: "scale(1.05)",
            boxShadow: "0 6px 28px rgba(99, 102, 241, 0.5)",
          },
          zIndex: 1000,
          transition: "all 0.2s ease",
        }}
        aria-label="Open chat"
      >
        <ChatIcon />
      </IconButton>

      {/* Chat drawer */}
      <Drawer
        anchor="right"
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        PaperProps={{
          sx: {
            width: { xs: "100%", sm: 400 },
            maxWidth: "100%",
            borderLeft: `1px solid ${
              isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)"
            }`,
          },
        }}
      >
        {chatDrawer}
      </Drawer>
    </Box>
  );
}
