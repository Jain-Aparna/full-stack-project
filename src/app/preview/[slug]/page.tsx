import { fetchPageBySlug, getDemoPage } from "@/lib/contentfulClient";
import PreviewClient from "./PreviewClient";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export default async function PreviewPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const isPreview = sp.preview === "true";

  const hasContentful = Boolean(
    process.env.CONTENTFUL_SPACE_ID && process.env.CONTENTFUL_ACCESS_TOKEN
  );

  let page = null;
  if (hasContentful) {
    page = await fetchPageBySlug(slug, isPreview);
  }
  if (!page) {
    page = getDemoPage(slug);
  }

  return <PreviewClient page={page} />;
}
