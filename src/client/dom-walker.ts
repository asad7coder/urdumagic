import { debounce } from '../core/debounce.js';
import type { LangMode } from './ui-switcher.js';
import { applyUrduRtl, clearUrduRtl, applyElementRtl, clearElementRtl, ensureUrduStyles } from './rtl.js';

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'CODE',
  'PRE',
  'KBD',
  'SAMP',
  'INPUT',
  'TEXTAREA',
  'SELECT',
  'BUTTON',
  'NOSCRIPT',
  'IFRAME',
]);

const TRANSLATABLE_ATTRS = ['placeholder', 'alt', 'title', 'aria-label'] as const;

export interface MagicDomOptions {
  readonly debounceMs: number;
  readonly translate: (text: string, targetLang: 'ur' | 'en' | 'roman') => Promise<string>;
  readonly loadRemoteFont?: boolean;
  readonly rootSelector?: string;
  readonly lineButtons?: boolean | {
    enabled?: boolean;
    selector?: string;
    mode?: 'replace' | 'bilingual';
    targetLang?: 'ur' | 'roman';
  };
  readonly sectionButtons?: boolean | {
    enabled?: boolean;
    selector?: string;
    targetLang?: 'ur' | 'roman';
  };
}

export interface MagicDomController {
  snapshotAndMark(): void;
  applyLanguage(lang: LangMode): Promise<void>;
  translateSection(target: string | Element, lang: LangMode): Promise<void>;
  translateLine(target: string | Element, lang: LangMode, mode?: 'replace' | 'bilingual'): Promise<void>;
  destroy(): void;
}

function isInHead(el: Element, doc: Document): boolean {
  return doc.head.contains(el);
}

function isSkippedForAttributes(el: Element, doc: Document): boolean {
  if (!(el instanceof HTMLElement)) return true;
  if (isInHead(el, doc)) return true;
  const tag = el.tagName.toUpperCase();
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'IFRAME') return true;
  if (el.closest('[contenteditable="true"]') !== null) return true;
  if (el.closest('[data-no-translate]') !== null || el.closest('[data-skip-translate]') !== null)
    return true;
  if (el.getAttribute('lang') === 'en') return true;
  return false;
}

function shouldSkipElement(el: Element, doc: Document): boolean {
  if (isSkippedForAttributes(el, doc)) return true;
  if (SKIP_TAGS.has(el.tagName.toUpperCase())) return true;
  return false;
}

/**
 * Create a DOM translation controller that snapshots text nodes and attributes
 * in WeakMaps (without wrapping text nodes in extra <span> elements) and
 * reapplies translations using `node.nodeValue` only.
 */
export function createMagicDom(doc: Document, opts: MagicDomOptions): MagicDomController {
  let observer: MutationObserver | undefined;
  let cancelled = false;
  let currentLang: LangMode = 'en';
  let isTranslating = false;

  const originalTexts = new WeakMap<Text, string>();
  const trackedTextNodes = new Set<Text>();
  const originalAttrs = new WeakMap<Element, Map<string, string>>();
  const trackedAttrElements = new Set<Element>();

  const BILINGUAL_ATTR = 'data-urdumagic-bilingual';

  const snapshotRoot = (root: Element): { texts: Text[]; attrs: Element[] } => {
    const texts: Text[] = [];
    const attrs: Element[] = [];

    const walker = doc.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          if (parent.closest(`[${BILINGUAL_ATTR}]`) !== null) return NodeFilter.FILTER_REJECT;
          if (parent.closest('[data-urdumagic-line-btn], [data-urdumagic-section-btn]') !== null) return NodeFilter.FILTER_REJECT;
          if (shouldSkipElement(parent, doc)) return NodeFilter.FILTER_REJECT;
          if (!node.nodeValue?.trim()) return NodeFilter.FILTER_SKIP;
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    let node: Node | null;
    while ((node = walker.nextNode())) {
      const txtNode = node as Text;
      if (!originalTexts.has(txtNode)) {
        originalTexts.set(txtNode, txtNode.nodeValue ?? '');
        trackedTextNodes.add(txtNode);
      }
      texts.push(txtNode);
    }

    const selector = TRANSLATABLE_ATTRS.map((a) => `[${a}]`).join(',');
    const candidates: Element[] = [];
    if (TRANSLATABLE_ATTRS.some((a) => root.hasAttribute(a))) {
      candidates.push(root);
    }
    root.querySelectorAll(selector).forEach((el) => candidates.push(el));

    candidates.forEach((el) => {
      if (isSkippedForAttributes(el, doc)) return;
      let map = originalAttrs.get(el);
      let hasAttr = false;
      for (const attr of TRANSLATABLE_ATTRS) {
        const val = el.getAttribute(attr);
        if (val && val.trim()) {
          hasAttr = true;
          if (!map) {
            map = new Map<string, string>();
            originalAttrs.set(el, map);
            trackedAttrElements.add(el);
          }
          if (!map.has(attr)) {
            map.set(attr, val);
          }
        }
      }
      if (hasAttr) attrs.push(el);
    });

    return { texts, attrs };
  };

  const getRoots = (): Element[] => {
    if (doc.body === null) return [];
    if (opts.rootSelector) {
      return Array.from(doc.querySelectorAll(opts.rootSelector));
    }
    return [doc.body];
  };

  const snapshotAndMark = (): void => {
    if (doc.body === null || isTranslating) return;
    for (const root of getRoots()) {
      snapshotRoot(root);
    }
  };

  const applyToTargets = async (
    textNodes: Iterable<Text>,
    attrElements: Iterable<Element>,
    lang: LangMode,
  ): Promise<void> => {
    if (lang === 'en') {
      for (const txtNode of textNodes) {
        if (!txtNode.isConnected) {
          trackedTextNodes.delete(txtNode);
          continue;
        }
        const original = originalTexts.get(txtNode);
        if (original !== undefined) txtNode.nodeValue = original;
      }
      for (const el of attrElements) {
        if (!el.isConnected) {
          trackedAttrElements.delete(el);
          continue;
        }
        const map = originalAttrs.get(el);
        if (map) {
          for (const [attr, val] of map.entries()) {
            el.setAttribute(attr, val);
          }
        }
      }
      return;
    }

    const activeNodes: Text[] = [];
    for (const txtNode of textNodes) {
      if (!txtNode.isConnected) {
        trackedTextNodes.delete(txtNode);
        continue;
      }
      activeNodes.push(txtNode);
    }

    const targetLang = lang === 'roman' ? 'roman' : 'ur';
    const BATCH_SIZE = 20;

    for (let i = 0; i < activeNodes.length; i += BATCH_SIZE) {
      if (cancelled) break;
      const chunk = activeNodes.slice(i, i + BATCH_SIZE);

      await Promise.all(
        chunk.map(async (txtNode) => {
          const original = originalTexts.get(txtNode) ?? '';
          const trimmed = original.trim();
          if (!trimmed) return;
          const leadWs = original.match(/^\s*/)?.[0] ?? '';
          const trailWs = original.match(/\s*$/)?.[0] ?? '';
          const out = await opts.translate(trimmed, targetLang);
          txtNode.nodeValue = `${leadWs}${out}${trailWs}`;
        })
      );

      await new Promise(resolve => {
        if (typeof requestIdleCallback !== 'undefined') {
          requestIdleCallback(resolve);
        } else {
          setTimeout(resolve, 0);
        }
      });
    }

    for (const el of attrElements) {
      if (cancelled) break;
      if (!el.isConnected) {
        trackedAttrElements.delete(el);
        continue;
      }
      const map = originalAttrs.get(el);
      if (!map) continue;
      await Promise.all(
        Array.from(map.entries()).map(async ([attr, originalVal]) => {
          const out = await opts.translate(originalVal.trim(), targetLang);
          el.setAttribute(attr, out);
        })
      );
    }
  };

  const applyLanguageInner = async (lang: LangMode): Promise<void> => {
    if (cancelled || isTranslating) return;
    isTranslating = true;

    try {
      if (opts.rootSelector) {
        const roots = getRoots();
        for (const root of roots) {
          if (lang === 'ur') {
            applyElementRtl(doc, root, { loadRemoteFont: opts.loadRemoteFont });
          } else {
            clearElementRtl(root);
          }
        }
      } else {
        if (lang === 'ur') {
          applyUrduRtl(doc, { loadRemoteFont: opts.loadRemoteFont });
        } else {
          clearUrduRtl(doc);
        }
      }

      await applyToTargets(trackedTextNodes, trackedAttrElements, lang);
    } finally {
      isTranslating = false;
    }
  };

  const resolveTargets = (target: string | Element): Element[] => {
    if (typeof target === 'string') {
      return Array.from(doc.querySelectorAll(target));
    }
    return target ? [target] : [];
  };

  const translateSection = async (target: string | Element, lang: LangMode): Promise<void> => {
    if (cancelled) return;
    const elements = resolveTargets(target);
    if (elements.length === 0) return;

    isTranslating = true;
    try {
      for (const el of elements) {
        const { texts, attrs } = snapshotRoot(el);
        if (lang === 'ur') {
          applyElementRtl(doc, el, { loadRemoteFont: opts.loadRemoteFont });
        } else {
          clearElementRtl(el);
        }
        await applyToTargets(texts, attrs, lang);
      }
    } finally {
      isTranslating = false;
    }
  };

  const translateLine = async (
    target: string | Element,
    lang: LangMode,
    mode: 'replace' | 'bilingual' = 'replace',
  ): Promise<void> => {
    if (mode === 'replace') {
      await translateSection(target, lang);
      return;
    }

    if (cancelled) return;
    const elements = resolveTargets(target);
    isTranslating = true;
    try {
      for (const el of elements) {
        const existing = el.querySelector(`:scope > [${BILINGUAL_ATTR}]`);
        if (lang === 'en') {
          existing?.remove();
          continue;
        }

        // Snapshot original text before inserting bilingual span
        const { texts } = snapshotRoot(el);
        const sourceText = texts.map((t) => (originalTexts.get(t) ?? '').trim()).filter(Boolean).join(' ')
          || (el.textContent ?? '').trim();
        if (!sourceText) continue;

        const out = await opts.translate(sourceText, lang === 'roman' ? 'roman' : 'ur');
        const badge = existing ?? doc.createElement('span');
        badge.setAttribute(BILINGUAL_ATTR, 'true');
        badge.className = 'urdumagic-bilingual-line';
        badge.setAttribute('data-no-translate', 'true');
        (badge as HTMLElement).style.display = 'block';
        (badge as HTMLElement).style.marginTop = '0.25em';
        if (lang === 'ur') {
          ensureUrduStyles(doc, { loadRemoteFont: opts.loadRemoteFont });
          badge.setAttribute('dir', 'rtl');
          badge.setAttribute('lang', 'ur');
          (badge as HTMLElement).style.fontFamily = "'Noto Nastaliq Urdu', serif";
          (badge as HTMLElement).style.lineHeight = '2.2';
        } else {
          badge.setAttribute('dir', 'ltr');
          badge.removeAttribute('lang');
          (badge as HTMLElement).style.fontFamily = '';
          (badge as HTMLElement).style.lineHeight = '';
        }
        badge.textContent = out;
        if (!existing) {
          el.appendChild(badge);
        }
      }
    } finally {
      isTranslating = false;
    }
  };

  const LINE_BTN_ATTR = 'data-urdumagic-line-btn';
  const LINE_BTN_STYLE_ID = 'urdumagic-line-btn-styles';
  const SECTION_BTN_ATTR = 'data-urdumagic-section-btn';
  const SECTION_BTN_STYLE_ID = 'urdumagic-section-btn-styles';

  const sectionBtnConfig = (() => {
    if (!opts.sectionButtons) return null;
    if (opts.sectionButtons === true) {
      return { enabled: true, selector: 'section, article, [data-urdu-section]', targetLang: 'ur' as const };
    }
    if (opts.sectionButtons.enabled === false) return null;
    return {
      enabled: true,
      selector: opts.sectionButtons.selector ?? 'section, article, [data-urdu-section]',
      targetLang: opts.sectionButtons.targetLang ?? ('ur' as const),
    };
  })();

  const ensureSectionButtonStyles = (): void => {
    if (!sectionBtnConfig || doc.getElementById(SECTION_BTN_STYLE_ID)) return;
    const style = doc.createElement('style');
    style.id = SECTION_BTN_STYLE_ID;
    style.textContent = `
[${SECTION_BTN_ATTR}] {
  position: absolute;
  top: 12px;
  right: 16px;
  z-index: 20;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 9999px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: rgba(15, 23, 42, 0.72);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: rgba(255, 255, 255, 0.9);
  font-family: system-ui, -apple-system, sans-serif !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  line-height: 1.4 !important;
  cursor: pointer;
  opacity: 0.55;
  transition: opacity 0.15s ease, background 0.15s ease, border-color 0.15s ease;
}
*:hover > [${SECTION_BTN_ATTR}],
[${SECTION_BTN_ATTR}]:hover,
[${SECTION_BTN_ATTR}]:focus-visible,
[${SECTION_BTN_ATTR}][data-active="true"] {
  opacity: 1;
}
[${SECTION_BTN_ATTR}][data-active="true"] {
  background: #f59e0b;
  border-color: #f59e0b;
  color: #0f172a;
}
`;
    doc.head.appendChild(style);
  };

  const attachSectionButtons = (): void => {
    if (!sectionBtnConfig || doc.body === null) return;
    ensureSectionButtonStyles();

    const idleLabel = sectionBtnConfig.targetLang === 'roman' ? 'Roman' : 'اردو';
    for (const root of getRoots()) {
      const targets = root.querySelectorAll(sectionBtnConfig.selector);
      targets.forEach((el) => {
        if (!(el instanceof HTMLElement)) return;
        if (isSkippedForAttributes(el, doc)) return;
        if (el.closest('nav, header, footer, aside, #urdumagic-switcher') !== null) return;
        if (el.querySelector(`:scope > [${SECTION_BTN_ATTR}]`)) return;
        const text = (el.textContent ?? '').trim();
        if (text.length < 2) return;

        const computedPos = doc.defaultView?.getComputedStyle(el).position;
        if (!computedPos || computedPos === 'static') {
          el.style.position = 'relative';
        }

        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.setAttribute(SECTION_BTN_ATTR, 'true');
        btn.setAttribute('data-no-translate', 'true');
        btn.setAttribute('aria-label', 'Translate this section');
        btn.dataset.active = 'false';
        btn.textContent = idleLabel;

        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const isActive = btn.dataset.active === 'true';
          const nextLang: LangMode = isActive ? 'en' : sectionBtnConfig.targetLang;
          btn.dataset.active = isActive ? 'false' : 'true';
          btn.textContent = isActive ? idleLabel : 'EN ✕';
          void translateSection(el, nextLang);
        });

        el.appendChild(btn);
      });
    }
  };

  const lineBtnConfig = (() => {
    if (!opts.lineButtons) return null;
    if (opts.lineButtons === true) {
      return { enabled: true, selector: 'h1, h2, h3, h4, p', mode: 'bilingual' as const, targetLang: 'ur' as const };
    }
    if (opts.lineButtons.enabled === false) return null;
    return {
      enabled: true,
      selector: opts.lineButtons.selector ?? 'h1, h2, h3, h4, p',
      mode: opts.lineButtons.mode ?? ('bilingual' as const),
      targetLang: opts.lineButtons.targetLang ?? ('ur' as const),
    };
  })();

  const ensureLineButtonStyles = (): void => {
    if (!lineBtnConfig || doc.getElementById(LINE_BTN_STYLE_ID)) return;
    const style = doc.createElement('style');
    style.id = LINE_BTN_STYLE_ID;
    style.textContent = `
[${LINE_BTN_ATTR}] {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-inline-start: 8px;
  padding: 2px 8px;
  border-radius: 9999px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: rgba(15, 23, 42, 0.55);
  color: rgba(255, 255, 255, 0.85);
  font-family: system-ui, -apple-system, sans-serif !important;
  font-size: 11px !important;
  font-weight: 600 !important;
  line-height: 1.4 !important;
  cursor: pointer;
  vertical-align: middle;
  opacity: 0.45;
  transition: opacity 0.15s ease, background 0.15s ease, border-color 0.15s ease;
}
*:hover > [${LINE_BTN_ATTR}],
[${LINE_BTN_ATTR}]:hover,
[${LINE_BTN_ATTR}]:focus-visible,
[${LINE_BTN_ATTR}][data-active="true"] {
  opacity: 1;
}
[${LINE_BTN_ATTR}][data-active="true"] {
  background: #f59e0b;
  border-color: #f59e0b;
  color: #0f172a;
}
`;
    doc.head.appendChild(style);
  };

  const attachLineButtons = (): void => {
    if (!lineBtnConfig || doc.body === null) return;
    ensureLineButtonStyles();

    const idleLabel = lineBtnConfig.targetLang === 'roman' ? 'Roman' : 'اردو';
    for (const root of getRoots()) {
      const targets = root.querySelectorAll(lineBtnConfig.selector);
      targets.forEach((el) => {
        if (!(el instanceof HTMLElement)) return;
        if (isSkippedForAttributes(el, doc)) return;
        if (el.closest('nav, header, footer, aside, button, a, code, pre, #urdumagic-switcher') !== null) return;
        if (el.querySelector(`:scope > [${LINE_BTN_ATTR}]`)) return;
        const text = (el.textContent ?? '').trim();
        if (text.length < 2) return;

        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.setAttribute(LINE_BTN_ATTR, 'true');
        btn.setAttribute('data-no-translate', 'true');
        btn.setAttribute('aria-label', 'Translate this line');
        btn.dataset.active = 'false';
        btn.textContent = idleLabel;

        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const isActive = btn.dataset.active === 'true';
          const nextLang: LangMode = isActive ? 'en' : lineBtnConfig.targetLang;
          btn.dataset.active = isActive ? 'false' : 'true';
          btn.textContent = isActive ? idleLabel : 'EN ✕';
          void translateLine(el, nextLang, lineBtnConfig.mode);
        });

        el.appendChild(btn);
      });
    }
  };

  const debouncedHandleMutations = debounce(() => {
    if (cancelled || doc.body === null) return;
    snapshotAndMark();
    attachLineButtons();
    attachSectionButtons();
    void applyLanguageInner(currentLang);
  }, opts.debounceMs);

  const applyLanguage = async (lang: LangMode): Promise<void> => {
    currentLang = lang;
    await applyLanguageInner(lang);
  };

  const startObserver = (): void => {
    if (doc.body === null) return;
    observer = new MutationObserver((mutations) => {
      // LOCK CHECK — prevent infinite loop
      if (isTranslating) return;

      const relevantMutations = mutations.filter(m => {
        const targetEl = m.target as Element;
        if (targetEl.tagName === 'SCRIPT') return false;
        if (targetEl.closest?.(`[${LINE_BTN_ATTR}], [${SECTION_BTN_ATTR}], [${BILINGUAL_ATTR}]`)) return false;
        if (m.type === 'characterData' && trackedTextNodes.has(m.target as Text)) return false;
        return m.type === 'childList' || m.type === 'characterData';
      });

      if (relevantMutations.length === 0) return;

      debouncedHandleMutations();
    });
    observer.observe(doc.body, { subtree: true, childList: true, characterData: true });
  };

  snapshotAndMark();
  attachLineButtons();
  attachSectionButtons();
  startObserver();

  return {
    snapshotAndMark,
    applyLanguage,
    translateSection,
    translateLine,
    destroy(): void {
      cancelled = true;
      debouncedHandleMutations.cancel();
      observer?.disconnect();
      observer = undefined;
      doc.querySelectorAll(`[${LINE_BTN_ATTR}]`).forEach((b) => b.remove());
      doc.querySelectorAll(`[${SECTION_BTN_ATTR}]`).forEach((b) => b.remove());
      doc.querySelectorAll(`[${BILINGUAL_ATTR}]`).forEach((b) => b.remove());
      doc.getElementById(LINE_BTN_STYLE_ID)?.remove();
      doc.getElementById(SECTION_BTN_STYLE_ID)?.remove();
      trackedTextNodes.clear();
      trackedAttrElements.clear();
      clearUrduRtl(doc);
    },
  };
}
