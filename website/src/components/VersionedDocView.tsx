import Link from "next/link"
import { AlertTriangle, ArrowRight } from "lucide-react"
import { CodeBlock } from "./CodeBlock"
import type { DocVersionInfo } from "@/lib/docs-versions"
import type { VersionedDocPage } from "@/lib/versioned-docs"

export function VersionedDocView({
  version,
  page,
}: {
  version: DocVersionInfo
  page: VersionedDocPage
}) {
  return (
    <div className="space-y-8 pb-16">
      {/* Outdated version banner */}
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-foreground">
              Viewing archived docs for <span data-no-translate>urdumagic@{version.npmVersion}</span>
            </p>
            <p className="text-muted-foreground text-xs mt-0.5">
              Released {version.released}. Some newer features (like Missing-Word Collector or domain packs) may not be available in this version.
            </p>
          </div>
        </div>
        <Link
          href="/docs"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline shrink-0"
        >
          Switch to v0.5.0 (Latest)
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Page Header */}
      <div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 bg-gradient-to-r from-foreground via-foreground/90 to-muted-foreground bg-clip-text text-transparent">
          {page.title}
        </h1>
        <p className="text-base text-muted-foreground leading-relaxed">
          {page.description}
        </p>
      </div>

      {/* Sections */}
      <div className="space-y-10">
        {page.sections.map((section, idx) => (
          <section key={idx} className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight pb-2 border-b border-border/40 text-foreground flex items-center gap-2">
              <span className="w-1.5 h-6 rounded-full bg-primary inline-block" />
              {section.heading}
            </h2>
            <p className="text-muted-foreground leading-7">{section.body}</p>

            {section.bullets && section.bullets.length > 0 && (
              <ul className="my-4 ml-6 list-disc space-y-2 text-sm text-foreground/90">
                {section.bullets.map((b, bIdx) => (
                  <li key={bIdx}>{b}</li>
                ))}
              </ul>
            )}

            {section.code && (
              <CodeBlock className={`language-${section.code.language}`}>
                {section.code.snippet}
              </CodeBlock>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}
