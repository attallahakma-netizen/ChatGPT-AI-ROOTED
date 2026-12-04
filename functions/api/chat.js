
export async function onRequestPost({ request, env }) {
  try {
    const { messages = [] } = await request.json();

    if (!env.GEMINI_API_KEY) {
      return Response.json(
        { error: "API Key belum dipasang." },
        { status: 503 }
      );
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: messages.slice(-20).map(m => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: String(m.content || "") }]
          }))
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { error: data.error?.message || "Gemini API error" },
        { status: response.status }
      );
    }

    const answer = data.candidates?.[0]?.content?.parts
      ?.map(p => p.text || "").join("\n");

    return Response.json({ answer: answer || "Tidak ada jawaban." });

  } catch {
    return Response.json(
      { error: "Kesalahan server." },
      { status: 500 }
    );
  }
}
