
export async function onRequestPost({ request, env }) {
  try {
    if (!env.GEMINI_API_KEY) {
      return Response.json(
        { error: "GEMINI_API_KEY belum dipasang di Cloudflare." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const prompt = String(body.prompt || "").trim();

    if (!prompt) {
      return Response.json(
        { error: "Prompt gambar masih kosong." },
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
            responseModalities: ["TEXT", "IMAGE"],
            imageConfig: {
              aspectRatio: "1:1"
            }
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json({
        error: data.error?.message || "Image API gagal.",
        details: data.error || data
      }, { status: response.status });
    }

    const parts = data.candidates?.[0]?.content?.parts || [];

    const imagePart = parts.find(part =>
      part.inlineData?.data ||
      part.inline_data?.data
    );

    if (!imagePart) {
      return Response.json({
        error: "Model tidak mengembalikan gambar.",
        details: parts
      }, { status: 502 });
    }

    const imageData =
      imagePart.inlineData || imagePart.inline_data;

    const mime =
      imageData.mimeType ||
      imageData.mime_type ||
      "image/png";

    return Response.json({
      success: true,
      image: `data:${mime};base64,${imageData.data}`
    });

  } catch (error) {
    return Response.json({
      error: error.message || "Kesalahan server."
    }, { status: 500 });
  }
}
