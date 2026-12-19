const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.6-flash";

async function requestModel(model, prompt, apiKey) {
  try {
    return await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.4 },
        }),
      }
    );
  } catch {
    throw new GeminiApiError("Could not reach the AI service.");
  }
}

export class GeminiApiError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.name = "GeminiApiError";
    this.status = status;
  }
}

export async function generateGeminiJson(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new GeminiApiError("The server has no GEMINI_API_KEY. Add it to .env.local and restart.", 500);
  }

  let response = await requestModel(MODEL, prompt, apiKey);
  let requestedModel = MODEL;
  const fellBack = response.status === 503 && FALLBACK_MODEL !== MODEL;
  if (fellBack) {
    response = await requestModel(FALLBACK_MODEL, prompt, apiKey);
    requestedModel = FALLBACK_MODEL;
  }

  if (!response.ok) {
    let detail = "";
    try {
      const errorData = await response.json();
      if (typeof errorData?.error?.message === "string") {
        detail = errorData.error.message;
      }
    } catch {
      detail = "The service returned an unreadable error response.";
    }

    const errorDetail = detail || "Check your key and model name.";
    const message = fellBack
      ? `The primary AI model is busy. The fallback model returned an error (${response.status}): ${errorDetail}`
      : `The AI service returned an error (${response.status}): ${errorDetail}`;
    throw new GeminiApiError(`${message} [Model: ${requestedModel}]`);
  }

  try {
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof text !== "string" || !text.trim()) {
      throw new GeminiApiError("The AI returned an empty response.");
    }
    return text.replace(/```json|```/g, "").trim();
  } catch (error) {
    if (error instanceof GeminiApiError) throw error;
    throw new GeminiApiError("The AI reply could not be read.");
  }
}
