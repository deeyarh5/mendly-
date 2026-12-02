import { globalAgent as httpsAgent } from "node:https";

import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// The optional /lcd route forwards requests through Vite when the browser
// cannot reach an upstream REST endpoint directly.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const target = env.QORE_REST_PROXY_TARGET || "http://localhost:1317";
  const proxy = {
    "/lcd": {
      target,
      changeOrigin: true,
      agent: target.startsWith("https://") ? httpsAgent : undefined,
      rewrite: (path: string) => path.replace(/^\/lcd/, ""),
    },
  };
  return {
    plugins: [react()],
    server: { port: 5173, proxy },
    preview: { proxy },
  };
});
