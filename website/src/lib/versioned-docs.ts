export interface VersionedDocPage {
  title: string;
  description: string;
  sections: Array<{
    heading: string;
    body: string;
    code?: {
      language: string;
      snippet: string;
    };
    bullets?: string[];
  }>;
}

type VersionSlugMap = Record<string, VersionedDocPage>;

export const VERSIONED_DOCS: Record<string, VersionSlugMap> = {
  "v0.4": {
    index: {
      title: "UrduMagic v0.4.0 Documentation",
      description:
        "Missing-Word Collector, runtime extendDictionary(), SSR/Next.js subpaths, and 10,000+ entry offline dictionary.",
      sections: [
        {
          heading: "What Changed in v0.4.0",
          body: "v0.4.0 added runtime dictionary extension and privacy-preserving missing-word tracking on top of the SSR and Next.js support from v0.3.0.",
          bullets: [
            "Added extendDictionary(words) with automatic cache invalidation.",
            "Added Missing-Word Collector (getMissingWords, exportMissingWords, clearMissingWords, removeMissingWord).",
            "Note: Section/Line-wise translation, morphological fallback, and urdumagic/packs were added in v0.5.0.",
          ],
        },
        {
          heading: "Installation",
          body: "Install the exact v0.4.0 release from npm:",
          code: {
            language: "bash",
            snippet: "npm install urdumagic@0.4.0",
          },
        },
      ],
    },
    quickstart: {
      title: "Quick Start (v0.4.0)",
      description: "Initialize UrduMagic with Missing-Word tracking and custom vocabularies.",
      sections: [
        {
          heading: "Browser Initialization",
          body: "Extend the dictionary and enable missing-word collection:",
          code: {
            language: "ts",
            snippet: `import { UrduMagic, extendDictionary } from "urdumagic";

extendDictionary({ "urdumagic": "اردو میجک" });

const magic = UrduMagic.init({
  defaultLang: "en",
  modes: ["en", "ur", "roman"],
  collectMissingWords: true,
});`,
          },
        },
      ],
    },
    "api-reference": {
      title: "API Reference (v0.4.0)",
      description: "APIs available in urdumagic@0.4.0.",
      sections: [
        {
          heading: "Key Additions in v0.4.0",
          body: "In addition to all v0.3.0 SSR and React APIs:",
          bullets: [
            "extendDictionary(words: Record<string, string>): void",
            "instance.getMissingWords(): MissingWordRecord[]",
            "instance.exportMissingWords(): string",
            "instance.clearMissingWords(): void",
            "instance.removeMissingWord(word: string): void",
          ],
        },
      ],
    },
  },

  "v0.3": {
    index: {
      title: "UrduMagic v0.3.0 Documentation",
      description:
        "Server-Side Rendering (SSR), Next.js subpath exports, and 100% offline whole-site translation.",
      sections: [
        {
          heading: "What Changed in v0.3.0",
          body: "v0.3.0 introduced Node.js / Next.js SSR support via node-html-parser and modular subpath exports while keeping the 10,000+ entry offline dictionary.",
          bullets: [
            "Added UrduMagic.renderToString(html, targetLang, config?) for SSR HTML translation.",
            "Added subpath exports: urdumagic/react, urdumagic/server, urdumagic/next, urdumagic/react-server.",
            "Added automatic dir=\"rtl\" and Noto Nastaliq Urdu font injection.",
            "Note: extendDictionary() and Missing-Word Collector were added later in v0.4.0.",
          ],
        },
        {
          heading: "Installation",
          body: "Install the exact v0.3.0 release from npm:",
          code: {
            language: "bash",
            snippet: "npm install urdumagic@0.3.0",
          },
        },
      ],
    },
    quickstart: {
      title: "Quick Start (v0.3.0)",
      description: "Initialize UrduMagic in the browser or render HTML on the server.",
      sections: [
        {
          heading: "Browser Initialization",
          body: "Initialize UrduMagic with offline strategy and automatic DOM scanning:",
          code: {
            language: "ts",
            snippet: `import { UrduMagic } from "urdumagic";

const magic = UrduMagic.init({
  defaultLang: "en",
  modes: ["en", "ur", "roman"],
  showSwitcher: true,
  strategy: "offline",
  performance: { debounceMs: 300 },
});`,
          },
        },
        {
          heading: "Server-Side Rendering (SSR)",
          body: "Translate raw HTML strings on the server with automatic dir=\"rtl\":",
          code: {
            language: "ts",
            snippet: `import { renderToString } from "urdumagic/server";

const urduHtml = await renderToString("<h1>Welcome</h1>", "ur");`,
          },
        },
      ],
    },
    "api-reference": {
      title: "API Reference (v0.3.0)",
      description: "Static and instance methods available in urdumagic@0.3.0.",
      sections: [
        {
          heading: "Static Methods",
          body: "Available directly on the UrduMagic class:",
          bullets: [
            "UrduMagic.init(config: UrduMagicConfig): UrduMagicInstance",
            "UrduMagic.getInstance(): UrduMagicInstance | undefined",
            "UrduMagic.renderToString(html, targetLang, config?): Promise<string>",
            "UrduMagic.autoTranslate(text, targetLang): Promise<string>",
            "UrduMagic.detectScript(text): ScriptType",
            "UrduMagic.fromEnglish(text): { urdu, roman, confidence }",
            "UrduMagic.toUrdu(text): string / UrduMagic.toRoman(text): string",
          ],
        },
        {
          heading: "Subpath Exports",
          body: "Modular entry points introduced in v0.3.0:",
          bullets: [
            "urdumagic — Core browser & Node entry",
            "urdumagic/react — useUrduMagic, UrduMagicProvider, useUrduMagicContext",
            "urdumagic/server — renderToString",
            "urdumagic/next — withUrduMagic, urduMagicMiddleware, generateUrduParams",
            "urdumagic/react-server — <UrduText /> Server Component",
          ],
        },
      ],
    },
  },

  "v0.2": {
    index: {
      title: "UrduMagic v0.2.0 Documentation",
      description:
        "100% offline-first architecture with a 10,000+ entry dictionary, TreeWalker DOM scanning, and LRU caching.",
      sections: [
        {
          heading: "What Changed in v0.2.0",
          body: "v0.2.0 removed all external network/API dependencies and introduced the offline 10,000+ entry dictionary and TreeWalker DOM pipeline.",
          bullets: [
            "100% offline translation — strategy must be 'offline'.",
            "Added UrduMagic.fromEnglish(text) with confidence scoring ('full' | 'partial' | 'none').",
            "Replaced recursive DOM traversal with TreeWalker + requestIdleCallback batching.",
            "Note: SSR (renderToString) and subpath exports (urdumagic/react, urdumagic/next) were added in v0.3.0.",
          ],
        },
        {
          heading: "Installation",
          body: "Install the exact v0.2.0 release from npm:",
          code: {
            language: "bash",
            snippet: "npm install urdumagic@0.2.0",
          },
        },
      ],
    },
    quickstart: {
      title: "Quick Start (v0.2.0)",
      description: "Use UrduMagic v0.2.0 in browser or Node.js environments.",
      sections: [
        {
          heading: "Initialize Whole-Site Translation",
          body: "Call UrduMagic.init() once in your client bundle:",
          code: {
            language: "ts",
            snippet: `import { UrduMagic } from "urdumagic";

const magic = UrduMagic.init({
  defaultLang: "en",
  modes: ["en", "ur", "roman"],
  showSwitcher: true,
  strategy: "offline",
  performance: { debounceMs: 300 },
});`,
          },
        },
        {
          heading: "Offline English Lookup",
          body: "Translate English phrases synchronously with confidence scoring:",
          code: {
            language: "ts",
            snippet: `const result = UrduMagic.fromEnglish("how are you");
// { urdu: "آپ کیسے ہیں", roman: "aap kaise hain", confidence: "full" }`,
          },
        },
      ],
    },
    "api-reference": {
      title: "API Reference (v0.2.0)",
      description: "Methods available in urdumagic@0.2.0.",
      sections: [
        {
          heading: "Instance & Static Methods",
          body: "Core API in v0.2.0:",
          bullets: [
            "UrduMagic.init(config): UrduMagicInstance",
            "UrduMagic.fromEnglish(text): { urdu, roman, confidence }",
            "UrduMagic.toUrdu(text): string",
            "UrduMagic.toRoman(text): string",
            "UrduMagic.detectScript(text): ScriptType",
            "instance.switchLang(lang): void",
            "instance.translate(text, targetLang): Promise<string>",
            "instance.destroy(): void",
          ],
        },
      ],
    },
  },

  "v0.1": {
    index: {
      title: "UrduMagic v0.1.x Documentation",
      description:
        "Initial release (v0.1.0 / v0.1.1) focused on Roman Urdu ↔ Urdu script transliteration, script detection, and plugin-based translation.",
      sections: [
        {
          heading: "Overview of v0.1.x",
          body: "The v0.1.x series focused on fast client-side Roman Urdu ↔ Urdu script transliteration, script detection, and pluggable translation providers (such as LibreTranslateTranslator).",
          bullets: [
            "Roman Urdu ↔ Urdu script transliteration (toUrdu / toRoman).",
            "Script detection (detectScript, hasUrduWords, isRomanUrdu, isUrduScript).",
            "Pluggable TranslatorPlugin interface (replaced by 100% offline dictionary in v0.2.0).",
          ],
        },
        {
          heading: "Installation",
          body: "Install the v0.1.x release from npm:",
          code: {
            language: "bash",
            snippet: "npm install urdumagic@0.1.1",
          },
        },
      ],
    },
    quickstart: {
      title: "Quick Start (v0.1.x)",
      description: "Basic transliteration and DOM switcher setup in v0.1.x.",
      sections: [
        {
          heading: "Transliteration & Detection",
          body: "Convert between Roman Urdu and Urdu script:",
          code: {
            language: "ts",
            snippet: `import { UrduMagic, detectScript } from "urdumagic";

const urdu = UrduMagic.toUrdu("salam, kya hal hai?");
const roman = UrduMagic.toRoman(urdu);
const script = detectScript(urdu); // "arabic"`,
          },
        },
      ],
    },
    "api-reference": {
      title: "API Reference (v0.1.x)",
      description: "Exports available in urdumagic@0.1.0 / 0.1.1.",
      sections: [
        {
          heading: "Core Exports",
          body: "Main functions and types in v0.1.x:",
          bullets: [
            "UrduMagic.init(config): UrduMagicInstance",
            "UrduMagic.toUrdu(text): string / UrduMagic.toRoman(text): string",
            "detectScript(text), hasUrduWords(text), isRomanUrdu(text), isUrduScript(text)",
            "transliterateWithTiming(text, target), processMixedAuto(text, target)",
            "LibreTranslateTranslator, createManagedTranslator",
          ],
        },
      ],
    },
  },
};
