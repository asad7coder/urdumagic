export interface DocVersionInfo {
  id: string;
  label: string;
  npmVersion: string;
  released: string;
  summary: string;
  isLatest?: boolean;
}

export const DOC_VERSIONS: DocVersionInfo[] = [
  {
    id: "v0.5",
    label: "v0.5.0 (Latest)",
    npmVersion: "0.5.0",
    released: "2026-11-28",
    summary: "Section-only & line-wise translation, morphological fallback, urdumagic/packs, WeakMap DOM walker.",
    isLatest: true,
  },
  {
    id: "v0.4",
    label: "v0.4.0",
    npmVersion: "0.4.0",
    released: "2026-09-25",
    summary: "Missing-Word Collector, extendDictionary(), React/SSR/Next.js subpaths.",
  },
  {
    id: "v0.3",
    label: "v0.3.0",
    npmVersion: "0.3.0",
    released: "2026-07-15",
    summary: "Server-Side Rendering (renderToString), subpath exports (react, server, next), and RTL.",
  },
  {
    id: "v0.2",
    label: "v0.2.0",
    npmVersion: "0.2.0",
    released: "2026-05-06",
    summary: "100% offline-first transition, 10,000+ entry dictionary, fromEnglish(), and TreeWalker DOM.",
  },
  {
    id: "v0.1",
    label: "v0.1.x (0.1.0 / 0.1.1)",
    npmVersion: "0.1.1",
    released: "2026-03-01",
    summary: "Initial release with Roman Urdu ↔ Urdu transliteration, detectScript, and TranslatorPlugin.",
  },
];

export const LATEST_VERSION_ID = "v0.5";

export function getDocVersion(versionId: string): DocVersionInfo | undefined {
  return DOC_VERSIONS.find((v) => v.id === versionId);
}

/**
 * Extracts the version prefix from a `/docs/...` pathname.
 * Returns `v0.4` (latest) when no explicit version segment is present.
 */
export function detectVersionFromPath(pathname: string): string {
  const match = pathname.match(/^\/docs\/(v0\.\d+)(?:\/|$)/);
  if (match && getDocVersion(match[1])) {
    return match[1];
  }
  return LATEST_VERSION_ID;
}

/**
 * Maps a base `/docs/...` link to a versioned `/docs/<version>/...` link
 * when viewing an older version.
 */
export function resolveVersionedHref(baseHref: string, versionId: string): string {
  if (versionId === LATEST_VERSION_ID) {
    return baseHref;
  }
  if (baseHref === "/docs") {
    return `/docs/${versionId}`;
  }
  const sub = baseHref.replace(/^\/docs\//, "");
  // Map all subpages to supported versioned slugs
  if (sub === "quickstart" || sub === "api-reference") {
    return `/docs/${versionId}/${sub}`;
  }
  return `/docs/${versionId}`;
}
