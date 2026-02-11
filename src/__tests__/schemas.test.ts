import { describe, it, expect } from "vitest";
import {
  PageSchema,
  SectionSchema,
  HeroPropsSchema,
  FeatureGridPropsSchema,
  TestimonialPropsSchema,
  CtaPropsSchema,
  validatePage,
  validateSectionProps,
} from "@/lib/schemas";

describe("Zod Schemas", () => {
  describe("PageSchema", () => {
    it("validates a correct page", () => {
      const page = {
        pageId: "p1",
        slug: "home",
        title: "Home",
        sections: [
          { id: "s1", type: "hero", props: { heading: "Hello" } },
        ],
      };
      expect(PageSchema.safeParse(page).success).toBe(true);
    });

    it("rejects a page without slug", () => {
      const page = { pageId: "p1", title: "Home", sections: [] };
      expect(PageSchema.safeParse(page).success).toBe(false);
    });

    it("rejects a page without title", () => {
      const page = { pageId: "p1", slug: "home", sections: [] };
      expect(PageSchema.safeParse(page).success).toBe(false);
    });

    it("rejects a page with invalid section type", () => {
      const page = {
        pageId: "p1",
        slug: "home",
        title: "Home",
        sections: [{ id: "s1", type: "invalid", props: {} }],
      };
      expect(PageSchema.safeParse(page).success).toBe(false);
    });

    it("accepts a page with empty sections array", () => {
      const page = { pageId: "p1", slug: "home", title: "Home", sections: [] };
      expect(PageSchema.safeParse(page).success).toBe(true);
    });
  });

  describe("SectionSchema", () => {
    it("validates a correct section", () => {
      const section = { id: "s1", type: "hero", props: { heading: "Hi" } };
      expect(SectionSchema.safeParse(section).success).toBe(true);
    });

    it("rejects unknown section type", () => {
      const section = { id: "s1", type: "unknown", props: {} };
      expect(SectionSchema.safeParse(section).success).toBe(false);
    });
  });

  describe("HeroPropsSchema", () => {
    it("validates valid hero props", () => {
      const props = { heading: "Welcome" };
      expect(HeroPropsSchema.safeParse(props).success).toBe(true);
    });

    it("rejects empty heading", () => {
      const props = { heading: "" };
      expect(HeroPropsSchema.safeParse(props).success).toBe(false);
    });

    it("accepts optional fields", () => {
      const props = {
        heading: "Welcome",
        subheading: "Sub",
        ctaText: "Go",
        ctaUrl: "https://example.com",
      };
      expect(HeroPropsSchema.safeParse(props).success).toBe(true);
    });

    it("rejects invalid ctaUrl", () => {
      const props = { heading: "Welcome", ctaUrl: "not-a-url" };
      expect(HeroPropsSchema.safeParse(props).success).toBe(false);
    });
  });

  describe("FeatureGridPropsSchema", () => {
    it("validates valid feature grid props", () => {
      const props = {
        features: [{ title: "Fast", description: "Very fast" }],
      };
      expect(FeatureGridPropsSchema.safeParse(props).success).toBe(true);
    });

    it("rejects missing features array", () => {
      const props = { heading: "Features" };
      expect(FeatureGridPropsSchema.safeParse(props).success).toBe(false);
    });
  });

  describe("TestimonialPropsSchema", () => {
    it("validates valid testimonial props", () => {
      const props = { quote: "Great!", author: "Jane" };
      expect(TestimonialPropsSchema.safeParse(props).success).toBe(true);
    });

    it("rejects missing author", () => {
      const props = { quote: "Great!" };
      expect(TestimonialPropsSchema.safeParse(props).success).toBe(false);
    });
  });

  describe("CtaPropsSchema", () => {
    it("validates valid CTA props", () => {
      const props = {
        heading: "Ready?",
        buttonText: "Go",
        buttonUrl: "https://example.com",
      };
      expect(CtaPropsSchema.safeParse(props).success).toBe(true);
    });

    it("rejects invalid buttonUrl", () => {
      const props = {
        heading: "Ready?",
        buttonText: "Go",
        buttonUrl: "bad-url",
      };
      expect(CtaPropsSchema.safeParse(props).success).toBe(false);
    });
  });

  describe("validatePage()", () => {
    it("returns success for valid page", () => {
      const result = validatePage({
        pageId: "p1",
        slug: "test",
        title: "Test",
        sections: [],
      });
      expect(result.success).toBe(true);
    });

    it("returns error for invalid data", () => {
      const result = validatePage({ random: "data" });
      expect(result.success).toBe(false);
    });
  });

  describe("validateSectionProps()", () => {
    it("validates hero props correctly", () => {
      const result = validateSectionProps("hero", { heading: "Hi" });
      expect(result.success).toBe(true);
    });

    it("rejects invalid hero props", () => {
      const result = validateSectionProps("hero", { heading: "" });
      expect(result.success).toBe(false);
    });
  });
});
