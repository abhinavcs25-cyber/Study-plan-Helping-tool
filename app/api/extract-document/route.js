import { NextResponse } from "next/server";
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_TOTAL_BYTES = 15 * 1024 * 1024;
const MAX_FILES = 5;
const MAX_EXTRACTED_CHARACTERS = 8000;
const supportedExtensions = new Set(["pdf", "docx", "txt", "md"]);

async function extractText(file, extension) {
  const buffer = Buffer.from(await file.arrayBuffer());

  if (extension === "pdf") {
    if (buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
      throw new Error(`${file.name} does not look like a valid PDF.`);
    }

    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      return result.text;
    } finally {
      await parser.destroy();
    }
  }

  if (extension === "docx") {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  if (buffer.includes(0)) {
    throw new Error(`${file.name} is not a readable text file.`);
  }
  return buffer.toString("utf8");
}

export async function POST(request) {
  let formData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Upload one or more supported files." }, { status: 400 });
  }

  const files = formData.getAll("files");
  const rawCharacterLimit = formData.get("maxCharacters");
  const requestedCharacterLimit =
    rawCharacterLimit === null ? MAX_EXTRACTED_CHARACTERS : Number(rawCharacterLimit);
  const characterLimit =
    Number.isFinite(requestedCharacterLimit) && requestedCharacterLimit >= 0
      ? Math.min(MAX_EXTRACTED_CHARACTERS, Math.floor(requestedCharacterLimit))
      : -1;
  if (files.length === 0 || files.some((file) => typeof file === "string")) {
    return NextResponse.json({ error: "Choose at least one file to upload." }, { status: 400 });
  }
  if (characterLimit <= 0) {
    return NextResponse.json(
      { error: "Your syllabus is already at the 8,000-character limit. Shorten it before adding more files." },
      { status: 400 }
    );
  }
  if (files.length > MAX_FILES) {
    return NextResponse.json({ error: `Upload no more than ${MAX_FILES} files at once.` }, { status: 400 });
  }

  const totalBytes = files.reduce((total, file) => total + file.size, 0);
  if (files.some((file) => file.size === 0)) {
    return NextResponse.json({ error: "Empty files cannot be imported." }, { status: 400 });
  }
  if (files.some((file) => file.size > MAX_FILE_BYTES) || totalBytes > MAX_TOTAL_BYTES) {
    return NextResponse.json({ error: "Each file must be 10 MB or smaller, with 15 MB total per upload." }, { status: 413 });
  }

  const documents = [];
  let remainingCharacters = characterLimit;
  let truncated = false;

  for (const file of files) {
    const extension = file.name.split(".").pop().toLowerCase();
    if (!supportedExtensions.has(extension)) {
      return NextResponse.json(
        { error: `${file.name} is not supported. Choose PDF, DOCX, TXT, or Markdown files.` },
        { status: 415 }
      );
    }

    let text;
    try {
      text = (await extractText(file, extension)).replace(/\u0000/g, "").trim();
    } catch (error) {
      const message = error instanceof Error ? error.message : `Could not read ${file.name}.`;
      return NextResponse.json({ error: message }, { status: 422 });
    }

    if (!text) {
      return NextResponse.json(
        { error: `No selectable text was found in ${file.name}. Scanned PDFs need OCR before upload.` },
        { status: 422 }
      );
    }

    if (text.length > remainingCharacters) truncated = true;
    const excerpt = text.slice(0, remainingCharacters);
    remainingCharacters -= excerpt.length;
    if (excerpt) documents.push({ name: file.name, text: excerpt });
  }

  return NextResponse.json({ documents, truncated });
}
