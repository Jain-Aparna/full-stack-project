import type { Page, Section } from "@/lib/schemas";

export type BumpType = "patch" | "minor" | "major";

export interface DiffResult {
  bump: BumpType;
  changes: string[];
}

/**
 * Deterministic diff between two page versions.
 * - Patch: text/prop changes only
 * - Minor: added section or added optional prop
 * - Major: removed section, changed type, or removed required prop
 */
export function diffPages(
  oldPage: Page | null,
  newPage: Page
): DiffResult {
  if (!oldPage) {
    return { bump: "major", changes: ["Initial release"] };
  }

  const changes: string[] = [];
  let bump: BumpType = "patch";

  // Title change
  if (oldPage.title !== newPage.title) {
    changes.push(`Title changed: "${oldPage.title}" → "${newPage.title}"`);
  }

  const oldSections = new Map(oldPage.sections.map((s) => [s.id, s]));
  const newSections = new Map(newPage.sections.map((s) => [s.id, s]));

  // Check for removed sections → major
  for (const [id, section] of oldSections) {
    if (!newSections.has(id)) {
      bump = "major";
      changes.push(`Removed section: ${section.type} (${id})`);
    }
  }

  // Check for added sections → minor
  for (const [id, section] of newSections) {
    if (!oldSections.has(id)) {
      if (bump !== "major") bump = "minor";
      changes.push(`Added section: ${section.type} (${id})`);
    }
  }

  // Check modified sections
  for (const [id, newSection] of newSections) {
    const oldSection = oldSections.get(id);
    if (!oldSection) continue;

    // Type change → major
    if (oldSection.type !== newSection.type) {
      bump = "major";
      changes.push(
        `Section ${id} type changed: ${oldSection.type} → ${newSection.type}`
      );
      continue;
    }

    // Prop diff
    const propChanges = diffProps(oldSection, newSection);
    if (propChanges.length > 0) {
      changes.push(...propChanges.map((c) => `Section ${id}: ${c}`));
    }
  }

  // Order change → minor
  const oldOrder = oldPage.sections.map((s) => s.id);
  const newOrder = newPage.sections.map((s) => s.id);
  if (
    oldOrder.length === newOrder.length &&
    !oldOrder.every((id, i) => id === newOrder[i])
  ) {
    if (bump !== "major") bump = "minor";
    changes.push("Section order changed");
  }

  if (changes.length === 0) {
    changes.push("No changes detected");
  }

  return { bump, changes };
}

function diffProps(oldSection: Section, newSection: Section): string[] {
  const changes: string[] = [];
  const oldProps = oldSection.props;
  const newProps = newSection.props;

  const allKeys = new Set([...Object.keys(oldProps), ...Object.keys(newProps)]);

  for (const key of allKeys) {
    const oldVal = oldProps[key];
    const newVal = newProps[key];

    if (oldVal === undefined && newVal !== undefined) {
      changes.push(`Added prop "${key}"`);
    } else if (oldVal !== undefined && newVal === undefined) {
      changes.push(`Removed prop "${key}"`);
    } else if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) {
      changes.push(`Changed prop "${key}"`);
    }
  }

  return changes;
}

/**
 * Bump a SemVer string by the given type.
 */
export function bumpVersion(current: string | null, type: BumpType): string {
  if (!current) return "1.0.0";

  const [major, minor, patch] = current.split(".").map(Number);

  switch (type) {
    case "major":
      return `${major + 1}.0.0`;
    case "minor":
      return `${major}.${minor + 1}.0`;
    case "patch":
      return `${major}.${minor}.${patch + 1}`;
  }
}
