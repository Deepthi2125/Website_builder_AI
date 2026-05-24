"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Box, CircularProgress, Typography, Button } from "@mui/material";
import { supabase } from "@/lib/supabase";
import Workspace from "@/components/Workspace";
import HomeIcon from "@mui/icons-material/Home";
import { useTheme } from "@mui/material/styles";

export default function WorkspacePage() {
  const params = useParams();
  const router = useRouter();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const id = params?.id;
  const [workspace, setWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;

    async function fetchWorkspace() {
      try {
        const { data, error: err } = await supabase
          .from("workspaces")
          .select("*")
          .eq("id", id)
          .single();

        if (err) {
          setError(err.message);
          return;
        }
        setWorkspace(data);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }

    fetchWorkspace();
  }, [id]);

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "calc(100vh - 64px)",
          gap: 2,
        }}
      >
        <CircularProgress size={48} sx={{ color: "primary.main" }} />
        <Typography variant="body1" sx={{ fontWeight: 500 }}>
          Loading workspace...
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Preparing your preview
        </Typography>
      </Box>
    );
  }

  if (error || !workspace) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "calc(100vh - 64px)",
          p: 3,
          textAlign: "center",
        }}
      >
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mb: 2,
            bgcolor: isDark
              ? "rgba(239, 68, 68, 0.15)"
              : "rgba(239, 68, 68, 0.1)",
          }}
        >
          <Typography sx={{ fontSize: 32 }}>!</Typography>
        </Box>
        <Typography variant="h6" gutterBottom>
          Workspace not found
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          {error || "This workspace may have been deleted or doesn't exist."}
        </Typography>
        <Button
          variant="contained"
          startIcon={<HomeIcon />}
          onClick={() => router.push("/")}
        >
          Back to home
        </Button>
      </Box>
    );
  }

  return (
    <Workspace
      workspaceId={workspace.id}
      initialMessages={workspace.messages || []}
      initialFiles={workspace.files || {}}
    />
  );
}
