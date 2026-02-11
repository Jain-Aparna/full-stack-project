import { NextRequest, NextResponse } from "next/server";
import { fetchPageBySlug, getDemoPage } from "@/lib/contentfulClient";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const preview = request.nextUrl.searchParams.get("preview") === "true";

  // Try Contentful first, fall back to demo data
  const hasContentful = Boolean(
    process.env.CONTENTFUL_SPACE_ID && process.env.CONTENTFUL_ACCESS_TOKEN
  );

  let page = null;
  if (hasContentful) {
    page = await fetchPageBySlug(slug, preview);
  }

  if (!page) {
    page = getDemoPage(slug);
  }

  return NextResponse.json(page);
}
