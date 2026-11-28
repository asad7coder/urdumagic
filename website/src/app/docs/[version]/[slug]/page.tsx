import { notFound, redirect } from "next/navigation"
import { DOC_VERSIONS, LATEST_VERSION_ID, getDocVersion } from "@/lib/docs-versions"
import { VERSIONED_DOCS } from "@/lib/versioned-docs"
import { VersionedDocView } from "@/components/VersionedDocView"

export function generateStaticParams() {
  const params: Array<{ version: string; slug: string }> = []
  for (const v of DOC_VERSIONS) {
    if (v.id === LATEST_VERSION_ID) continue
    const pages = VERSIONED_DOCS[v.id]
    if (!pages) continue
    for (const slug of Object.keys(pages)) {
      if (slug !== "index") {
        params.push({ version: v.id, slug })
      }
    }
  }
  return params
}

export default async function VersionedDocsSlugPage({
  params,
}: {
  params: Promise<{ version: string; slug: string }>
}) {
  const { version, slug } = await params
  if (version === LATEST_VERSION_ID) {
    redirect(`/docs/${slug}`)
  }

  const versionInfo = getDocVersion(version)
  const page = VERSIONED_DOCS[version]?.[slug]
  if (!versionInfo || !page) {
    notFound()
  }

  return <VersionedDocView version={versionInfo} page={page} />
}
