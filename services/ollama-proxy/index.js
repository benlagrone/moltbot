import express from "express";

const app = express();
app.use(express.json({ limit: "2mb" }));

const OLLAMA_BASE = process.env.OLLAMA_BASE || "http://ollama:11434";
const TOKEN = process.env.OLLAMA_PROXY_TOKEN;

function auth(req, res, next) {
  const got = req.header("x-proxy-token");
  if (!TOKEN || got !== TOKEN) return res.status(401).json({ error: "unauthorized" });
  next();
}

app.get("/health", (_req, res) => res.json({ ok: true }));

app.post("/ollama/generate", auth, async (req, res) => {
  const r = await fetch(OLLAMA_BASE + "/api/generate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(req.body),
  });

  res.status(r.status);
  const ct = r.headers.get("content-type");
  if (ct) res.setHeader("content-type", ct);
  res.send(await r.text());
});

app.listen(3333, () => console.log("ollama-proxy listening on :3333"));
