import { GoogleGenAI } from "@google/genai";

let genAI = null;

function getGenAI() {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set");
    }
    genAI = new GoogleGenAI({ apiKey });
  }
  return genAI;
}

export async function generateContent(prompt, options = {}) {
  const ai = getGenAI();
  const response = await ai.models.generateContent({
    model: options.model || "gemini-2.5-flash",
    contents: prompt,
  });
  return response.text;
}

export async function generateContentWithSystem(
  systemPrompt,
  userPrompt,
  options = {}
) {
  const ai = getGenAI();
  const response = await ai.models.generateContent({
    model: options.model || "gemini-2.5-flash",
    config: { systemInstruction: systemPrompt },
    contents: userPrompt,
  });
  return response.text;
}
