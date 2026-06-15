import { NextRequest, NextResponse } from "next/server";

// Stub — replace with OpenAI call + PDF generation
export async function POST(req: NextRequest) {
  const { jobTitle, company, jobDescription } = await req.json();

  if (!jobDescription?.trim()) {
    return NextResponse.json({ error: "Job description is required" }, { status: 400 });
  }

  // TODO: call OpenAI, generate CV JSON, render PDF, store in Supabase
  return NextResponse.json({
    message: `[Stub] CV for "${jobTitle}" at "${company}" will be generated here.\n\nJob description received (${jobDescription.length} chars).`,
  });
}
