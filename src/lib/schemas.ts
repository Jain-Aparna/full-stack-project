import { z } from "zod";

// ── Section type enum ──
export const SectionTypeEnum = z.enum([
  "hero",
  "featureGrid",
  "testimonial",
  "cta",
]);
export type SectionType = z.infer<typeof SectionTypeEnum>;

// ── Per-section prop schemas ──
export const HeroPropsSchema = z.object({
  heading: z.string().min(1, "Heading is required"),
  subheading: z.string().optional(),
  backgroundImage: z.string().url().optional(),
  ctaText: z.string().optional(),
  ctaUrl: z.string().url().optional(),
});
export type HeroProps = z.infer<typeof HeroPropsSchema>;

export const FeatureGridPropsSchema = z.object({
  heading: z.string().optional(),
  features: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
      icon: z.string().optional(),
    })
  ),
});
export type FeatureGridProps = z.infer<typeof FeatureGridPropsSchema>;

export const TestimonialPropsSchema = z.object({
  quote: z.string().min(1, "Quote is required"),
  author: z.string().min(1, "Author is required"),
  role: z.string().optional(),
  avatar: z.string().url().optional(),
});
export type TestimonialProps = z.infer<typeof TestimonialPropsSchema>;

export const CtaPropsSchema = z.object({
  heading: z.string().min(1, "Heading is required"),
  description: z.string().optional(),
  buttonText: z.string().min(1, "Button text is required"),
  buttonUrl: z.string().url("Must be a valid URL"),
  variant: z.enum(["primary", "secondary"]).optional(),
});
export type CtaProps = z.infer<typeof CtaPropsSchema>;

// ── Map from type → props schema ──
export const sectionPropsSchemaMap: Record<SectionType, z.ZodTypeAny> = {
  hero: HeroPropsSchema,
  featureGrid: FeatureGridPropsSchema,
  testimonial: TestimonialPropsSchema,
  cta: CtaPropsSchema,
};

// ── Section schema ──
export const SectionSchema = z.object({
  id: z.string(),
  type: SectionTypeEnum,
  props: z.record(z.string(), z.unknown()),
});
export type Section = z.infer<typeof SectionSchema>;

// ── Page schema ──
export const PageSchema = z.object({
  pageId: z.string(),
  slug: z.string(),
  title: z.string(),
  sections: z.array(SectionSchema),
});
export type Page = z.infer<typeof PageSchema>;

// ── Validate a section's props against its typed schema ──
export function validateSectionProps(
  type: SectionType,
  props: Record<string, unknown>
) {
  const schema = sectionPropsSchemaMap[type];
  return schema.safeParse(props);
}

// ── Validate an entire page ──
export function validatePage(data: unknown) {
  return PageSchema.safeParse(data);
}

// ── Role schema ──
export const RoleEnum = z.enum(["viewer", "editor", "publisher"]);
export type Role = z.infer<typeof RoleEnum>;
