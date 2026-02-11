import { fetchPageBySlug, getDemoPage } from "@/lib/contentfulClient";
import StudioClient from "./StudioClient";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function StudioPage({ params }: Props) {
  const { slug } = await params;

  const hasContentful = Boolean(
    process.env.CONTENTFUL_SPACE_ID && process.env.CONTENTFUL_ACCESS_TOKEN
  );

  let page = null;
  if (hasContentful) {
    page = await fetchPageBySlug(slug, true);
  }
  if (!page) {
    page = getDemoPage(slug);
  }

  return <StudioClient initialPage={page} />;
}
