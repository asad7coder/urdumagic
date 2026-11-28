import { lookupWord, lookupUrduToEnglish } from '../core/dictionary-loader.js';
import { toRoman } from '../core/transliterator.js';

const EDGE_PUNCT_RE = /^([.,/#!$%^&*;:{}=\-_`~()?[\]"']*)(.*?)([.,/#!$%^&*;:{}=\-_`~()?[\]"']*)$/;

function lookupWithMorphology(cleanWord: string): string | undefined {
  const direct = lookupWord(cleanWord);
  if (direct) return direct;

  if (cleanWord.length <= 3) return undefined;

  const candidates: string[] = [];

  // Plurals: -ies -> -y, -es -> "", -s -> ""
  if (cleanWord.endsWith('ies') && cleanWord.length > 4) {
    candidates.push(cleanWord.slice(0, -3) + 'y');
  }
  if (cleanWord.endsWith('es') && cleanWord.length > 4) {
    candidates.push(cleanWord.slice(0, -2));
  }
  if (
    cleanWord.endsWith('s') &&
    !cleanWord.endsWith('ss') &&
    !cleanWord.endsWith('us') &&
    !cleanWord.endsWith('is')
  ) {
    candidates.push(cleanWord.slice(0, -1));
  }

  // Progressive: -ing -> "", -e, or undoubled consonant (running -> run)
  if (cleanWord.endsWith('ing') && cleanWord.length > 5) {
    const stem = cleanWord.slice(0, -3);
    candidates.push(stem, stem + 'e');
    if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
      candidates.push(stem.slice(0, -1));
    }
  }

  // Past / participle: -ied -> -y, -ed -> "", -e, or undoubled consonant
  if (cleanWord.endsWith('ied') && cleanWord.length > 4) {
    candidates.push(cleanWord.slice(0, -3) + 'y');
  }
  if (cleanWord.endsWith('ed') && cleanWord.length > 4) {
    const stem = cleanWord.slice(0, -2);
    candidates.push(stem, stem + 'e');
    if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
      candidates.push(stem.slice(0, -1));
    }
  }

  // Adverbs / comparatives / superlatives
  if (cleanWord.endsWith('ly') && cleanWord.length > 4) {
    candidates.push(cleanWord.slice(0, -2));
  }
  if (cleanWord.endsWith('er') && cleanWord.length > 4) {
    const stem = cleanWord.slice(0, -2);
    candidates.push(stem, stem + 'e');
  }
  if (cleanWord.endsWith('est') && cleanWord.length > 5) {
    const stem = cleanWord.slice(0, -3);
    candidates.push(stem, stem + 'e');
  }

  for (const candidate of candidates) {
    const match = lookupWord(candidate);
    if (match) return match;
  }

  return undefined;
}

export class EnglishEngine {
  private static cleanToken(text: string): string {
    return text.replace(/[.,/#!$%^&*;:{}=\-_`~()?[\]"']/g, '').toLowerCase().trim();
  }

  /**
   * Translates English text to Urdu script using the offline dictionary.
   * Performs exact phrase lookup first, then falls back to word-by-word
   * (with lightweight morphological suffix matching) while preserving punctuation.
   */
  static translateToUrdu(text: string, onMissing?: (word: string) => void): string {
    const trimmed = text.trim();
    if (!trimmed) return text;

    const lower = trimmed.toLowerCase();

    // Try exact match (phrase-level)
    const exact = lookupWord(lower) ?? lookupWord(this.cleanToken(lower));
    if (exact) return exact;

    // Try word by word — preserve original casing & punctuation for fallback
    const words = trimmed.split(/\s+/);
    const results = words.map(word => {
      const matchParts = word.match(EDGE_PUNCT_RE);
      const lead = matchParts?.[1] ?? '';
      const core = matchParts?.[2] ?? word;
      const trail = matchParts?.[3] ?? '';

      const cleanWord = this.cleanToken(core);
      if (!cleanWord) return word;

      const match = lookupWithMorphology(cleanWord);
      if (match) return `${lead}${match}${trail}`;

      // Unknown — invoke the collector callback, then return original unchanged
      onMissing?.(core || word);
      return word;
    });
    return results.join(' ');
  }

  /**
   * Translates English text to Roman Urdu using the offline dictionary.
   */
  static translateToRoman(text: string, onMissing?: (word: string) => void): string {
    const trimmed = text.trim();
    if (!trimmed) return text;

    // Pass original text (not lower) to preserve casing in fallback/collection
    const urdu = this.translateToUrdu(trimmed, onMissing);
    if (urdu !== trimmed) {
      return toRoman(urdu);
    }

    return text;
  }

  /**
   * Translates Urdu script back to English using the offline reverse index.
   * Preserves unknown tokens unchanged.
   */
  static translateToEnglish(text: string): string {
    const trimmed = text.trim();
    if (!trimmed) return text;

    const exact = lookupUrduToEnglish(trimmed);
    if (exact) return exact;

    const words = trimmed.split(/\s+/);
    const results = words.map(word => {
      const matchParts = word.match(EDGE_PUNCT_RE);
      const lead = matchParts?.[1] ?? '';
      const core = matchParts?.[2] ?? word;
      const trail = matchParts?.[3] ?? '';
      if (!core) return word;

      const match = lookupUrduToEnglish(core);
      return match ? `${lead}${match}${trail}` : word;
    });
    return results.join(' ');
  }

  /**
   * Returns confidence level based on dictionary coverage.
   */
  static getConfidence(text: string): 'full' | 'partial' | 'none' {
    const lower = text.toLowerCase().trim();
    if (lookupWord(lower) ?? lookupWord(this.cleanToken(lower))) return 'full';

    const words = lower.split(/\s+/).map(w => this.cleanToken(w)).filter(Boolean);
    const matched = words.filter(w => lookupWithMorphology(w));

    if (matched.length === words.length && words.length > 0) return 'full';
    if (matched.length > 0) return 'partial';
    return 'none';
  }
}
