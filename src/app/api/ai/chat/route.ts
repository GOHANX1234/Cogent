import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { messages, currentFile, currentCode } = await req.json();

  const systemPrompt = `You are an expert AI coding assistant inside a browser-based IDE called Cogent (similar to Replit). You help developers write, debug, and improve code.

${currentFile ? `The user currently has "${currentFile}" open.` : ""}
${currentCode ? `\nCurrent file content:\n\`\`\`\n${currentCode.slice(0, 3000)}\n\`\`\`` : ""}

Guidelines:
- Be concise and practical
- When providing code, use proper markdown code blocks with language hints
- If asked to modify code, provide the complete updated version
- Explain what you changed and why
- Help debug errors, suggest improvements, and explain concepts`;

  try {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const completion = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            stream: true,
            messages: [
              { role: "system", content: systemPrompt },
              ...messages,
            ],
            max_tokens: 2048,
          });

          for await (const chunk of completion) {
            const delta = chunk.choices[0]?.delta?.content ?? "";
            if (delta) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content: delta })}\n\n`)
              );
            }
          }

          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (err: unknown) {
          console.error("Groq stream error:", err);
          const is429 = err instanceof Error && err.message.includes("429");
          const msg = is429
            ? "⚠️ **Rate limit hit.** Please wait a moment and try again."
            : "⚠️ Error generating response. Please try again.";
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ content: msg })}\n\n`)
          );
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err: unknown) {
    console.error("Groq error:", err);
    return NextResponse.json({ error: "AI request failed" }, { status: 500 });
  }
}
