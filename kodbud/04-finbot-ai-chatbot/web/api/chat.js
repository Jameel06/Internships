import { handleChat } from "../server/finbot.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.statusCode = 405;
    return res.json({ error: "POST only" });
  }

  const payload = typeof req.body === "string" ? safeParse(req.body) : req.body || {};
  try {
    const result = await handleChat(payload);
    res.statusCode = result.status;
    return res.json(result.body);
  } catch (err) {
    res.statusCode = 500;
    return res.json({ error: err.message || "Server error" });
  }
}

function safeParse(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}
