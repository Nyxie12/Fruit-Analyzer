import Anthropic from "@anthropic-ai/sdk";
import { ANALYZE_PROMPT, DETECT_PROMPT, type FruitAnalysis } from "./prompts.js";

const client = new Anthropic();
const MODEL = "claude-opus-4-6";

function imageBlock(imageBase64: string): Anthropic.ImageBlockParam {
  return {
    type: "image",
    source: {
      type: "base64",
      media_type: "image/jpeg",
      data: imageBase64,
    },
  };
}

export async function detectFruit(imageBase64: string): Promise<boolean> {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 20,
    messages: [
      {
        role: "user",
        content: [imageBlock(imageBase64), { type: "text", text: DETECT_PROMPT }],
      },
    ],
  });

  const text = response.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("")
    .trim()
    .toUpperCase();

  return text.startsWith("YES");
}

export async function analyzeFruit(
  imageBase64: string
): Promise<FruitAnalysis | { error: string; raw?: string }> {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 3000,
    thinking: { type: "enabled", budget_tokens: 2000 },
    messages: [
      {
        role: "user",
        content: [imageBlock(imageBase64), { type: "text", text: ANALYZE_PROMPT }],
      },
    ],
  });

  const text = response.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("")
    .trim();

  // Extract the last {...} JSON object, tolerating prose or code fences around it.
  const match = text.match(/\{[\s\S]*\}/);
  const candidate = (match ? match[0] : text).trim();

  try {
    const parsed = JSON.parse(candidate) as FruitAnalysis;
    return parsed;
  } catch {
    return { error: "Failed to parse model response as JSON", raw: text };
  }
}
