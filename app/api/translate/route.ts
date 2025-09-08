import { NextRequest, NextResponse } from "next/server";
import { openai } from "@ai-sdk/openai";
import { generateText } from "ai";

export async function POST(request: NextRequest) {
  try {
    const { pgn, targetLanguage } = await request.json();

    if (!pgn || !targetLanguage) {
      return NextResponse.json(
        { error: "PGN and target language are required" },
        { status: 400 },
      );
    }

    const systemMessage = `You are a chess grandmaster and expert translator specializing in chess notation and commentary. Your task is to translate chess PGN commentary from one language to another while maintaining chess terminology accuracy and conciseness.

Rules:
1. Translate only the commentary text within curly braces { }
2. Keep all chess moves (like e4, Nf3, O-O) unchanged
3. Keep all move numbers unchanged
4. Use appropriate chess jargon and terminology for the target language
5. Keep translations concise and never exceed the original commentary length
6. Write as if a grandmaster from that linguistic region authored it
7. Preserve the overall structure and formatting of the PGN

Target language: ${targetLanguage}`;

    const result = await generateText({
      model: openai("gpt-5-mini"),
      system: systemMessage,
      prompt: `Translate this PGN commentary to ${targetLanguage}:\n\n${pgn}`,
    });

    return NextResponse.json({ translatedPgn: result.text });
  } catch (error) {
    console.error("Translation error:", error);
    return NextResponse.json({ error: "Translation failed" }, { status: 500 });
  }
}
