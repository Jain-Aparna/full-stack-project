import { createClient, type ContentfulClientApi, type EntrySkeletonType } from "contentful";
import { Page, Section } from "@/lib/schemas";
import { v4 as uuid } from "uuid";

// ── Environment variables ──
const SPACE_ID = process.env.CONTENTFUL_SPACE_ID ?? "";
const ACCESS_TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN ?? "";
const PREVIEW_TOKEN = process.env.CONTENTFUL_PREVIEW_TOKEN ?? "";

// ── Client factory ──
function getClient(preview = false): ContentfulClientApi<undefined> {
  return createClient({
    space: SPACE_ID,
    accessToken: preview ? PREVIEW_TOKEN : ACCESS_TOKEN,
    host: preview ? "preview.contentful.com" : "cdn.contentful.com",
  });
}

// ── Map Contentful section type → app section type ──
const TYPE_MAP: Record<string, string> = {
  features: "featureGrid",
  featureGrid: "featureGrid",
  hero: "hero",
  testimonial: "testimonial",
  cta: "cta",
};

// ── Normalize section props from Contentful format  ──
function normalizeSectionProps(
  type: string,
  rawProps: Record<string, any>
): Record<string, unknown> {
  const mappedType = TYPE_MAP[type] ?? type;

  // Map "features" type: { items: [{title, desc}] } → { features: [{title, description}] }
  if (mappedType === "featureGrid" && rawProps.items) {
    return {
      heading: rawProps.heading ?? "Features",
      features: rawProps.items.map((item: any) => ({
        title: item.title ?? "",
        description: item.desc ?? item.description ?? "",
        icon: item.icon ?? "",
      })),
    };
  }

  // Map hero: buttonText → ctaText for our component
  if (mappedType === "hero") {
    return {
      heading: rawProps.heading ?? "",
      subheading: rawProps.subheading ?? "",
      ctaText: rawProps.buttonText ?? rawProps.ctaText ?? "",
      ctaUrl: rawProps.buttonUrl ?? rawProps.ctaUrl ?? "",
      backgroundImage: rawProps.backgroundImage ?? undefined,
    };
  }

  return rawProps;
}

// ── Contentful entry → domain Page adapter ──
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapEntryToPage(entry: any): Page {
  const fields = entry.fields;
  const sections: Section[] = (fields.sections ?? []).map(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (s: any) => {
      const rawType = s.fields?.type ?? "hero";
      const mappedType = TYPE_MAP[rawType] ?? rawType;
      const rawProps = s.fields?.props ?? {};

      return {
        id: s.sys?.id ?? uuid(),
        type: mappedType,
        props: normalizeSectionProps(rawType, rawProps),
      };
    }
  );

  return {
    pageId: fields.pageId ?? entry.sys.id,
    slug: fields.slug as string,
    title: fields.title as string,
    sections,
  };
}

// ── Public API ──
export async function fetchPageBySlug(
  slug: string,
  preview = false
): Promise<Page | null> {
  try {
    const client = getClient(preview);

    // Try matching by slug field
    const entries = await client.getEntries<EntrySkeletonType>({
      content_type: "page",
      "fields.slug": slug,
      limit: 1,
      include: 3,
    });

    if (entries.items.length > 0) {
      return mapEntryToPage(entries.items[0]);
    }

    // Also try matching by pageId field (e.g. slug="home" matches pageId="home")
    const byPageId = await client.getEntries<EntrySkeletonType>({
      content_type: "page",
      "fields.pageId": slug,
      limit: 1,
      include: 3,
    });

    if (byPageId.items.length > 0) {
      return mapEntryToPage(byPageId.items[0]);
    }

    // Last resort: fetch first available page
    const all = await client.getEntries<EntrySkeletonType>({
      content_type: "page",
      limit: 1,
      include: 3,
    });

    if (all.items.length > 0) {
      return mapEntryToPage(all.items[0]);
    }

    return null;
  } catch (error) {
    console.error("Contentful fetch error:", error);
    return null;
  }
}

export async function fetchAllPageSlugs(): Promise<string[]> {
  try {
    const client = getClient(false);
    const entries = await client.getEntries<EntrySkeletonType>({
      content_type: "page",
      select: ["fields.slug"],
      limit: 100,
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return entries.items.map((e: any) => e.fields.slug as string);
  } catch {
    return [];
  }
}

// ── Demo / fallback data for when Contentful isn't configured ──
export function getDemoPage(slug: string): Page {
  return {
    pageId: "demo-page-1",
    slug,
    title: "Demo Landing Page",
    sections: [
      {
        id: "s1",
        type: "hero",
        props: {
          heading: "Welcome to Page Studio",
          subheading:
            "Build, edit, and publish landing pages with a schema-driven approach.",
          ctaText: "Get Started",
          ctaUrl: "#features",
        },
      },
      {
        id: "s2",
        type: "featureGrid",
        props: {
          heading: "Features",
          features: [
            {
              title: "Schema Driven",
              description:
                "Zod-validated schemas ensure type safety from CMS to render.",
              icon: "🔒",
            },
            {
              title: "Visual Editor",
              description:
                "Edit sections in a WYSIWYG-lite studio with live preview.",
              icon: "✏️",
            },
            {
              title: "Versioned Publish",
              description:
                "SemVer releases with immutable snapshots and changelogs.",
              icon: "📦",
            },
            {
              title: "Role-Based Access",
              description:
                "Viewers, editors, and publishers with server-enforced RBAC.",
              icon: "🛡️",
            },
          ],
        },
      },
      {
        id: "s3",
        type: "testimonial",
        props: {
          quote:
            "Page Studio transformed our landing page workflow. We ship pages 3x faster now.",
          author: "Jane Doe",
          role: "Head of Marketing",
        },
      },
      {
        id: "s4",
        type: "cta",
        props: {
          heading: "Ready to get started?",
          description:
            "Create your first landing page in minutes with our intuitive studio.",
          buttonText: "Open Studio",
          buttonUrl: "/studio/demo",
          variant: "primary",
        },
      },
    ],
  };
}
