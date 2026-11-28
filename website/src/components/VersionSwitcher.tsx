"use client"

import { usePathname, useRouter } from "next/navigation"
import { DOC_VERSIONS, LATEST_VERSION_ID, detectVersionFromPath, getDocVersion } from "@/lib/docs-versions"
import { ExternalLink, Tag } from "lucide-react"

export function VersionSwitcher() {
  const pathname = usePathname()
  const router = useRouter()
  const currentId = detectVersionFromPath(pathname)
  const currentInfo = getDocVersion(currentId)

  const handleChange = (nextVersion: string) => {
    if (nextVersion === LATEST_VERSION_ID) {
      // Strip /v0.x prefix if present
      const stripped = pathname.replace(/^\/docs\/v0\.\d+/, "/docs")
      router.push(stripped || "/docs")
      return
    }

    // Preserve quickstart or api-reference if currently on one
    const subMatch = pathname.match(/\/(quickstart|api-reference)$/)
    const suffix = subMatch ? `/${subMatch[1]}` : ""
    router.push(`/docs/${nextVersion}${suffix}`)
  }

  return (
    <div className="px-2 mb-4" data-no-translate>
      <label
        htmlFor="urdumagic-doc-version"
        className="mb-1.5 flex items-center justify-between px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
      >
        <span className="inline-flex items-center gap-1.5">
          <Tag className="w-3 h-3 text-primary" />
          Library Version
        </span>
        {currentInfo && (
          <a
            href={`https://www.npmjs.com/package/urdumagic/v/${currentInfo.npmVersion}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 text-[10px] font-medium text-primary hover:underline"
          >
            npm <ExternalLink className="w-2.5 h-2.5" />
          </a>
        )}
      </label>
      <select
        id="urdumagic-doc-version"
        value={currentId}
        onChange={(e) => handleChange(e.target.value)}
        className="w-full rounded-xl border border-border/60 bg-background/80 px-3 py-2 text-xs font-semibold text-foreground shadow-sm outline-none transition-colors hover:border-primary/50 focus:border-primary"
      >
        {DOC_VERSIONS.map((ver) => (
          <option key={ver.id} value={ver.id}>
            {ver.label}
          </option>
        ))}
      </select>
    </div>
  )
}
