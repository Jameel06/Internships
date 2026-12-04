import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fetchChart } from "./server/yahoo.js";

/** Serves /api/quote during `npm run dev`; on Vercel, api/quote.js handles it. */
function localApi() {
  return {
    name: "local-api",
    configureServer(server) {
      server.middlewares.use("/api/quote", async (req, res) => {
        const url = new URL(req.url || "", "http://localhost");
        const symbol = (url.searchParams.get("symbol") || "").trim().toUpperCase();
        const range = url.searchParams.get("range") || "5y";
        res.setHeader("Content-Type", "application/json");
        if (!/^[A-Z0-9.^=-]{1,20}$/.test(symbol)) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ error: "Enter a valid ticker symbol" }));
        }
        try {
          const data = await fetchChart(symbol, range);
          res.end(JSON.stringify(data));
        } catch (err) {
          res.statusCode = err.status || 502;
          res.end(JSON.stringify({ error: err.message }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localApi()],
});
