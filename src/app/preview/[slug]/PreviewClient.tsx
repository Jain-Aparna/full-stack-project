"use client";

import PageRenderer from "@/components/PageRenderer";
import type { Page } from "@/lib/schemas";

export default function PreviewClient({ page }: { page: Page }) {
  return (
    <div className="min-h-screen">
      <PageRenderer page={page} />
    </div>
  );
}
