"use client";

import { useEffect } from "react";
import type { Page, Section } from "@/lib/schemas";
import { getSection } from "@/lib/sectionRegistry";
import { ensureSectionsRegistered } from "@/lib/registerSections";
import UnsupportedSection from "@/components/sections/UnsupportedSection";
import ErrorBoundary from "@/components/ErrorBoundary";

function RenderSection({ section }: { section: Section }) {
  const Component = getSection(section.type);

  if (!Component) {
    return <UnsupportedSection id={section.id} type={section.type} />;
  }

  return (
    <ErrorBoundary key={section.id}>
      <Component props={section.props} id={section.id} />
    </ErrorBoundary>
  );
}

export default function PageRenderer({ page }: { page: Page }) {
  useEffect(() => {
    ensureSectionsRegistered();
  }, []);

  // Ensure sections are registered on first render too
  ensureSectionsRegistered();

  return (
    <main aria-label={`Page: ${page.title}`}>
      {page.sections.map((section) => (
        <RenderSection key={section.id} section={section} />
      ))}
    </main>
  );
}
