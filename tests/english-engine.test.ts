import { describe, it, expect } from 'vitest';
import { UrduMagic, extendDictionary } from '../src';
import { UI_PACK, ECOMMERCE_PACK, ERRORS_PACK } from '../src/packs';

describe('EnglishEngine / fromEnglish', () => {
  it('should translate common phrases correctly (exact match)', () => {
    const result = UrduMagic.fromEnglish('how are you');
    expect(result.urdu).toBe('آپ کیسے ہیں');
    expect(result.confidence).toBe('full');
  });

  it('should handle case insensitivity', () => {
    const result = UrduMagic.fromEnglish('HOW ARE YOU');
    expect(result.urdu).toBe('آپ کیسے ہیں');
    expect(result.confidence).toBe('full');
  });

  it('should handle partial matches with unknown words', () => {
    const result = UrduMagic.fromEnglish('hello antigravity');
    expect(result.confidence).toBe('partial');
    expect(result.urdu).toContain('سلام');
    expect(result.urdu).toContain('antigravity');
  });

  it('should handle Islamic terms', () => {
    const result = UrduMagic.fromEnglish('alhamdulillah');
    expect(result.urdu).toBe('الحمدللہ');
    expect(result.confidence).toBe('full');
  });

  it('should handle technology terms', () => {
    const result = UrduMagic.fromEnglish('download software');
    expect(result.confidence).toBe('full'); 
    expect(result.urdu).toBe('ڈاؤن لوڈ سافٹ ویئر');
  });

  it('should return none for completely unknown text', () => {
    const result = UrduMagic.fromEnglish('xyzabc123');
    expect(result.confidence).toBe('none');
    expect(result.urdu).toBe('xyzabc123');
  });

  it('should handle mixed punctuation', () => {
    const result = UrduMagic.fromEnglish('hello!');
    expect(result.urdu).toBe('سلام');
  });

  it('should preserve punctuation in multi-word sentences with unknown words', () => {
    const result = UrduMagic.fromEnglish('hello, antigravity!');
    expect(result.urdu).toBe('سلام, antigravity!');
  });

  it('should support reverse Urdu to English lookup via autoTranslate', async () => {
    const english = await UrduMagic.autoTranslate('سلام', 'en');
    expect(english.toLowerCase()).toBe('hello');
  });

  it('should support morphological suffix fallback for plurals and inflections', () => {
    const books = UrduMagic.fromEnglish('books');
    expect(books.confidence).toBe('full');
    expect(books.urdu).toBe('کتاب');

    const downloading = UrduMagic.fromEnglish('downloading');
    expect(downloading.confidence).toBe('full');
    expect(downloading.urdu).toBe('ڈاؤن لوڈ');
  });

  it('should support extending dictionary with optional domain packs', () => {
    expect(Object.keys(UI_PACK).length).toBeGreaterThan(10);
    expect(Object.keys(ECOMMERCE_PACK).length).toBeGreaterThan(10);
    expect(Object.keys(ERRORS_PACK).length).toBeGreaterThan(5);

    extendDictionary(UI_PACK);
    const res = UrduMagic.fromEnglish('dashboard');
    expect(res.urdu).toBe('ڈیش بورڈ');
    expect(res.confidence).toBe('full');
  });
});
