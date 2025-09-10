import { NextRequest, NextResponse } from "next/server";
import { openai } from "@ai-sdk/openai";
import { generateText } from "ai";

export async function POST(request: NextRequest) {
  try {
    const { lineName, targetLanguage } = await request.json();

    if (!lineName || !targetLanguage) {
      return NextResponse.json(
        { error: "Line name and target language are required" },
        { status: 400 },
      );
    }

    const systemMessage = `You are a professional translator specializing in chess opening names and terminology. Your task is to translate chess opening line names accurately and concisely.

Rules:
1. Translate ONLY the chess opening/line name provided
2. Use standard chess terminology for the target language
3. Keep the translation short and precise
4. Do NOT add any additional text, explanations, or formatting
5. Do NOT add curly braces {} or any other punctuation
6. Return only the translated name, nothing else
7. Use the naming conventions that chess players in that region would use
8. Do NOT use markdown formatting or code blocks

Target language: ${targetLanguage}`;

    const result = await generateText({
      model: openai("gpt-4o"),
      system: systemMessage,
      prompt: `Translate this chess opening line name to ${targetLanguage}: "${lineName}"`,
    });

    // Clean the response - remove any unwanted characters and trim
    const cleanedResult = result.text
      .trim()
      .replace(/[{}"`]/g, "")
      .replace(/^["']|["']$/g, "");

    return NextResponse.json({ translatedLineName: cleanedResult });
  } catch (error) {
    console.error("Line name translation error:", error);
    return NextResponse.json(
      { error: "Line name translation failed" },
      { status: 500 }
    );
  }
}
