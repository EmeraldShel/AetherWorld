/**
 * Safe external URL helpers.
 * Only http(s) URLs are considered openable.
 */

export function isSafeHttpUrl(value: string | null | undefined): boolean {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const url = new URL(trimmed);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

/** Open only safe http(s) URLs with noopener/noreferrer. Returns false if rejected. */
export function openSafeUrl(value: string | null | undefined): boolean {
  if (!isSafeHttpUrl(value)) return false;
  window.open(value!.trim(), '_blank', 'noopener,noreferrer');
  return true;
}
