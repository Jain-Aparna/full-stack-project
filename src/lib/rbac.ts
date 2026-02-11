import { type Role } from "@/lib/schemas";

// ── Permission definitions ──
const PERMISSIONS = {
  viewer: ["preview"],
  editor: ["preview", "studio", "editDraft"],
  publisher: ["preview", "studio", "editDraft", "publish"],
} as const;

type Permission = "preview" | "studio" | "editDraft" | "publish";

export function hasPermission(role: Role, permission: Permission): boolean {
  return (PERMISSIONS[role] as readonly string[]).includes(permission);
}

export function canAccessStudio(role: Role): boolean {
  return hasPermission(role, "studio");
}

export function canPublish(role: Role): boolean {
  return hasPermission(role, "publish");
}

export function canPreview(role: Role): boolean {
  return hasPermission(role, "preview");
}

export function getRoleFromRequest(
  cookieHeader?: string | null
): Role {
  if (!cookieHeader) return "viewer";

  // Parse the x-user-role cookie
  const cookies = Object.fromEntries(
    cookieHeader.split(";").map((c) => {
      const [key, ...rest] = c.trim().split("=");
      return [key, rest.join("=")];
    })
  );

  const role = cookies["x-user-role"];
  if (role === "editor" || role === "publisher") return role;
  return "viewer";
}

export type { Permission };
