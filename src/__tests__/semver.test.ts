import { describe, it, expect } from "vitest";
import { diffPages, bumpVersion, type DiffResult } from "@/lib/semver";
import type { Page } from "@/lib/schemas";

function makePage(overrides: Partial<Page> = {}): Page {
  return {
    pageId: "p1",
    slug: "test",
    title: "Test Page",
    sections: [],
    ...overrides,
  };
}

describe("SemVer Logic", () => {
  describe("diffPages()", () => {
    it("returns major for initial release (no old page)", () => {
      const result = diffPages(null, makePage());
      expect(result.bump).toBe("major");
      expect(result.changes).toContain("Initial release");
    });

    it("returns patch for title change", () => {
      const old = makePage({ title: "Old Title" });
      const updated = makePage({ title: "New Title" });
      const result = diffPages(old, updated);
      expect(result.bump).toBe("patch");
      expect(result.changes.some((c) => c.includes("Title changed"))).toBe(true);
    });

    it("returns minor for added section", () => {
      const old = makePage({ sections: [] });
      const updated = makePage({
        sections: [{ id: "s1", type: "hero", props: { heading: "Hi" } }],
      });
      const result = diffPages(old, updated);
      expect(result.bump).toBe("minor");
      expect(result.changes.some((c) => c.includes("Added section"))).toBe(true);
    });

    it("returns major for removed section", () => {
      const old = makePage({
        sections: [{ id: "s1", type: "hero", props: { heading: "Hi" } }],
      });
      const updated = makePage({ sections: [] });
      const result = diffPages(old, updated);
      expect(result.bump).toBe("major");
      expect(result.changes.some((c) => c.includes("Removed section"))).toBe(true);
    });

    it("returns major for section type change", () => {
      const old = makePage({
        sections: [{ id: "s1", type: "hero", props: { heading: "Hi" } }],
      });
      const updated = makePage({
        sections: [{ id: "s1", type: "cta", props: { heading: "Hi" } }],
      });
      const result = diffPages(old, updated);
      expect(result.bump).toBe("major");
      expect(result.changes.some((c) => c.includes("type changed"))).toBe(true);
    });

    it("returns patch for prop value change", () => {
      const old = makePage({
        sections: [{ id: "s1", type: "hero", props: { heading: "Old" } }],
      });
      const updated = makePage({
        sections: [{ id: "s1", type: "hero", props: { heading: "New" } }],
      });
      const result = diffPages(old, updated);
      expect(result.bump).toBe("patch");
      expect(result.changes.some((c) => c.includes('Changed prop "heading"'))).toBe(true);
    });

    it("returns minor for section reorder", () => {
      const old = makePage({
        sections: [
          { id: "s1", type: "hero", props: {} },
          { id: "s2", type: "cta", props: {} },
        ],
      });
      const updated = makePage({
        sections: [
          { id: "s2", type: "cta", props: {} },
          { id: "s1", type: "hero", props: {} },
        ],
      });
      const result = diffPages(old, updated);
      expect(result.bump).toBe("minor");
      expect(result.changes).toContain("Section order changed");
    });

    it("returns 'No changes detected' for identical pages", () => {
      const page = makePage({
        sections: [{ id: "s1", type: "hero", props: { heading: "Hi" } }],
      });
      const result = diffPages(page, page);
      expect(result.changes).toContain("No changes detected");
    });

    it("detects added prop as patch", () => {
      const old = makePage({
        sections: [{ id: "s1", type: "hero", props: { heading: "Hi" } }],
      });
      const updated = makePage({
        sections: [
          { id: "s1", type: "hero", props: { heading: "Hi", subheading: "Sub" } },
        ],
      });
      const result = diffPages(old, updated);
      expect(result.changes.some((c) => c.includes('Added prop "subheading"'))).toBe(true);
    });

    it("detects removed prop as patch", () => {
      const old = makePage({
        sections: [
          { id: "s1", type: "hero", props: { heading: "Hi", subheading: "Sub" } },
        ],
      });
      const updated = makePage({
        sections: [{ id: "s1", type: "hero", props: { heading: "Hi" } }],
      });
      const result = diffPages(old, updated);
      expect(result.changes.some((c) => c.includes('Removed prop "subheading"'))).toBe(true);
    });

    it("major trumps minor (remove + add section)", () => {
      const old = makePage({
        sections: [{ id: "s1", type: "hero", props: {} }],
      });
      const updated = makePage({
        sections: [{ id: "s2", type: "cta", props: {} }],
      });
      const result = diffPages(old, updated);
      expect(result.bump).toBe("major");
    });
  });

  describe("bumpVersion()", () => {
    it("returns 1.0.0 for initial version", () => {
      expect(bumpVersion(null, "major")).toBe("1.0.0");
      expect(bumpVersion(null, "minor")).toBe("1.0.0");
      expect(bumpVersion(null, "patch")).toBe("1.0.0");
    });

    it("bumps patch correctly", () => {
      expect(bumpVersion("1.0.0", "patch")).toBe("1.0.1");
      expect(bumpVersion("1.2.3", "patch")).toBe("1.2.4");
    });

    it("bumps minor correctly and resets patch", () => {
      expect(bumpVersion("1.0.0", "minor")).toBe("1.1.0");
      expect(bumpVersion("1.2.3", "minor")).toBe("1.3.0");
    });

    it("bumps major correctly and resets minor+patch", () => {
      expect(bumpVersion("1.0.0", "major")).toBe("2.0.0");
      expect(bumpVersion("1.2.3", "major")).toBe("2.0.0");
    });
  });
});
