export function extractJson(text: string): string {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) return fenceMatch[1].trim();

  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start !== -1 && end !== -1 && end > start) {
    return trimmed.slice(start, end + 1);
  }

  return trimmed;
}

export function parseJsonSafe<T>(text: string): T {
  const jsonStr = extractJson(text);
  try {
    return JSON.parse(jsonStr) as T;
  } catch {
    throw new Error('Failed to parse AI response as JSON');
  }
}
