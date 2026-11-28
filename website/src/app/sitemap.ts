import type { MetadataRoute } from "next"
import { DOC_VERSIONS, LATEST_VERSION_ID } from "@/lib/docs-versions"

const BASE_URL = "https://urdumagic.vercel.app"

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()

  const staticRoutes = [
    { path: "", priority: 1.0 },
    { path: "/docs", priority: 0.9 },
    { path: "/docs/quickstart", priority: 0.9 },
    { path: "/docs/api-reference", priority: 0.9 },
    { path: "/docs/custom-translator", priority: 0.8 },
    { path: "/docs/ai-prompt", priority: 0.8 },
    { path: "/docs/examples/react", priority: 0.8 },
    { path: "/docs/examples/nextjs", priority: 0.8 },
    { path: "/docs/examples/html", priority: 0.8 },
    { path: "/playground", priority: 0.9 },
  ]

  const entries: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: `${BASE_URL}${r.path}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: r.priority,
  }))

  for (const v of DOC_VERSIONS) {
    if (v.id === LATEST_VERSION_ID) continue
    entries.push(
      { url: `${BASE_URL}/docs/${v.id}`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
      { url: `${BASE_URL}/docs/${v.id}/quickstart`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
      { url: `${BASE_URL}/docs/${v.id}/api-reference`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    )
  }

  return entries
}
