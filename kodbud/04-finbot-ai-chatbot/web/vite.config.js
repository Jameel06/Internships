import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { handleChat } from "./server/finbot.js";

/** Mirrors Vercel's api/chat.js while running `npm run dev`. */
function localApi() {
  return {
    name: "local-api",
    configureServer(server) {
      server.middlewares.use("/api/chat", async (req, res) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          return res.end(JSON.stringify({ error: "POST only" }));
        }
        let raw = "";
        for await (const chunk of req) raw += chunk;
        res.setHeader("Content-Type", "application/json");
        try {
          const payload = raw ? JSON.parse(raw) : {};
          const result = await handleChat(payload);
          res.statusCode = result.status;
          res.end(JSON.stringify(result.body));
        } catch (err) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: err.message || "Server error" }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localApi()],
});
