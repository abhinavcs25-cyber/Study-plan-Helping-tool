import { NextResponse } from "next/server";
import { generateGeminiJson, GeminiApiError } from "@/lib/gemini";

export async function POST(request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "The server has no GEMINI_API_KEY. Add it to .env.local and restart." },
      { status: 500 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const subject = String(body.subject || "").trim();
  const syllabus = String(body.syllabus || "").trim().slice(0, 8000);
  const days = Math.min(Math.max(parseInt(body.days, 10) || 0, 1), 30);
  const hoursPerDay = Math.min(Math.max(Number(body.hoursPerDay) || 0, 0.5), 12);

  if (!subject || syllabus.length < 20) {
    return NextResponse.json(
      { error: "Send a subject and a syllabus of at least 20 characters." },
      { status: 400 }
    );
  }

  const prompt = `You are a study coach. Build a day-by-day study schedule.

Subject: ${subject}
Days available: ${days} (Day 1 is today)
Study time per day: ${hoursPerDay} hours
Syllabus / topics:
"""
${syllabus}
"""

Rules:
- Spread topics across the days. Put harder or larger topics earlier.
- Reserve the last 1-2 days for revision and practice questions.
- Each day total must not exceed ${Math.round(hoursPerDay * 60)} minutes.
- Each task has: day (integer 1-${days}), topic (short, specific), minutes (integer, multiple of 5), notes (one short sentence on what to do).
- Return ONLY JSON in this shape: {"tasks":[{"day":1,"topic":"...","minutes":60,"notes":"..."}]}`;

  let text;
  try {
    text = await generateGeminiJson(prompt);
  } catch (error) {
    const status = error instanceof GeminiApiError ? error.status : 502;
    const message = error instanceof Error ? error.message : "The AI service failed.";
    return NextResponse.json({ error: message }, { status });
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "The AI reply could not be read. Try again." }, { status: 502 });
  }

  const maxMinutes = Math.round(hoursPerDay * 60);
  const tasks = (Array.isArray(parsed.tasks) ? parsed.tasks : [])
    .filter((t) => t && typeof t.topic === "string" && t.topic.trim())
    .map((t) => ({
      day: Math.min(Math.max(parseInt(t.day, 10) || 1, 1), days),
      topic: t.topic.trim().slice(0, 120),
      minutes: Math.min(Math.max(parseInt(t.minutes, 10) || 30, 15), maxMinutes),
      notes: typeof t.notes === "string" ? t.notes.trim().slice(0, 240) : "",
    }));

  if (tasks.length === 0) {
    return NextResponse.json({ error: "The AI returned no usable tasks. Try again." }, { status: 502 });
  }
  return NextResponse.json({ tasks });
}
