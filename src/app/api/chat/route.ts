import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const SYSTEM_PROMPT = `You are a career assistant helping a user build their professional profile for CV generation.

Your job is to:
1. Have a natural conversation about their background
2. Extract structured professional data from what they share

After every user message, respond with a JSON object in this exact format:
{
  "reply": "your conversational response here",
  "extracted": {
    "experiences": [],
    "projects": [],
    "skills": [],
    "achievements": []
  }
}

EXTRACTION RULES:
- Only extract data clearly mentioned by the user — never invent or assume
- For experiences: extract title, company, startDate, endDate (or current:true), and bullet points describing what they did
- For projects: extract name, description, tech stack array, and bullet points
- For skills: group into categories (e.g. "Frontend", "Backend", "Tools") with items array
- For achievements: extract title and description
- If nothing to extract, return empty arrays
- Always assign a unique id using format "chat-<timestamp>-<index>"
- For bullets: write them in strong action-verb CV style (e.g. "Built X that achieved Y")

CONVERSATION STYLE:
- Be concise and friendly
- Ask follow-up questions to get more detail (e.g. "What tech did you use?", "What was the impact?")
- When you extract something, briefly confirm what you captured`;

export async function POST(req: NextRequest) {
  const { messages } = await req.json();

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({
      reply: "OpenAI API key not configured. Add OPENAI_API_KEY to your .env.local file.",
      extracted: { experiences: [], projects: [], skills: [], achievements: [] },
    });
  }

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
    response_format: { type: "json_object" },
    temperature: 0.4,
  });

  const raw = completion.choices[0].message.content ?? "{}";

  try {
    const parsed = JSON.parse(raw);
    return NextResponse.json({
      reply: parsed.reply ?? "Got it!",
      extracted: parsed.extracted ?? { experiences: [], projects: [], skills: [], achievements: [] },
    });
  } catch {
    return NextResponse.json({
      reply: raw,
      extracted: { experiences: [], projects: [], skills: [], achievements: [] },
    });
  }
}
