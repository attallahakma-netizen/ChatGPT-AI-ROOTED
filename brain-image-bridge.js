
const http = require("http");

const PORT = 3001;
const AI_URL = "http://127.0.0.1:7860/sdapi/v1/txt2img";

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  if (req.url !== "/api/image" || req.method !== "POST") {
    res.writeHead(404);
    return res.end("Not found");
  }

  try {
    let raw = "";
    for await (const chunk of req) raw += chunk;

    const { prompt } = JSON.parse(raw);
    if (!prompt || !prompt.trim()) {
      throw new Error("Prompt gambar kosong.");
    }

    const response = await fetch(AI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt,
        steps: 20,
        width: 512,
        height: 512,
        cfg_scale: 7
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Mesin gambar gagal.");
    }

    if (!data.images || !data.images[0]) {
      throw new Error("AI tidak menghasilkan gambar.");
    }

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({
      image: "data:image/png;base64," + data.images[0]
    }));
  } catch (error) {
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: error.message }));
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("Brain Image aktif di http://127.0.0.1:" + PORT);
});
