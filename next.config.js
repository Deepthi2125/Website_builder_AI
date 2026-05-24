/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: require("path").join(__dirname, "./"),
  devIndicators: false,

  // Reduce memory during build
  productionBrowserSourceMaps: false,

  // Compiler / build optimizations
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },

  // Experimental: reduce memory pressure & bundle size
  experimental: {
    optimizePackageImports: ["@mui/material", "@mui/icons-material"],
  },
};
