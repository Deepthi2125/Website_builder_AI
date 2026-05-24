import { NextResponse } from "next/server";
import { generateContent } from "@/lib/gemini";

const ENHANCE_PROMPT = `You are a prompt improvement assistant. The user has NO coding knowledge—they just have an idea for a website or app.

Improve their prompt to be clearer and more actionable for an AI code generator, while keeping their original idea.

Rules:
- Keep it concise (2-4 sentences max)
- Use plain language—no technical jargon
- Add helpful details (e.g., "with a clean design", "easy to use", "works on mobile")
- Preserve their core intent exactly
- Focus on what they want to see/do, not how to build it
- Return ONLY the enhanced prompt, no preamble or explanation`;

export async function POST(request) {
  try {
    const body = await request.json();
    const { prompt } = body;

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "Prompt is required and must be a string" },
        { status: 400 }
      );
    }

    const enhanced = await generateContent(
      `${ENHANCE_PROMPT}\n\nUser's prompt: ${prompt}`
    );

    return NextResponse.json({ enhanced: enhanced.trim() });
  } catch (err) {
    console.error("enhance error:", err);
    return NextResponse.json(
      { error: err.message || "Enhancement failed" },
      { status: 500 }
    );
  }
}
