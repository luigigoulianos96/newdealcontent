const PROPERTY_CODE_REGEX = /(?<!\d)(\d+\s*[-‐‑‒–—−﹘﹣]\s*\d+)(?!\d)/gu;

function normalizeDash(value: string): string {
  return value.replace(/[-‐‑‒–—−﹘﹣]/g, '-');
}

export function normalizePropertyCode(value: string): string {
  const compact = normalizeDash(value).trim().replace(/\s*-\s*/g, '-');
  const match = compact.match(/(\d+-\d+)/);
  return match ? match[1] : compact;
}

export function isLikelyPropertyCode(value: string): boolean {
  const normalized = normalizePropertyCode(value);
  const parts = normalized.split('-');
  if (parts.length !== 2) {
    return false;
  }

  const [left, right] = parts;
  if (!/^\d+$/.test(left) || !/^\d+$/.test(right)) {
    return false;
  }

  if (left.length < 1 || left.length > 4 || right.length < 1 || right.length > 6) {
    return false;
  }

  const leftNumber = Number.parseInt(left, 10);
  const rightNumber = Number.parseInt(right, 10);

  // Skip likely year-month patterns (e.g. 2026-03).
  if (left.length === 4 && leftNumber >= 1900 && leftNumber <= 2100 && rightNumber <= 12) {
    return false;
  }

  return true;
}

export function extractPropertyCodes(value: string): string[] {
  if (!value) {
    return [];
  }

  const matches = [...value.matchAll(PROPERTY_CODE_REGEX)]
    .map((match) => match[1])
    .filter((candidate): candidate is string => Boolean(candidate))
    .map(normalizePropertyCode)
    .filter(isLikelyPropertyCode);

  return [...new Set(matches)];
}

export function extractFirstPropertyCode(value: string): string | undefined {
  const [first] = extractPropertyCodes(value);
  return first;
}
