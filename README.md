# Page Studio

A schema-driven landing page builder built with **Next.js 16 (App Router)**, **TypeScript**, **Redux Toolkit**, **Contentful**, **Tailwind CSS**, and **shadcn/ui**. Users can load pages from a CMS, edit them in a WYSIWYG-lite studio, preview live, and publish immutable versioned releases — all enforced with role-based access control.

---

## 1. Architecture Overview

```
src/
├── app/
│   ├── page.tsx                    # Homepage / dashboard
│   ├── layout.tsx                  # Root layout with Toaster
│   ├── preview/[slug]/             # Server-rendered preview route
│   │   ├── page.tsx                # SSR: fetches from Contentful → passes to client
│   │   └── PreviewClient.tsx       # Client: renders via PageRenderer
│   ├── studio/[slug]/              # WYSIWYG-lite editor route
│   │   ├── page.tsx                # SSR: fetches initial page data
│   │   └── StudioClient.tsx        # Client: Redux-powered editor + live preview
│   ├── unauthorized/page.tsx       # Access denied page for RBAC
│   └── api/
│       ├── page/[slug]/route.ts    # GET: fetch page from Contentful (or demo fallback)
│       └── publish/route.ts        # POST: validate, diff, version, persist snapshot
│                                   # GET: list versions for a slug
├── components/
│   ├── PageRenderer.tsx            # Iterates sections → registry lookup → render w/ ErrorBoundary
│   ├── ErrorBoundary.tsx           # Class-based error boundary (prevents crash on bad data)
│   ├── RoleSwitcher.tsx            # Dev tool: switch RBAC role via cookie
│   ├── sections/                   # Registered section components
│   │   ├── HeroSection.tsx
│   │   ├── FeatureGridSection.tsx
│   │   ├── TestimonialSection.tsx
│   │   ├── CtaSection.tsx
│   │   └── UnsupportedSection.tsx  # Fallback for unknown section types
│   ├── studio/                     # Studio editor sub-components
│   │   ├── SectionList.tsx         # Section list with reorder + delete
│   │   ├── SectionEditor.tsx       # Per-type property editors
│   │   ├── AddSectionDialog.tsx    # Modal to add new sections
│   │   └── PublishDialog.tsx       # Modal with changelog input
│   └── ui/                        # shadcn/ui primitives
├── lib/
│   ├── schemas.ts                  # Zod schemas: Page, Section, per-type props, Role
│   ├── sectionRegistry.ts         # Map<SectionType, Component> — register/get sections
│   ├── registerSections.ts        # Initializer: registers all 4 section types
│   ├── contentfulClient.ts        # Contentful SDK client, adapter, type/prop mapping
│   ├── rbac.ts                    # Permission definitions, role checks
│   ├── semver.ts                  # Deterministic diff engine + version bump logic
│   └── utils.ts                   # Tailwind merge utility (shadcn)
├── store/
│   ├── store.ts                   # Redux store factory (configureStore)
│   ├── hooks.ts                   # Typed useAppDispatch / useAppSelector
│   ├── StoreProvider.tsx          # Client-side Redux Provider wrapper
│   ├── draftPageSlice.ts          # Draft page state + localStorage persistence
│   ├── uiSlice.ts                 # UI state (selected section, sidebar, preview mode)
│   └── publishSlice.ts           # Publish versions + async thunk
├── middleware.ts                   # Server-side RBAC: blocks /studio for viewers,
│                                   # blocks /api/publish for non-publishers
└── .github/workflows/ci.yml       # CI: lint → type-check → build
```

### Data Flow

```
Contentful CMS
    ↓  (contentfulClient.ts adapter)
Page { pageId, slug, title, sections[] }
    ↓
/preview/[slug]  →  PageRenderer  →  sectionRegistry  →  HeroSection, FeatureGridSection, ...
    ↓
/studio/[slug]   →  Redux Store (draftPage, ui, publish)
    ↓                     ↓
  Live Preview      Section Editor (edit props, add/remove/reorder)
                          ↓
                    Publish → POST /api/publish
                          ↓
                    diffPages() → bumpVersion() → save releases/<slug>/<version>.json
```

### Key Design Decisions

- **Adapter pattern**: Contentful response shapes are mapped to domain types in `contentfulClient.ts`. No Contentful SDK types leak into components.
- **Registry pattern**: Section components are registered in a `Map<SectionType, Component>`. Adding a new section type requires only: (1) a Zod schema, (2) a React component, (3) one `registerSection()` call.
- **Error isolation**: Each section renders inside an `ErrorBoundary`. Invalid data renders a fallback instead of crashing the page.
- **Server-first security**: RBAC is enforced in middleware and API routes. UI hides controls for convenience, but the server is the source of truth.

---

## 2. Redux Slice Responsibilities

### `draftPageSlice`
**Purpose**: Holds the mutable page being edited in the studio.

| Action | Effect |
|---|---|
| `setPage(page)` | Load a page (from Contentful or localStorage) |
| `updateTitle(title)` | Change the page title |
| `addSection({ type, props, index? })` | Insert a new section (with UUID) |
| `removeSection(id)` | Delete a section by ID |
| `reorderSections({ fromIndex, toIndex })` | Move a section up/down |
| `updateSectionProps({ sectionId, props })` | Merge new props into a section |
| `updateSectionType({ sectionId, type })` | Change a section's type |
| `markClean()` | Reset the `isDirty` flag after publish |

**Persistence**: On every change (`isDirty === true`), the draft is saved to `localStorage` via `saveDraftToStorage()`. On load, it checks `loadDraftFromStorage()` and restores if the slug matches.

### `uiSlice`
**Purpose**: Transient editor UI state (not persisted).

| State | Purpose |
|---|---|
| `selectedSectionId` | Which section is selected for editing |
| `sidebarOpen` | Whether the section list sidebar is visible |
| `previewMode` | Toggle between editor view and full-page preview |

### `publishSlice`
**Purpose**: Manages the publish lifecycle and version history.

| Field | Purpose |
|---|---|
| `versions[]` | Array of all published versions |
| `currentVersion` | Latest version string (e.g. `"1.2.0"`) |
| `isPublishing` | Loading state for async publish |
| `error` | Error message from failed publish |
| `lastPublished` | ISO timestamp of last publish |

**Async Thunk**: `publishDraft({ page, changelog })` → POSTs to `/api/publish` → server diffs, bumps version, saves snapshot → returns `PublishVersion`.

### State Shape

```
{
  draftPage: { page: Page | null, isDirty: boolean },
  ui: { selectedSectionId: string | null, sidebarOpen: boolean, previewMode: boolean },
  publish: { versions: [], currentVersion: null, isPublishing: false, error: null, lastPublished: null }
}
```

No direct mutation outside Redux. All state changes go through dispatched actions.

---

## 3. Contentful Model + Adapter Explanation

### Content Model (in Contentful)

**Page** (content type ID: `page`)
| Field | Type | Description |
|---|---|---|
| `pageId` | Short text (Entry title) | Unique page identifier |
| `slug` | Short text | URL slug (e.g. `"/"`, `"about"`) |
| `title` | Short text | Page display title |
| `sections` | References, many | Ordered list of Section entries |

**Section** (content type ID: `section`)
| Field | Type | Description |
|---|---|---|
| `type` | Short text | Section type (e.g. `"hero"`, `"features"`) |
| `props` | JSON Object | Section-specific properties |

### Adapter Layer (`contentfulClient.ts`)

The adapter handles three transformations:

**1. Type Mapping** — Contentful type names → app type names:
```
"features"    → "featureGrid"
"hero"        → "hero"
"testimonial" → "testimonial"
"cta"         → "cta"
```

**2. Prop Normalization** — Contentful prop shapes → component-expected shapes:
- Features: `{ items: [{ title, desc }] }` → `{ features: [{ title, description }] }`
- Hero: `{ buttonText }` → `{ ctaText }`

**3. Entry Mapping** — Contentful SDK response → domain `Page` type:
```typescript
// Contentful entry with sys.id, fields.slug, linked section entries
//    ↓ mapEntryToPage()
// { pageId, slug, title, sections: [{ id, type, props }] }
```

### Slug Resolution Strategy

`fetchPageBySlug(slug)` tries three strategies in order:
1. Match `fields.slug === slug`
2. Match `fields.pageId === slug`
3. Return first available page (fallback)

If Contentful is not configured (no env vars), the app returns demo data from `getDemoPage()`.

### Draft vs Published

- **Published**: Uses `cdn.contentful.com` with `CONTENTFUL_ACCESS_TOKEN`
- **Draft/Preview**: Uses `preview.contentful.com` with `CONTENTFUL_PREVIEW_TOKEN`
- Toggled via `?preview=true` query parameter on `/preview/[slug]`

---

## 4. Publish + SemVer Logic

### Publish Flow

```
User clicks "Publish" in Studio
    ↓
PublishDialog collects optional changelog
    ↓
Redux thunk: publishDraft({ page, changelog })
    ↓
POST /api/publish
    ↓
Server validates page with Zod (PageSchema)
    ↓
Server checks RBAC (publisher role required — middleware + route-level)
    ↓
Server loads previous versions from releases/<slug>/
    ↓
Idempotent check: if snapshot === lastVersion.snapshot → return existing
    ↓
diffPages(oldPage, newPage) → { bump: "patch"|"minor"|"major", changes: string[] }
    ↓
bumpVersion(currentVersion, bump) → new version string
    ↓
Save releases/<slug>/<version>.json (immutable snapshot)
    ↓
Return { version, snapshot, timestamp, changelog }
```

### SemVer Rules (Fixed/Deterministic)

| Change | Bump | Examples |
|---|---|---|
| Text/prop value change | **Patch** | `heading: "Hello"` → `"Hi"`, prop value edit |
| Add section | **Minor** | New hero section added |
| Add optional prop | **Minor** | Added `subheading` to hero |
| Reorder sections | **Minor** | Sections swapped positions |
| Remove section | **Major** | Deleted a CTA section |
| Change section type | **Major** | `hero` → `cta` |
| Remove required prop | **Major** | Removed `heading` from hero |
| Initial release | **Major** | First publish → `1.0.0` |

### Diff Algorithm (`diffPages`)

1. Compare titles
2. Build ID-keyed maps of old vs new sections
3. Detect removed sections (in old, not in new) → Major
4. Detect added sections (in new, not in old) → Minor
5. For shared sections: detect type changes (Major), prop diffs (Patch)
6. Detect order changes → Minor
7. Return highest bump level + human-readable change list

### Immutable Snapshots

Published versions are saved as JSON files:
```
releases/
  home/
    1.0.0.json    # { version, snapshot: Page, timestamp, changelog }
    1.0.1.json
    1.1.0.json
```

Same draft published twice → idempotent (returns existing version, no new file).

---

## 5. Accessibility Evidence

### WCAG 2.2 AAA Compliance Measures

| Criterion | Implementation |
|---|---|
| **Keyboard operability** | All interactive elements (buttons, section list items, dialog cards) are focusable via `tabIndex={0}` and respond to `Enter`/`Space` key events |
| **Visible focus states** | Tailwind's `outline-ring/50` applied globally via `globals.css` (`* { @apply outline-ring/50 }`) |
| **Logical heading hierarchy** | `h1` for page title → `h2` for section headings (hero, features, testimonial, CTA) → no skipped levels |
| **Landmark regions** | `<main>`, `<header>`, `<nav>`, `<aside>`, `<section>`, `<footer>` used semantically with `aria-label` / `aria-labelledby` |
| **Form labelling** | Every input has an associated `<Label htmlFor="...">` or `aria-label` attribute |
| **ARIA roles** | `role="listbox"` + `role="option"` + `aria-selected` on section list; `role="alert"` for error states; `role="list"` + `role="listitem"` on feature grid |
| **Screen-reader text** | `sr-only` class used for hidden headings (e.g., "Testimonial" section heading) |
| **Alt text** | Images include descriptive `alt` attributes (e.g., `alt="Portrait of {author}"`) |
| **Decorative content** | Emojis/icons marked with `aria-hidden="true"` |
| **`prefers-reduced-motion`** | Tailwind CSS respects the media query by default; `tw-animate-css` animations follow user preference |
| **Color contrast** | shadcn/ui's default theme uses WCAG-compliant contrast ratios for text/background pairs |
| **Error boundaries** | Invalid section data renders a styled fallback with "Try Again" button instead of crashing |

### Accessible Patterns Used

- **Section list**: ARIA listbox pattern with keyboard navigation
- **Dialogs**: shadcn/ui `Dialog` component with focus trap, `Escape` to close, proper `aria-labelledby`
- **Dropdown menu**: shadcn/ui `DropdownMenu` with full keyboard support (arrow keys, Enter, Escape)
- **Buttons**: All have visible labels or `aria-label` for icon-only buttons
- **Live preview**: Wrapped in `<main aria-label="Page: {title}">` for screen reader context

---

## 6. What Is Incomplete and Why

### Not Implemented

| Feature | Reason |
|---|---|
| **Unit tests** (schema validation, SemVer diff logic) | Skipped to prioritize feature completeness within time constraints. The schema validation and diff logic are deterministic and testable — tests would use `schemas.ts` `validatePage()`/`validateSectionProps()` and `semver.ts` `diffPages()`/`bumpVersion()` directly. |
| **Playwright e2e tests** (preview renders, CTA interaction) | Requires Playwright setup + browser installation. The app's routes are functional and manually verified. |
| **axe accessibility audit** (via Playwright) | Would run `@axe-core/playwright` against rendered pages. The WCAG compliance is implemented at the component level but not yet verified with automated tooling. |
| **`a11y-report.json` artifact** | Depends on Playwright + axe integration. Would be generated in CI and uploaded as a GitHub Actions artifact. |
| **CI test step** | The CI workflow runs lint + type-check + build. Test and a11y steps would be added once the test suite is in place. |
| **Vercel deployment** | The app is Vercel-ready (Next.js App Router). Deployment requires connecting the GitHub repo to Vercel and setting environment variables. Not done as it requires account setup. |
| **Real authentication** | RBAC uses a cookie-based role switcher for demonstration. Production would integrate with an auth provider (e.g., NextAuth.js, Clerk) to issue JWTs with role claims. |
| **Contentful write-back** | The studio edits are local (Redux + localStorage). Publishing saves snapshots to the filesystem. Writing back to Contentful would require the Management API and is out of scope for this sprint. |

### Known Limitations

- **Middleware deprecation warning**: Next.js 16 shows a warning about `middleware.ts` being deprecated in favor of `proxy.ts`. The middleware still functions correctly.
- **File-based publish storage**: Published versions are stored as JSON files in `releases/`. This works for development but would need a database (or Contentful Management API) for production.
- **Single-user editing**: No real-time collaboration or conflict resolution. The draft is per-browser via localStorage.

---

## Getting Started

### Prerequisites
- Node.js 20+
- npm

### Installation

```bash
npm install
```

### Environment Variables

Copy `.env.example` to `.env.local` and fill in your Contentful credentials:

```env
CONTENTFUL_SPACE_ID=your_space_id
CONTENTFUL_ACCESS_TOKEN=your_delivery_token
CONTENTFUL_PREVIEW_TOKEN=your_preview_token
```

> The app works without Contentful configured — it uses demo data as a fallback.

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build

```bash
npm run build
npm start
```

### Routes

| Route | Description | Required Role |
|---|---|---|
| `/` | Homepage / dashboard | Any |
| `/preview/[slug]` | Rendered landing page preview | viewer+ |
| `/studio/[slug]` | WYSIWYG-lite page editor | editor+ |
| `/api/page/[slug]` | Page data API | Any |
| `/api/publish` | Publish endpoint | publisher |

### Role Switching (Development)

Use the role switcher dropdown in the top-right corner of the homepage to set your role cookie:
- **Viewer**: Can only preview pages
- **Editor**: Can edit drafts in the studio
- **Publisher**: Can edit and publish versioned releases
