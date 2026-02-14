"use client";

import { useEffect, useCallback } from "react";
import type { Page, SectionType } from "@/lib/schemas";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  setPage,
  addSection,
  removeSection,
  reorderSections,
  updateSectionProps,
  updateTitle,
  saveDraftToStorage,
  loadDraftFromStorage,
} from "@/store/draftPageSlice";
import { selectSection, setPreviewMode } from "@/store/uiSlice";
import { publishDraft, loadVersions } from "@/store/publishSlice";
import StoreProvider from "@/store/StoreProvider";
import PageRenderer from "@/components/PageRenderer";
import SectionEditor from "@/components/studio/SectionEditor";
import SectionList from "@/components/studio/SectionList";
import AddSectionDialog from "@/components/studio/AddSectionDialog";
import PublishDialog from "@/components/studio/PublishDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

function StudioInner({ initialPage }: { initialPage: Page }) {
  const dispatch = useAppDispatch();
  const page = useAppSelector((s) => s.draftPage.page);
  const isDirty = useAppSelector((s) => s.draftPage.isDirty);
  const selectedId = useAppSelector((s) => s.ui.selectedSectionId);
  const previewMode = useAppSelector((s) => s.ui.previewMode);
  const isPublishing = useAppSelector((s) => s.publish.isPublishing);
  const currentVersion = useAppSelector((s) => s.publish.currentVersion);
  const role =
    typeof document !== "undefined"
      ? (document.cookie
          .split(";")
          .find((c) => c.trim().startsWith("x-user-role="))
          ?.split("=")[1] ?? "viewer")
      : "viewer";

  const canEdit = role === "editor" || role === "publisher";
  const canPub = role === "publisher";

  // Initialize page from storage or props
  useEffect(() => {
    const saved = loadDraftFromStorage();
    if (saved && saved.slug === initialPage.slug) {
      dispatch(setPage(saved));
    } else {
      dispatch(setPage(initialPage));
    }
  }, [dispatch, initialPage]);

  useEffect(() => { 
    async function fetchVersions() { 
      try { 
        const res = await fetch(`/api/publish?slug=${initialPage.slug}`); 
        if (res.ok) { 
          const data = await res.json(); 
          if (data.versions?.length > 0) { 
            dispatch(loadVersions(data.versions)); 
          } 
        } 
      } catch { 
        // silently ignore — versions just won't show 
        } } 
  fetchVersions(); }, [dispatch, initialPage.slug]);

  // Auto-save draft to localStorage
  useEffect(() => {
    if (page && isDirty) {
      saveDraftToStorage(page);
    }
  }, [page, isDirty]);

  const handleAddSection = useCallback(
    (type: SectionType) => {
      const defaultProps: Record<SectionType, Record<string, unknown>> = {
        hero: { heading: "New Hero Section", subheading: "Edit this section" },
        featureGrid: {
          heading: "Features",
          features: [{ title: "Feature 1", description: "Description" }],
        },
        testimonial: {
          quote: "Amazing product!",
          author: "Author Name",
          role: "Role",
        },
        cta: {
          heading: "Call to Action",
          buttonText: "Click Here",
          buttonUrl: "https://example.com",
        },
      };
      dispatch(addSection({ type, props: defaultProps[type] }));
    },
    [dispatch]
  );

  const handleRemoveSection = useCallback(
    (id: string) => {
      dispatch(removeSection(id));
      dispatch(selectSection(null));
    },
    [dispatch]
  );

  const handleReorder = useCallback(
    (fromIndex: number, toIndex: number) => {
      dispatch(reorderSections({ fromIndex, toIndex }));
    },
    [dispatch]
  );

  const handlePublish = useCallback(
    (changelog: string) => {
      if (!page) return;
      dispatch(publishDraft({ page, changelog }));
    },
    [dispatch, page]
  );

  const selectedSection = page?.sections.find((s) => s.id === selectedId);

  if (!page) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (previewMode) {
    return (
      <div className="min-h-screen">
        <div className="sticky top-0 z-50 flex items-center justify-between border-b bg-background/95 px-4 py-2 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Preview Mode</Badge>
            <span className="text-sm font-medium">{page.title}</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => dispatch(setPreviewMode(false))}
          >
            ← Back to Editor
          </Button>
        </div>
        <PageRenderer page={page} />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col">
      {/* Top bar */}
      <header className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold">Page Studio</h1>
          <Separator orientation="vertical" className="h-6" />
          <Input
            value={page.title ?? ""}
            onChange={(e) => dispatch(updateTitle(e.target.value))}
            className="max-w-xs text-sm font-medium"
            aria-label="Page title"
            disabled={!canEdit}
          />
          {isDirty && <Badge variant="outline">Unsaved</Badge>}
          {currentVersion && (
            <Badge variant="secondary">v{currentVersion}</Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Badge>{role}</Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => dispatch(setPreviewMode(true))}
          >
            Preview
          </Button>
          {canPub && (
            <PublishDialog
              onPublish={handlePublish}
              isPublishing={isPublishing}
              disabled={!isDirty}
            />
          )}
        </div>
      </header>

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Section list sidebar */}
        <aside className="flex w-72 flex-col border-r bg-muted/30" aria-label="Section list">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="text-sm font-semibold">Sections</h2>
            {canEdit && <AddSectionDialog onAdd={handleAddSection} />}
          </div>
          <div className="flex-1 overflow-y-auto">
            <SectionList
              sections={page.sections}
              selectedId={selectedId}
              onSelect={(id) => dispatch(selectSection(id))}
              onRemove={canEdit ? handleRemoveSection : undefined}
              onReorder={canEdit ? handleReorder : undefined}
            />
          </div>
        </aside>

        {/* Editor panel */}
        <div className="flex flex-1 overflow-hidden">
          {selectedSection && canEdit ? (
            <div className="w-96 overflow-y-auto border-r p-4" role="form" aria-label="Section properties editor">
              <SectionEditor
                section={selectedSection}
                onUpdate={(props) =>
                  dispatch(
                    updateSectionProps({
                      sectionId: selectedSection.id,
                      props,
                    })
                  )
                }
              />
            </div>
          ) : (
            <div className="flex w-96 items-center justify-center border-r text-sm text-muted-foreground">
              {canEdit
                ? "Select a section to edit"
                : "View-only mode"}
            </div>
          )}

          {/* Live preview */}
          <div className="flex-1 overflow-y-auto bg-background">
            <div className="mx-auto max-w-5xl">
              <PageRenderer page={page} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StudioClient({ initialPage }: { initialPage: Page }) {
  return (
    <StoreProvider>
      <StudioInner initialPage={initialPage} />
    </StoreProvider>
  );
}
