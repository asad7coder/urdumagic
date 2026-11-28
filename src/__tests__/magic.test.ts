/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createMagicDom } from '../client/dom-walker.js';

describe('magic.ts - DOM Scanning & RTL', () => {
  let mockTranslate: any;

  beforeEach(() => {
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('dir');
    document.documentElement.removeAttribute('lang');
    mockTranslate = vi.fn().mockResolvedValue('اردو ترجمہ');
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should scan text nodes and exclude <script> and <style> tags', async () => {
    document.body.innerHTML = `
      <div id="target">Hello World</div>
      <script>const x = 1;</script>
      <style>.test { color: red; }</style>
      <span>Nested Text</span>
    `;

    const controller = createMagicDom(document, {
      debounceMs: 0,
      translate: mockTranslate
    });

    controller.snapshotAndMark();
    await controller.applyLanguage('ur');

    expect(mockTranslate).toHaveBeenCalledWith('Hello World', 'ur');
    expect(mockTranslate).toHaveBeenCalledWith('Nested Text', 'ur');
    expect(mockTranslate).not.toHaveBeenCalledWith('const x = 1;', 'ur');
    
    const div = document.getElementById('target');
    expect(div?.textContent).toBe('اردو ترجمہ');
    
    controller.destroy();
  });

  it('should set dir="rtl" and lang="ur" on the document when switching to Urdu', async () => {
    document.body.innerHTML = `<div id="el">Test</div>`;

    const controller = createMagicDom(document, {
      debounceMs: 0,
      translate: mockTranslate
    });

    await controller.applyLanguage('ur');

    expect(document.documentElement.getAttribute('dir')).toBe('rtl');
    expect(document.documentElement.getAttribute('lang')).toBe('ur');
    
    const style = document.getElementById('urdumagic-rtl-styles');
    expect(style).not.toBeNull();
    expect(style?.textContent).toContain('Noto Nastaliq Urdu');
    
    controller.destroy();
  });

  it('should restore dir="ltr" and lang="en" when switching back to English', async () => {
    const controller = createMagicDom(document, {
      debounceMs: 0,
      translate: mockTranslate
    });

    // First switch to Urdu
    await controller.applyLanguage('ur');
    expect(document.documentElement.getAttribute('dir')).toBe('rtl');

    // Then switch back to English
    await controller.applyLanguage('en');

    expect(document.documentElement.getAttribute('dir')).toBe('ltr');
    expect(document.documentElement.getAttribute('lang')).toBe('en');
    
    controller.destroy();
  });

  it('should translate placeholder and alt attributes without wrapping text nodes in spans', async () => {
    document.body.innerHTML = `
      <p id="greeting">Hello</p>
      <input id="search" placeholder="Search here" />
      <img id="logo" alt="Company Logo" />
    `;

    const controller = createMagicDom(document, {
      debounceMs: 0,
      translate: mockTranslate
    });

    await controller.applyLanguage('ur');

    expect(document.querySelectorAll('span[data-original-text]').length).toBe(0);
    expect(document.getElementById('greeting')?.textContent).toBe('اردو ترجمہ');
    expect(document.getElementById('search')?.getAttribute('placeholder')).toBe('اردو ترجمہ');
    expect(document.getElementById('logo')?.getAttribute('alt')).toBe('اردو ترجمہ');

    await controller.applyLanguage('en');

    expect(document.getElementById('greeting')?.textContent).toBe('Hello');
    expect(document.getElementById('search')?.getAttribute('placeholder')).toBe('Search here');
    expect(document.getElementById('logo')?.getAttribute('alt')).toBe('Company Logo');

    controller.destroy();
  });

  it('should skip Google Fonts link injection when loadRemoteFont is false', async () => {
    document.getElementById('urdumagic-font-link')?.remove();
    document.body.innerHTML = `<p>Hello</p>`;

    const controller = createMagicDom(document, {
      debounceMs: 0,
      translate: mockTranslate,
      loadRemoteFont: false,
    });

    await controller.applyLanguage('ur');

    expect(document.getElementById('urdumagic-font-link')).toBeNull();
    expect(document.getElementById('urdumagic-rtl-styles')).not.toBeNull();

    controller.destroy();
  });

  it('should translate only a targeted section without flipping <html> or other sections', async () => {
    document.body.innerHTML = `
      <nav id="navbar">Home</nav>
      <article id="article"><p>Welcome</p></article>
    `;

    const controller = createMagicDom(document, {
      debounceMs: 0,
      translate: mockTranslate,
    });

    await controller.translateSection('#article', 'ur');

    expect(document.documentElement.getAttribute('dir')).toBeNull();
    expect(document.getElementById('navbar')?.textContent).toBe('Home');
    expect(document.getElementById('article')?.getAttribute('dir')).toBe('rtl');
    expect(document.getElementById('article')?.getAttribute('lang')).toBe('ur');
    expect(document.getElementById('article')?.textContent).toBe('اردو ترجمہ');

    await controller.translateSection('#article', 'en');

    expect(document.getElementById('article')?.getAttribute('dir')).toBeNull();
    expect(document.getElementById('article')?.textContent).toBe('Welcome');

    controller.destroy();
  });

  it('should support bilingual line-wise translation and cleanup on English', async () => {
    document.body.innerHTML = `<p id="line1">Hello friend</p>`;

    const controller = createMagicDom(document, {
      debounceMs: 0,
      translate: mockTranslate,
    });

    await controller.translateLine('#line1', 'ur', 'bilingual');

    const line = document.getElementById('line1');
    const bilingual = line?.querySelector('[data-urdumagic-bilingual]');
    expect(line?.firstChild?.textContent).toBe('Hello friend');
    expect(bilingual?.textContent).toBe('اردو ترجمہ');
    expect(bilingual?.getAttribute('dir')).toBe('rtl');

    await controller.translateLine('#line1', 'en', 'bilingual');
    expect(line?.querySelector('[data-urdumagic-bilingual]')).toBeNull();

    controller.destroy();
  });

  it('should scope applyLanguage when rootSelector is configured', async () => {
    document.body.innerHTML = `
      <header id="hdr">Menu</header>
      <main class="only-this"><p>Content</p></main>
    `;

    const controller = createMagicDom(document, {
      debounceMs: 0,
      translate: mockTranslate,
      rootSelector: '.only-this',
    });

    await controller.applyLanguage('ur');

    expect(document.documentElement.getAttribute('dir')).toBeNull();
    expect(document.getElementById('hdr')?.textContent).toBe('Menu');
    expect(document.querySelector('.only-this')?.getAttribute('dir')).toBe('rtl');
    expect(document.querySelector('.only-this p')?.textContent).toBe('اردو ترجمہ');

    controller.destroy();
  });

  it('should attach inline line-translate buttons to headings and paragraphs when lineButtons is enabled', async () => {
    document.body.innerHTML = `
      <nav><p>Nav item</p></nav>
      <main>
        <h2 id="h">Welcome</h2>
        <p id="p">Hello world</p>
      </main>
    `;

    const controller = createMagicDom(document, {
      debounceMs: 0,
      translate: mockTranslate,
      lineButtons: { enabled: true, mode: 'bilingual' },
    });

    const hBtn = document.querySelector('#h > [data-urdumagic-line-btn]') as HTMLButtonElement | null;
    const pBtn = document.querySelector('#p > [data-urdumagic-line-btn]') as HTMLButtonElement | null;
    const navBtn = document.querySelector('nav [data-urdumagic-line-btn]');

    expect(hBtn).not.toBeNull();
    expect(pBtn).not.toBeNull();
    expect(navBtn).toBeNull();

    hBtn?.click();
    await new Promise((r) => setTimeout(r, 0));

    expect(document.querySelector('#h > [data-urdumagic-bilingual]')?.textContent).toBe('اردو ترجمہ');
    expect(hBtn?.dataset.active).toBe('true');

    controller.destroy();
    expect(document.querySelectorAll('[data-urdumagic-line-btn]').length).toBe(0);
  });

  it('should attach section-translate buttons when sectionButtons is enabled', async () => {
    document.body.innerHTML = `
      <nav><section id="nav-sec">Nav</section></nav>
      <section id="hero-sec"><h2>Hello</h2><p>World</p></section>
      <section id="other-sec"><p>Untouched</p></section>
    `;

    const controller = createMagicDom(document, {
      debounceMs: 0,
      translate: mockTranslate,
      sectionButtons: { enabled: true },
    });

    const heroBtn = document.querySelector('#hero-sec > [data-urdumagic-section-btn]') as HTMLButtonElement | null;
    const navBtn = document.querySelector('#nav-sec > [data-urdumagic-section-btn]');
    expect(heroBtn).not.toBeNull();
    expect(navBtn).toBeNull();

    heroBtn?.click();
    await new Promise((r) => setTimeout(r, 0));

    expect(document.getElementById('hero-sec')?.getAttribute('dir')).toBe('rtl');
    expect(document.querySelector('#hero-sec h2')?.textContent).toBe('اردو ترجمہ');
    expect(document.querySelector('#other-sec p')?.textContent).toBe('Untouched');
    expect(heroBtn?.dataset.active).toBe('true');

    heroBtn?.click();
    await new Promise((r) => setTimeout(r, 0));

    expect(document.getElementById('hero-sec')?.getAttribute('dir')).toBeNull();
    expect(document.querySelector('#hero-sec h2')?.textContent).toBe('Hello');

    controller.destroy();
    expect(document.querySelectorAll('[data-urdumagic-section-btn]').length).toBe(0);
  });
});
