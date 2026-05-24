import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { supabase } from "@/lib/supabase";

const CHAT_SYSTEM_PROMPT = `You are an expert React developer assistant. The user has NO coding knowledge—they describe what they want in plain language.

When the user asks for changes:
1. Interpret their request simply—they don't know tech terms
2. If you need to modify files, return a JSON block with the key "files" containing the updated files object
3. Format: \`\`\`json
{"files": { "/path/to/file.js": { "code": "..." } }}
\`\`\`
4. Only include files that changed. Merge with existing files on the client.
5. Use the same file paths as the current project (e.g. /App.js, /components/X.js)
6. CRITICAL: Any API keys in the code must have fallbacks—never let the app break when keys are missing. Show a friendly setup page instead.
7. Keep README.md updated with setup instructions if you add new dependencies or config
8. Keep your prose response friendly and simple. If you're updating code, explain what you changed in plain language.`;

export async function POST(request) {
  try {
    const body = await request.json();
    const { workspaceId, messages, files, userMessage } = body;

    if (!workspaceId || !messages || !userMessage) {
      return NextResponse.json(
        { error: "workspaceId, messages, and userMessage are required" },
        { status: 400 }
      );
    }

    const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const contextPrompt = `Current project files (for reference):
${JSON.stringify(files || {}, null, 2)}

Conversation:
${messages.map((m) => `${m.role}: ${m.content}`).join("\n\n")}

User: ${userMessage}`;

    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      config: { systemInstruction: CHAT_SYSTEM_PROMPT },
      contents: contextPrompt,
    });

    const aiMessage = response.text || "";

    let updatedFiles = null;
    const jsonMatch = aiMessage.match(/```json\s*([\s\S]*?)\s*```/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[1].trim());
        if (parsed.files && typeof parsed.files === "object") {
          updatedFiles = { ...(files || {}), ...parsed.files };
        }
      } catch (e) {
        /* ignore parse errors */
      }
    }

    const newMessages = [
      ...messages,
      { role: "user", content: userMessage },
      { role: "ai", content: aiMessage },
    ];

    const updatePayload = {
      messages: newMessages,
      ...(updatedFiles && { files: updatedFiles }),
    };

    await supabase
      .from("workspaces")
      .update(updatePayload)
      .eq("id", workspaceId);

    return NextResponse.json({
      aiMessage,
      updatedFiles: updatedFiles || undefined,
    });
  } catch (err) {
    console.error("ai-chat error:", err);
    return NextResponse.json(
      { error: err.message || "Chat failed" },
      { status: 500 }
    );
  }
}
