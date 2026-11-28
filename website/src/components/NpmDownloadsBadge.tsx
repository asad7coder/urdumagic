"use client"

import { useEffect, useState } from "react"
import { Download } from "lucide-react"

const START_DATE = "2026-01-01"

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10)
}

export function useNpmDownloads() {
  const [downloads, setDownloads] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
    const endDate = getTodayIsoDate()
    const url = `https://api.npmjs.org/downloads/point/${START_DATE}:${endDate}/urdumagic`

    fetch(url)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.downloads === "number") {
          setDownloads(data.downloads)
        }
      })
      .catch(() => {
        // Ignore network errors (e.g. offline mode)
      })

    return () => {
      cancelled = true
    }
  }, [])

  return downloads
}

export function NpmDownloadsPill() {
  const downloads = useNpmDownloads()

  return (
    <a
      href="https://www.npmjs.com/package/urdumagic"
      target="_blank"
      rel="noopener noreferrer"
      data-no-translate
      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25 hover:bg-amber-500/20 transition-colors"
      title="Total npm downloads since 2026-01-01 (updated daily)"
    >
      <Download className="w-3 h-3" />
      <span>
        {downloads !== null ? `${downloads.toLocaleString()} downloads` : "npm downloads"}
      </span>
    </a>
  )
}
