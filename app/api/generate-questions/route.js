import { NextResponse } from "next/server";
import { generateGeminiJson, GeminiApiError } from "@/lib/gemini";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const subject = String(body.subject || "").trim();
  const syllabus = String(body.syllabus || "").trim().slice(0, 8000);
  const taskTopics = Array.isArray(body.tasks)
    ? body.tasks
        .filter((task) => task && typeof task.topic === "string")
        .map((task) => task.topic.trim().slice(0, 180))
        .filter(Boolean)
    : [];
  const syllabusTopics = taskTopics.length
    ? []
    : syllabus
        .split(/[\n,;]+/)
        .map((topic) => topic.trim().slice(0, 180))
        .filter((topic) => topic.length > 3);
  const seenTopics = new Set();
  const topics = [...taskTopics, ...syllabusTopics].filter((topic) => {
    const key = topic.toLowerCase();
    if (seenTopics.has(key)) return false;
    seenTopics.add(key);
    return true;
  });
  const studyMaterial = syllabus || topics.join("\n");

  if (!subject || studyMaterial.length < 20) {
    return NextResponse.json(
      { error: "This plan needs a subject and more study material before questions can be made." },
      { status: 400 }
    );
  }
  if (topics.length === 0) {
    return NextResponse.json({ error: "Add at least one topic to this plan first." }, { status: 400 });
  }
  if (topics.length > 100) {
    return NextResponse.json(
      { error: "This plan has more than 100 topics. Split it into smaller plans to generate topic-by-topic answers." },
      { status: 400 }
    );
  }

  const prompt = `You are an exam-preparation tutor. Create one important practice question and a correct, concise answer for every topic listed.

Subject: ${subject}
Topics to cover exactly once each:
${JSON.stringify(topics)}

Course material for context:
"""
${studyMaterial}
"""

Rules:
- Do not skip, combine, or duplicate topics. Copy each topic label exactly into the topic field.
- Ask a clear, specific question that tests an important concept for that topic.
- Give a concise answer with the key idea and any essential supporting points.
- Do not claim these questions are guaranteed to appear on an exam.
- Return only JSON in this shape: {"items":[{"topic":"Topic exactly as listed","question":"Question?","answer":"Concise answer."}]}`;

  let text;
  try {
    text = await generateGeminiJson(prompt);
  } catch (error) {
    const status = error instanceof GeminiApiError ? error.status : 502;
    const message = error instanceof Error ? error.message : "The AI service failed.";
    return NextResponse.json({ error: message }, { status });
  }

  let result;
  try {
    result = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "The AI reply could not be read. Try again." }, { status: 502 });
  }

  const generatedByTopic = new Map();
  if (Array.isArray(result.items)) {
    result.items.forEach((item) => {
      if (
        item &&
        typeof item.topic === "string" &&
        typeof item.question === "string" &&
        typeof item.answer === "string"
      ) {
        generatedByTopic.set(item.topic.trim().toLowerCase(), {
          question: item.question.trim().slice(0, 500),
          answer: item.answer.trim().slice(0, 1200),
        });
      }
    });
  }

  const items = topics
    .map((topic) => {
      const generated = generatedByTopic.get(topic.toLowerCase());
      if (!generated || !generated.question || !generated.answer) return null;
      return { topic, ...generated };
    })
    .filter(Boolean);

  if (items.length !== topics.length) {
    return NextResponse.json(
      { error: "The AI did not return a question and answer for every topic. Please generate the set again." },
      { status: 502 }
    );
  }

  if (items.length === 0) {
    return NextResponse.json({ error: "The AI returned no usable questions. Try again." }, { status: 502 });
  }

  return NextResponse.json({ items });
}
