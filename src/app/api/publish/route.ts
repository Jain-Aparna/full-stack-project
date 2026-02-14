// import { NextRequest, NextResponse } from "next/server";
// import { validatePage, type Page } from "@/lib/schemas";
// import { diffPages, bumpVersion } from "@/lib/semver";
// import { getRoleFromRequest, canPublish } from "@/lib/rbac";
// import fs from "fs/promises";
// import path from "path";

// // ── In-memory store for versions (+ filesystem persistence) ──
// const RELEASES_DIR = path.join(process.cwd(), "releases");

// async function ensureReleasesDir(slug: string) {
//   const dir = path.join(RELEASES_DIR, slug);
//   await fs.mkdir(dir, { recursive: true });
//   return dir;
// }

// async function getVersions(slug: string) {
//   const dir = path.join(RELEASES_DIR, slug);
//   try {
//     const files = await fs.readdir(dir);
//     const versions = await Promise.all(
//       files
//         .filter((f) => f.endsWith(".json"))
//         .map(async (f) => {
//           const content = await fs.readFile(path.join(dir, f), "utf-8");
//           return JSON.parse(content);
//         })
//     );
//     return versions.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
//   } catch {
//     return [];
//   }
// }

// export async function POST(request: NextRequest) {
//   // ── RBAC check (belt-and-suspenders alongside middleware) ──
//   const role = getRoleFromRequest(request.headers.get("cookie"));
//   if (!canPublish(role)) {
//     return NextResponse.json(
//       { error: "Forbidden: publisher role required" },
//       { status: 403 }
//     );
//   }

//   const body = await request.json();
//   const { page, changelog, currentVersion } = body as {
//     page: Page;
//     changelog: string;
//     currentVersion: string | null;
//   };

//   // ── Validate ──
//   const validation = validatePage(page);
//   if (!validation.success) {
//     return NextResponse.json(
//       { error: "Invalid page data", details: validation.error.format() },
//       { status: 400 }
//     );
//   }

//   // ── Diff + version bump ──
//   const versions = await getVersions(page.slug);
//   const lastVersion =
//     versions.length > 0 ? versions[versions.length - 1] : null;

//   // Idempotent: if draft matches last snapshot, return existing version
//   if (lastVersion && JSON.stringify(lastVersion.snapshot) === JSON.stringify(page)) {
//     return NextResponse.json(lastVersion);
//   }

//   const diff = diffPages(lastVersion?.snapshot ?? null, page);
//   const newVersionStr = bumpVersion(currentVersion ?? lastVersion?.version ?? null, diff.bump);

//   const release = {
//     version: newVersionStr,
//     snapshot: page,
//     timestamp: new Date().toISOString(),
//     changelog: changelog || diff.changes.join("\n"),
//   };

//   // ── Persist snapshot ──
//   const dir = await ensureReleasesDir(page.slug);
//   await fs.writeFile(
//     path.join(dir, `${newVersionStr}.json`),
//     JSON.stringify(release, null, 2)
//   );

//   return NextResponse.json(release, { status: 201 });
// }

// export async function GET(request: NextRequest) {
//   const slug = request.nextUrl.searchParams.get("slug");
//   if (!slug) {
//     return NextResponse.json({ error: "slug parameter required" }, { status: 400 });
//   }

//   const versions = await getVersions(slug);
//   return NextResponse.json({ versions });
// }

import { NextRequest, NextResponse } from "next/server";
import { validatePage, type Page } from "@/lib/schemas";
import { diffPages, bumpVersion } from "@/lib/semver";
import { getRoleFromRequest, canPublish } from "@/lib/rbac";
import fs from "fs/promises";
import path from "path";


const PROJECT_RELEASES_DIR = path.join(process.cwd(), "releases");
const TMP_RELEASES_DIR = path.join("/tmp", "releases");

async function getReleasesDir(): Promise<string> {
  try {
    await fs.access(PROJECT_RELEASES_DIR, fs.constants?.W_OK ?? 2);
    return PROJECT_RELEASES_DIR;
  } catch {
    return TMP_RELEASES_DIR;
  }
}

async function ensureReleasesDir(slug: string) {
  const baseDir = await getReleasesDir();
  const dir = path.join(baseDir, slug);
  await fs.mkdir(dir, { recursive: true });
  return dir;
}

async function getVersions(slug: string) {
  const dirs = [
    path.join(PROJECT_RELEASES_DIR, slug),
    path.join(TMP_RELEASES_DIR, slug),
  ];

  const allVersions: any[] = [];

  for (const dir of dirs) {
    try {
      const files = await fs.readdir(dir);
      const versions = await Promise.all(
        files
          .filter((f) => f.endsWith(".json"))
          .map(async (f) => {
            const content = await fs.readFile(path.join(dir, f), "utf-8");
            return JSON.parse(content);
          })
      );
      allVersions.push(...versions);
    } catch {
    }
  }

  const unique = new Map(allVersions.map((v) => [v.version, v]));
  return Array.from(unique.values()).sort((a, b) =>
    a.timestamp.localeCompare(b.timestamp)
  );
}

export async function POST(request: NextRequest) {
  const role = getRoleFromRequest(request.headers.get("cookie"));
  if (!canPublish(role)) {
    return NextResponse.json(
      { error: "Forbidden: publisher role required" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const { page, changelog, currentVersion } = body as {
    page: Page;
    changelog: string;
    currentVersion: string | null;
  };

  const validation = validatePage(page);
  if (!validation.success) {
    return NextResponse.json(
      { error: "Invalid page data", details: validation.error.format() },
      { status: 400 }
    );
  }

  const versions = await getVersions(page.slug);
  const lastVersion =
    versions.length > 0 ? versions[versions.length - 1] : null;

  if (lastVersion && JSON.stringify(lastVersion.snapshot) === JSON.stringify(page)) {
    return NextResponse.json(lastVersion);
  }

  const diff = diffPages(lastVersion?.snapshot ?? null, page);
  const newVersionStr = bumpVersion(currentVersion ?? lastVersion?.version ?? null, diff.bump);

  const release = {
    version: newVersionStr,
    snapshot: page,
    timestamp: new Date().toISOString(),
    changelog: changelog || diff.changes.join("\n"),
  };

  try {
    const dir = await ensureReleasesDir(page.slug);
    await fs.writeFile(
      path.join(dir, `${newVersionStr}.json`),
      JSON.stringify(release, null, 2)
    );
  } catch (err) {
    console.warn("Could not persist release to filesystem:", err);
  }

  return NextResponse.json(release, { status: 201 });
}

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ error: "slug parameter required" }, { status: 400 });
  }

  const versions = await getVersions(slug);
  return NextResponse.json({ versions });
}

