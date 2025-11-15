import { NextResponse } from "next/server";
import { handleAgentMessage, Message } from "@/lib/agent";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const messages = (body?.messages ?? []) as Message[];

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Request must include a non-empty messages array." },
        { status: 400 },
      );
    }

    const result = await handleAgentMessage(messages);

    return NextResponse.json({
      reply: result.reply,
      metadata: result.metadata ?? null,
    });
  } catch (error) {
    console.error("Agent error", error);
    return NextResponse.json(
      { error: "Agent request failed." },
      { status: 500 },
    );
  }
}

