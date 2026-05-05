import { NextRequest, NextResponse } from "next/server";

const MODEL = "gemini-3.1-flash-image-preview";
const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export async function POST(req: NextRequest) {
  const apiKey =
    process.env.GOOGLE_AI_API_KEY || process.env.GOOGLE_API_KEY || "";
  if (!apiKey) {
    return NextResponse.json(
      { error: "No API key configured. Set GOOGLE_AI_API_KEY in .env.local" },
      { status: 500 }
    );
  }

  const body = await req.json();
  const { imageBase64, mimeType, prompt } = body as {
    imageBase64: string;
    mimeType: string;
    prompt: string;
  };

  const geminiBody = {
    contents: [
      {
        parts: [
          { text: prompt },
          { inlineData: { mimeType, data: imageBase64 } },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ["TEXT", "IMAGE"],
      imageConfig: { aspectRatio: "4:3", imageSize: "2K" },
    },
  };

  const url = `${API_BASE}/${MODEL}:generateContent?key=${apiKey}`;

  let attempt = 0;
  while (attempt < 3) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(geminiBody),
      });

      if (res.status === 429) {
        await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
        attempt++;
        continue;
      }

      if (!res.ok) {
        const err = await res.text();
        return NextResponse.json({ error: err }, { status: res.status });
      }

      const data = await res.json();
      const parts = data?.candidates?.[0]?.content?.parts ?? [];
      const imagePart = parts.find((p: { inlineData?: { data: string; mimeType: string } }) => p.inlineData);

      if (!imagePart) {
        const reason = data?.candidates?.[0]?.finishReason ?? "UNKNOWN";
        return NextResponse.json(
          { error: `No image returned. Reason: ${reason}` },
          { status: 422 }
        );
      }

      return NextResponse.json({
        imageBase64: imagePart.inlineData.data,
        mimeType: imagePart.inlineData.mimeType,
      });
    } catch (e) {
      return NextResponse.json({ error: String(e) }, { status: 500 });
    }
  }

  return NextResponse.json({ error: "Rate limit exceeded after retries" }, { status: 429 });
}
