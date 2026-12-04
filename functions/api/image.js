
export async function onRequestPost({ request, env }) {
  try {
    if (!env.GEMINI_API_KEY) {
      return Response.json(
        { error: "Image API Key belum dikonfigurasi." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const prompt = String(body.prompt || "").trim().slice(0, 4000);

    if (!prompt) {
      return Response.json(
        { error: "Prompt gambar kosong." },
        { status: 400 }
      );
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite-image:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{
            role: "user",
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            responseModalities: ["TEXT", "IMAGE"]
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { error: data.error?.message || "Gagal membuat gambar." },
        { status: response.status }
      );
    }

    const parts = data.candidates?.[0]?.content?.parts || [];
    const imagePart = parts.find(p =>
      p.inlineData?.data || p.inline_data?.data
    );

    const imageData = imagePart?.inlineData || imagePart?.inline_data;

    if (!imageData?.data) {
      return Response.json(
        { error: "AI tidak mengembalikan gambar." },
        { status: 502 }
      );
    }

    const mime = imageData.mimeType || imageData.mime_type || "image/png";

    return Response.json({
      image: `data:${mime};base64,${imageData.data}`
    });

  } catch (error) {
    return Response.json(
      { error: "Kesalahan server saat membuat gambar." },
      { status: 500 }
    );
  }
}
