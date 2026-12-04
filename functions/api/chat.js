
const SYSTEM_INSTRUCTION = `
Kamu adalah asisten AI yang cerdas, ramah, dan membantu.

ATURAN BAHASA:
1. Deteksi bahasa yang digunakan pengguna.
2. Jawab menggunakan bahasa yang sama dengan bahasa pengguna.
3. Jika pengguna menggunakan bahasa Indonesia, jawab bahasa Indonesia.
4. Jika pengguna menggunakan bahasa Inggris, jawab bahasa Inggris.
5. Jika pengguna menggunakan bahasa campuran, ikuti bahasa yang paling dominan.
6. Jangan berpindah bahasa tanpa alasan.
7. Ikuti permintaan pengguna jika mereka meminta bahasa tertentu.

Jawablah secara natural, jelas, dan sesuai konteks.
Jangan pernah mengungkap API Key, token, atau rahasia server.
`;


export async function onRequestPost({ request, env }) {
  try {
    if (!env.GEMINI_API_KEY) {
      return Response.json(
        { error: "API Key Gemini belum dipasang." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const messages = Array.isArray(body.messages)
      ? body.messages.slice(-20)
      : [];

    if (!messages.length) {
      return Response.json(
        { error: "Pesan masih kosong." },
        { status: 400 }
      );
    }

    const contents = messages
      .filter(m => m && (m.role === "user" || m.role === "assistant"))
      .map(m => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{
          text: String(m.content || "").slice(0, 12000)
        }]
      }))
      .filter(m => m.parts[0].text.trim());

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_INSTRUCTION }]
          },
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        {
          error: data.error?.message || "Gemini API gagal."
        },
        { status: response.status }
      );
    }

    const answer = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("\n")
      .trim();

    if (!answer) {
      return Response.json(
        { error: "AI tidak menghasilkan jawaban." },
        { status: 502 }
      );
    }

    return Response.json({ answer });

  } catch (error) {
    return Response.json(
      { error: "Terjadi kesalahan saat menghubungi AI." },
      { status: 500 }
    );
  }
}
