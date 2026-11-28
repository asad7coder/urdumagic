"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Rocket, BookOpen, Code2, Sliders } from "lucide-react"
import { VersionSwitcher } from "./VersionSwitcher"
import { detectVersionFromPath, resolveVersionedHref } from "@/lib/docs-versions"

const navigation = [
  {
    title: "Getting Started",
    icon: Rocket,
    links: [
      { title: "Introduction", href: "/docs" },
      { title: "Quick Start", href: "/docs/quickstart" },
      { title: "AI Integration Prompt", href: "/docs/ai-prompt" },
    ],
  },
  {
    title: "API Reference",
    icon: BookOpen,
    links: [
      { title: "Full Reference", href: "/docs/api-reference" },
    ],
  },
  {
    title: "Examples",
    icon: Code2,
    links: [
      { title: "React", href: "/docs/examples/react" },
      { title: "Next.js", href: "/docs/examples/nextjs" },
      { title: "Plain HTML", href: "/docs/examples/html" },
    ],
  },
  {
    title: "Customization",
    icon: Sliders,
    links: [
      { title: "Custom Words & Dictionary", href: "/docs/custom-translator" },
    ],
  },
]

export function DocsSidebar({ className }: { className?: string }) {
  const pathname = usePathname()
  const currentVersion = detectVersionFromPath(pathname)

  return (
    <div className={cn("pb-24 space-y-5", className)}>
      <VersionSwitcher />
      {navigation.map((group, index) => {
        const Icon = group.icon
        return (
          <div
            key={index}
            className={cn(
              "px-1",
              index > 0 && "pt-4 border-t border-border/50"
            )}
          >
            <h2 className="mb-2.5 px-2 text-xs font-extrabold uppercase tracking-widest text-foreground flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-primary/15 text-primary shrink-0">
                <Icon className="h-3.5 w-3.5" />
              </span>
              <span>{group.title}</span>
            </h2>
            <div className="ml-3 pl-3 border-l border-border/60 space-y-1">
              {group.links.map((link, linkIndex) => {
                const resolvedHref = resolveVersionedHref(link.href, currentVersion)
                const isActive = pathname === resolvedHref
                return (
                  <Link
                    key={linkIndex}
                    href={resolvedHref}
                    className={cn(
                      "group relative flex w-full items-center rounded-lg px-3 py-1.5 text-sm leading-snug transition-all duration-150",
                      isActive
                        ? "bg-primary/15 text-primary font-semibold border border-primary/25"
                        : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <span className="absolute -left-[13px] h-5 w-1 rounded-full bg-primary" />
                    )}
                    <span className="truncate">{link.title}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
