import { NextResponse } from "next/server";
import { generateContentWithSystem } from "@/lib/gemini";
import { supabase } from "@/lib/supabase";
import { CODE_GEN_SYSTEM_PROMPT } from "@/prompts/codeGen";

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

    const rawResponse = await generateContentWithSystem(
      CODE_GEN_SYSTEM_PROMPT,
      `The user described their idea in plain language. They have no coding knowledge. Build a complete React application for them:\n\n"${prompt}"\n\nRemember: include README with setup instructions, and never let the app break—use fallbacks for any API keys.`
    );

    let parsed;
    try {
      const cleaned = rawResponse
        .replace(/```json\s?/g, "")
        .replace(/```\s?/g, "")
        .trim();
      parsed = JSON.parse(cleaned);
    } catch (e) {
      console.error("Failed to parse AI response:", rawResponse);
      return NextResponse.json(
        { error: "AI returned invalid JSON. Please try again." },
        { status: 500 }
      );
    }

    const { files, projectTitle, explanation } = parsed;
    const generatedFiles = parsed.generatedFiles || Object.keys(files || {});

    if (!files || typeof files !== "object") {
      return NextResponse.json(
        { error: "AI did not return valid files" },
        { status: 500 }
      );
    }

    const initialMessages = [
      {
        role: "user",
        content: prompt,
      },
      {
        role: "ai",
        content: `I've created **${projectTitle || "your app"}**. ${
          explanation || ""
        }`,
      },
    ];

    const { data: workspace, error } = await supabase
      .from("workspaces")
      .insert({
        messages: initialMessages,
        files,
      })
      .select("id")
      .single();

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json(
        { error: "Failed to create workspace: " + error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      id: workspace.id,
      projectTitle,
      explanation,
      files,
      generatedFiles,
    });
  } catch (err) {
    console.error("gen-code error:", err);
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}
