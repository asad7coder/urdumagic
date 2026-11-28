const STYLE_ID = 'urdumagic-rtl-styles';
const FONT_LINK_ID = 'urdumagic-font-link';

export interface RtlOptions {
  /** Whether to inject Google Fonts stylesheet for Noto Nastaliq Urdu. @default true */
  loadRemoteFont?: boolean;
}

/**
 * Injects the Noto Nastaliq Urdu @font-face and layout reflow CSS into <head>.
 * This ensures Urdu text is legible and the layout flips correctly.
 */
function injectStyles(doc: Document, opts: RtlOptions = {}): void {
  const loadRemoteFont = opts.loadRemoteFont ?? true;

  // Inject Google Fonts link (when enabled)
  if (loadRemoteFont && !doc.getElementById(FONT_LINK_ID)) {
    const link = doc.createElement('link');
    link.id = FONT_LINK_ID;
    link.href = 'https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;700&display=swap';
    link.rel = 'stylesheet';
    doc.head.appendChild(link);
  }

  // Inject Styles
  if (doc.getElementById(STYLE_ID)) return;

  const style = doc.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    /* Layout Reflow Logic */
    [dir="rtl"] {
      text-align: right;
    }
    
    /* Apply beautiful Nastaliq font to Urdu text while preserving code/monospace & opt-out blocks */
    [lang="ur"] body,
    [lang="ur"] *:not(code):not(pre):not(kbd):not(samp):not(.font-mono):not([data-no-translate]):not([data-no-translate] *),
    [lang="ur"].urdumagic-bilingual-line {
      font-family: 'Noto Nastaliq Urdu', serif !important;
    }
    
    /* Optimize spacing for Nastaliq's tall cursive script */
    [lang="ur"] body,
    [lang="ur"].urdumagic-bilingual-line {
      line-height: 2.2 !important;
    }

    [lang="ur"] h1, [lang="ur"] h2, [lang="ur"] h3, 
    [lang="ur"] h4, [lang="ur"] h5, [lang="ur"] h6 {
      line-height: 2.5 !important;
    }
  `;
  doc.head.appendChild(style);
}

export function ensureUrduStyles(doc: Document, opts?: RtlOptions): void {
  injectStyles(doc, opts);
}

/**
 * Applies RTL direction, language markers, and Urdu typography.
 */
export function applyUrduRtl(doc: Document, opts?: RtlOptions): void {
  injectStyles(doc, opts);

  // 1. Root element RTL
  doc.documentElement.setAttribute('dir', 'rtl');
  doc.documentElement.setAttribute('lang', 'ur');
}

/**
 * Fully restores the page to LTR and removes Urdu-specific styling.
 */
export function clearUrduRtl(doc: Document): void {
  // 1. Restore root attributes
  doc.documentElement.setAttribute('dir', 'ltr');
  doc.documentElement.setAttribute('lang', 'en');

  // 2. Remove injected styles
  const styleTag = doc.getElementById(STYLE_ID);
  if (styleTag) {
    styleTag.remove();
  }
}

/**
 * Applies RTL direction and Urdu typography to a single section/element
 * without modifying <html>.
 */
export function applyElementRtl(doc: Document, el: Element, opts?: RtlOptions): void {
  injectStyles(doc, opts);
  el.setAttribute('dir', 'rtl');
  el.setAttribute('lang', 'ur');
}

/**
 * Clears section-level RTL attributes from a single element.
 */
export function clearElementRtl(el: Element): void {
  el.removeAttribute('dir');
  if (el.getAttribute('lang') === 'ur') {
    el.removeAttribute('lang');
  }
}
