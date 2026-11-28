import { notFound, redirect } from "next/navigation"
import { DOC_VERSIONS, LATEST_VERSION_ID, getDocVersion } from "@/lib/docs-versions"
import { VERSIONED_DOCS } from "@/lib/versioned-docs"
import { VersionedDocView } from "@/components/VersionedDocView"

export function generateStaticParams() {
  return DOC_VERSIONS.filter((v) => v.id !== LATEST_VERSION_ID).map((v) => ({
    version: v.id,
  }))
}

export default async function VersionedDocsIndexPage({
  params,
}: {
  params: Promise<{ version: string }>
}) {
  const { version } = await params
  if (version === LATEST_VERSION_ID) {
    redirect("/docs")
  }

  const versionInfo = getDocVersion(version)
  const page = VERSIONED_DOCS[version]?.index
  if (!versionInfo || !page) {
    notFound()
  }

  return <VersionedDocView version={versionInfo} page={page} />
}
