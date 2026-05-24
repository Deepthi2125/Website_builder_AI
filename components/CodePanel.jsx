"use client";

import { useState, useEffect } from "react";
import { useMemo } from "react";
import { createPortal } from "react-dom";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import {
  SandpackProvider,
  SandpackPreview,
  OpenInCodeSandboxButton,
  useSandpackPreviewProgress,
  useSandpack,
} from "@codesandbox/sandpack-react";
import DownloadIcon from "@mui/icons-material/Download";
import JSZip from "jszip";
import { useTheme } from "@mui/material/styles";

const BASE_STYLES = `* { margin: 0; padding: 0; box-sizing: border-box; }
body {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  -webkit-font-smoothing: antialiased;
  color: #1f2937;
  line-height: 1.6;
  background: #f8fafc;
}
h1 { font-size: 1.875rem; font-weight: 700; margin-bottom: 0.5rem; color: #111827; }
h2 { font-size: 1.5rem; font-weight: 600; margin-bottom: 0.5rem; color: #111827; }
h3 { font-size: 1.25rem; font-weight: 600; margin-bottom: 0.25rem; color: #374151; }
p { margin-bottom: 0.75rem; color: #4b5563; }
a { color: #4f46e5; text-decoration: none; }
a:hover { text-decoration: underline; }
.hero { background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); color: white; padding: 4rem 1.5rem; text-align: center; }
.section { padding: 3rem 1.5rem; max-width: 1200px; margin: 0 auto; }
.btn { display: inline-block; padding: 0.75rem 1.5rem; background: #4f46e5; color: white; border-radius: 0.5rem; font-weight: 600; border: none; cursor: pointer; transition: all 0.2s; }
.btn:hover { background: #4338ca; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(79,70,229,0.4); }
.card { background: white; border-radius: 0.75rem; padding: 1.5rem; box-shadow: 0 1px 3px rgba(0,0,0,0.1); border: 1px solid #e5e7eb; }
`;

const DEFAULT_FILES = {
  "/App.js": {
    code: `export default function App() {
  return (
    <div style={{ padding: 20, fontFamily: 'sans-serif' }}>
      <h1>Hello, World!</h1>
      <p>Edit this file to get started.</p>
    </div>
  );
}`,
  },
  "/styles.css": { code: BASE_STYLES },
  "/index.css": { code: BASE_STYLES },
};

function toSandpackFiles(files) {
  if (!files || Object.keys(files).length === 0) {
    return DEFAULT_FILES;
  }
  const result = {};
  for (const [path, content] of Object.entries(files)) {
    if (typeof content === "string") {
      result[path] = { code: content };
    } else if (content && typeof content.code === "string") {
      result[path] = content;
    }
  }
  // Sandpack react template imports ./styles.css - ensure both exist for compatibility
  const indexCss = result["/index.css"]?.code;
  const stylesContent = result["/styles.css"]?.code || indexCss || BASE_STYLES;
  result["/styles.css"] = { code: stylesContent };
  result["/index.css"] = { code: stylesContent };

  return result;
}

function PreviewWithLoader() {
  const { sandpack } = useSandpack();
  const progress = useSandpackPreviewProgress();
  const [showLoader, setShowLoader] = useState(true);
  const [slowLoad, setSlowLoad] = useState(false);

  const isReady = sandpack?.status === "running";
  const isTimeout = sandpack?.status === "timeout";

  useEffect(() => {
    if (isReady) {
      const t = setTimeout(() => setShowLoader(false), 300);
      return () => clearTimeout(t);
    }
    setShowLoader(true);
  }, [isReady]);

  useEffect(() => {
    const t = setTimeout(() => setSlowLoad(true), 15000);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <Box
        className="code-panel-preview"
        sx={{ position: "relative", height: "100%", width: "100%" }}
      >
        <SandpackPreview
          style={{
            height: "100%",
            minHeight: "calc(100vh - 64px)",
          }}
          showOpenInCodeSandbox={false}
          showRefreshButton={false}
          showRestartButton={false}
        />
      </Box>
      {showLoader &&
        typeof document !== "undefined" &&
        createPortal(
          <Box
            sx={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 99999,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#0f0f14",
              color: "#e2e8f0",
            }}
          >
            <CircularProgress size={56} sx={{ color: "#818cf8", mb: 2 }} />
            <Typography
              sx={{
                fontWeight: 500,
                mb: 0.5,
                color: "#e2e8f0",
                fontSize: "1rem",
              }}
            >
              {isTimeout
                ? "Connection timed out"
                : progress || "Building your project..."}
            </Typography>
            <Typography
              sx={{
                color: "#94a3b8",
                fontSize: "0.875rem",
              }}
            >
              {isTimeout
                ? "Refresh the page to try again."
                : slowLoad
                ? "This is taking longer than usual. Please wait..."
                : "Preparing your preview..."}
            </Typography>
          </Box>,
          document.body
        )}
    </>
  );
}

export default function CodePanel({
  files,
  onFilesChange,
  workspaceId,
  fullScreen,
}) {
  const theme = useTheme();
  const sandpackFiles = useMemo(() => {
    const base = toSandpackFiles(files);
    // Ensure index.html has Inter font; styles come from styles.css
    base["/public/index.html"] = {
      code: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`,
    };
    return base;
  }, [files]);

  const handleExport = async () => {
    const zip = new JSZip();
    const fileMap = toSandpackFiles(files);

    for (const [path, content] of Object.entries(fileMap)) {
      const code = typeof content === "string" ? content : content?.code || "";
      const cleanPath = path.startsWith("/") ? path.slice(1) : path;
      zip.file(cleanPath, code);
    }

    zip.file(
      "package.json",
      JSON.stringify(
        {
          name: "generated-app",
          private: true,
          version: "0.1.0",
          type: "module",
          scripts: {
            dev: "vite",
            build: "vite build",
            preview: "vite preview",
          },
          dependencies: {
            react: "^18.2.0",
            "react-dom": "^18.2.0",
            "lucide-react": "^0.300.0",
          },
          devDependencies: { "@vitejs/plugin-react": "^4.2.0", vite: "^5.0.0" },
        },
        null,
        2
      )
    );

    zip.file(
      "vite.config.js",
      `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
})`
    );

    zip.file(
      "index.html",
      `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Generated App</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/main.jsx"></script>
  </body>
</html>`
    );

    if (!fileMap["/main.jsx"] && !fileMap["/index.js"]) {
      zip.file(
        "main.jsx",
        `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.js'
import './styles.css'
ReactDOM.createRoot(document.getElementById('root')).render(<App />)`
      );
    }

    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ai-website-${workspaceId || "export"}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        position: "relative",
      }}
    >
      {/* Floating toolbar - top right */}
      <Box
        sx={{
          position: "absolute",
          top: 12,
          right: 12,
          display: "flex",
          gap: 1,
          zIndex: 10,
        }}
      >
        <Button
          startIcon={<DownloadIcon />}
          onClick={handleExport}
          size="small"
          variant="contained"
          sx={{
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 600,
            boxShadow: "0 2px 12px rgba(0,0,0,0.15)",
            "&:hover": { boxShadow: "0 4px 20px rgba(0,0,0,0.2)" },
          }}
        >
          Export ZIP
        </Button>
      </Box>

      {/* Full screen preview with loader */}
      <Box sx={{ flex: 1, minHeight: 0, width: "100%" }}>
        <SandpackProvider
          template="react"
          files={sandpackFiles}
          theme="dark"
          options={{
            initMode: "immediate",
            bundlerTimeOut: 120000,
            bundlerURL: "https://sandpack-bundler.codesandbox.io",
          }}
          customSetup={{
            dependencies: {
              "lucide-react": "^0.300.0",
            },
          }}
        >
          <PreviewWithLoader />
          {/* Open sandbox - bottom left */}
          <Box
            sx={{
              position: "fixed",
              bottom: 24,
              left: 24,
              zIndex: 1000,
            }}
          >
            <OpenInCodeSandboxButton />
          </Box>
        </SandpackProvider>
      </Box>
    </Box>
  );
}
