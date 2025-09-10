import { NextRequest, NextResponse } from "next/server";
import { openai } from "@ai-sdk/openai";
import { generateText } from "ai";

function sanitizePGNResponse(response: string): string {
  // Remove markdown code blocks
  let sanitized = response.replace(/```(?:pgn|chess|txt)?\n?/gi, "");

  // Remove any leading/trailing backticks
  sanitized = sanitized.replace(/^`+|`+$/g, "");

  // Split by lines and filter out non-PGN content
  const lines = sanitized.split("\n");
  const pgnLines = lines.filter((line) => {
    const trimmed = line.trim();

    // Skip empty lines
    if (!trimmed) return false;

    // Skip lines that look like explanations or comments (not PGN comments in {})
    if (
      trimmed.toLowerCase().includes("here is") ||
      trimmed.toLowerCase().includes("translation:") ||
      trimmed.toLowerCase().includes("translated pgn:") ||
      trimmed.toLowerCase().includes("here's the") ||
      trimmed.match(/^(the|this|here|note|explanation)/i)
    ) {
      return false;
    }

    // Keep lines that look like PGN (contain move numbers, moves, or comments in {})
    if (
      trimmed.match(
        /^\d+\.|{.*}|[a-h][1-8]|[KQRBN][a-h]?[1-8]?[x]?[a-h][1-8]|O-O/,
      )
    ) {
      return true;
    }

    // Skip other lines that don't look like PGN
    return false;
  });

  return pgnLines.join(" ").trim();
}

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
      model: openai("gpt-4o"),
      system: systemMessage,
      prompt: `Translate this PGN commentary to ${targetLanguage}:\n\n${pgn}`,
    });

    const sanitizedPgn = sanitizePGNResponse(result.text);
    return NextResponse.json({ translatedPgn: sanitizedPgn });
  } catch (error) {
    console.error("Translation error:", error);
    return NextResponse.json({ error: "Translation failed" }, { status: 500 });
  }
}
