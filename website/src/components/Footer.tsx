"use client"

import Link from "next/link"
import Image from "next/image"
import { useTheme } from "next-themes"
import { useState, useEffect } from "react"
import { Github, Heart, Package, Copy, Check, Terminal, ArrowUpRight } from "lucide-react"
import { NpmDownloadsPill } from "./NpmDownloadsBadge"

export default function Footer() {
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const logoSrc =
    mounted && resolvedTheme === "dark"
      ? "/urdumagic-dark.png"
      : "/urdumagic-light.png"

  const copyInstall = async () => {
    try {
      await navigator.clipboard.writeText("npm install urdumagic")
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  }

  return (
    <footer dir="ltr" className="relative border-t border-border/60 bg-background/95 backdrop-blur-sm">
      <div className="w-full max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-14 md:pt-16 pb-24">
        {/* Top Row: Brand & Quick Install */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-12 border-b border-border/50">
          <div className="space-y-4 max-w-md">
            <Link href="/" className="inline-flex items-center group">
              <div data-no-translate className="relative w-44 h-12 overflow-hidden">
                {mounted ? (
                  <Image
                    src={logoSrc}
                    alt="UrduMagic Logo"
                    fill
                    sizes="176px"
                    className="object-contain object-left"
                  />
                ) : (
                  <div className="w-full h-full bg-primary/10 animate-pulse rounded-lg" />
                )}
              </div>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Zero-config, 100% offline JavaScript &amp; TypeScript library for whole-site, section-only, and line-by-line Urdu, Roman Urdu, and English translation.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1" data-no-translate>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                100% Offline
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-primary/10 text-primary border border-primary/20">
                v0.5.0
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-muted text-muted-foreground border border-border/60">
                MIT License
              </span>
              <NpmDownloadsPill />
            </div>
          </div>

          {/* Quick Install Box */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={copyInstall}
              data-no-translate
              className="inline-flex items-center justify-between gap-4 px-4 py-3 rounded-xl border border-border/70 bg-muted/40 hover:bg-muted/70 hover:border-primary/40 transition-all text-left group"
              title="Copy install command"
            >
              <span className="inline-flex items-center gap-2.5 font-mono text-xs sm:text-sm text-foreground">
                <Terminal className="w-4 h-4 text-primary shrink-0" />
                <span>npm install urdumagic</span>
              </span>
              {copied ? (
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              ) : (
                <Copy className="w-4 h-4 text-muted-foreground group-hover:text-primary shrink-0 transition-colors" />
              )}
            </button>
            <Link
              href="/docs/quickstart"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors shadow-sm"
            >
              Quick Start
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Middle Row: Extended 4-Column Sitemap */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12 py-12">
          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-foreground">
              Documentation
            </span>
            <Link href="/docs" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Introduction
            </Link>
            <Link href="/docs/quickstart" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Quick Start
            </Link>
            <Link href="/docs/api-reference" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              API Reference
            </Link>
            <Link href="/docs/custom-translator" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Custom Dictionary
            </Link>
            <Link href="/docs/ai-prompt" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              AI Integration Prompt
            </Link>
          </div>

          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-foreground">
              Guides &amp; Tools
            </span>
            <Link href="/docs/examples/react" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              React Integration
            </Link>
            <Link href="/docs/examples/nextjs" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Next.js &amp; SSR
            </Link>
            <Link href="/docs/examples/html" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Plain HTML / CDN
            </Link>
            <Link href="/playground" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Interactive Playground
            </Link>
            <Link href="/admin" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Missing Words Admin
            </Link>
          </div>

          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-foreground">
              Versions
            </span>
            <Link href="/docs" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              v0.5.0 (Latest)
            </Link>
            <Link href="/docs/v0.4" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              v0.4.0 (Missing Words)
            </Link>
            <Link href="/docs/v0.3" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              v0.3.0 (SSR &amp; Next.js)
            </Link>
            <Link href="/docs/v0.2" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              v0.2.0 (10k Offline)
            </Link>
            <Link href="/docs/v0.1" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              v0.1.x (Legacy)
            </Link>
          </div>

          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-foreground">
              Resources
            </span>
            <a
              href="https://www.npmjs.com/package/urdumagic"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <span data-no-translate>npm</span> Package
              <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
            </a>
            <a
              href="https://github.com/asad7coder/urdumagic"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <span data-no-translate>GitHub</span> Repository
              <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
            </a>
            <a
              href="https://github.com/asad7coder/urdumagic/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              Report an Issue
              <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
            </a>
            <a
              href="https://github.com/asad7coder/urdumagic/blob/main/LICENSE"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <span data-no-translate>MIT</span> License
              <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
            </a>
          </div>
        </div>

        {/* Bottom Row: Copyright & Social */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-8 border-t border-border/50 text-xs sm:text-sm text-muted-foreground">
          <p className="flex items-center gap-1.5 text-center sm:text-left">
            © {new Date().getFullYear()} <span data-no-translate className="font-semibold text-foreground bidi-isolate">UrduMagic</span>. Built with{" "}
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline shrink-0" /> for the Urdu developer community.
          </p>
          <div className="flex items-center gap-4">
            <a
              href="https://www.npmjs.com/package/urdumagic"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="UrduMagic on npm"
              className="p-2 rounded-lg border border-border/50 hover:border-primary/40 hover:text-primary transition-colors"
            >
              <Package className="w-4 h-4" />
            </a>
            <a
              href="https://github.com/asad7coder/urdumagic"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="UrduMagic on GitHub"
              className="p-2 rounded-lg border border-border/50 hover:border-primary/40 hover:text-primary transition-colors"
            >
              <Github className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
