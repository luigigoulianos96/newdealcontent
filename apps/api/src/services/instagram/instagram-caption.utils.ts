import { extractPropertyCodes, normalizePropertyCode } from '../../utils/property-code';

const KEYWORD_SCOPED_PROPERTY_CODE_REGEX =
  /(?:Κωδ(?:\.|ικός|ικο[σς])?|Code)[^0-9]{0,80}(\d+\s*[-‐‑‒–—−﹘﹣]\s*\d+)/giu;

export { normalizePropertyCode };

export function extractPropertyCodesFromCaption(caption: string): string[] {
  if (!caption) {
    return [];
  }

  const keywordMatches = [...caption.matchAll(KEYWORD_SCOPED_PROPERTY_CODE_REGEX)]
    .map((match) => match[1])
    .filter((value): value is string => Boolean(value))
    .map(normalizePropertyCode);
  const genericMatches = extractPropertyCodes(caption);

  return [...new Set([...keywordMatches, ...genericMatches])];
}
