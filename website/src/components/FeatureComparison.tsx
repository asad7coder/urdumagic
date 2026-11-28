import { Check } from "lucide-react"

const FEATURES = [
  { name: "Roman Urdu ↔ Urdu Transliteration", supported: true },
  { name: "English → Urdu & Reverse Urdu → English", supported: true },
  { name: "10K+ Offline Dictionary + Morphological Fallback", supported: true },
  { name: "Section-Only & Line-Wise Bilingual Mode", supported: true },
  { name: "Optional Domain Packs (`urdumagic/packs`)", supported: true },
  { name: "Missing Word Collector & Tracker", supported: true },
  { name: "Custom Vocabularies (`extendDictionary`)", supported: true },
  { name: <><span data-no-translate className="bidi-isolate">RTL</span> Support &amp; Configurable Font Loading</>, supported: true },
  { name: "WeakMap DOM Walker (Zero Wrapper Spans)", supported: true },
  { name: <><span data-no-translate className="bidi-isolate">React</span> Hooks &amp; Provider (`urdumagic/react`)</>, supported: true },
  { name: <><span data-no-translate className="bidi-isolate">Next.js</span> App Router &amp; SSR (`urdumagic/next`)</>, supported: true },
  { name: <><span data-no-translate className="bidi-isolate">TypeScript</span> + <span data-no-translate className="bidi-isolate">MIT</span> License + <span data-no-translate className="bidi-isolate">XSS</span> Protection</>, supported: true },
]

export default function FeatureComparison() {
  return (
    <section className="py-20 bg-[#0f172a]">
      <div className="w-full max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="text-center mb-12">
          <span className="inline-block px-3 py-1 rounded-full bg-[#1e3a8a]/60 border border-[#1e3a8a] text-[#93c5fd] text-xs font-semibold uppercase tracking-widest mb-4">
            Features
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
            Everything you need, nothing you don&apos;t
          </h2>
          <p className="text-white/55 max-w-2xl mx-auto">
            <span data-no-translate className="bidi-isolate">UrduMagic</span> is a complete solution. No plugins, no extra services, no <span data-no-translate className="bidi-isolate">API</span> bills.
          </p>
        </div>

        <div dir="ltr" className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {FEATURES.map((feature, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-4 px-5 py-4 rounded-xl border border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/15 transition-colors"
            >
              <div className="text-white/85 text-sm font-medium">
                {feature.name}
              </div>
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500/15 text-emerald-400 shrink-0">
                <Check className="w-3.5 h-3.5" />
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
