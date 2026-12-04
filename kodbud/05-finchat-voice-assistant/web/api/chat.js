import { handleChat } from "../server/voice.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.statusCode = 405;
    return res.json({ error: "POST only" });
  }

  let payload = req.body;
  if (typeof payload === "string") {
    try {
      payload = JSON.parse(payload);
    } catch {
      payload = {};
    }
  }

  try {
    const result = await handleChat(payload || {});
    res.statusCode = result.status;
    return res.json(result.body);
  } catch (err) {
    res.statusCode = 500;
    return res.json({ error: err.message || "Server error" });
  }
}
