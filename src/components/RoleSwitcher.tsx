"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import type { Role } from "@/lib/schemas";

const ROLES: { value: Role; label: string; desc: string }[] = [
  { value: "viewer", label: "Viewer", desc: "Preview only" },
  { value: "editor", label: "Editor", desc: "Edit drafts" },
  { value: "publisher", label: "Publisher", desc: "Edit + Publish" },
];

export default function RoleSwitcher() {
  const [currentRole, setCurrentRole] = useState<Role>("viewer");

  useEffect(() => {
    const match = document.cookie
      .split(";")
      .find((c) => c.trim().startsWith("x-user-role="));
    if (match) {
      setCurrentRole(match.split("=")[1] as Role);
    }
  }, []);

  const switchRole = (role: Role) => {
    document.cookie = `x-user-role=${role}; path=/; max-age=86400`;
    setCurrentRole(role);
    window.location.reload();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          Role: <Badge variant="secondary">{currentRole}</Badge>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {ROLES.map((r) => (
          <DropdownMenuItem
            key={r.value}
            onClick={() => switchRole(r.value)}
            className={currentRole === r.value ? "bg-accent" : ""}
          >
            <div>
              <p className="font-medium">{r.label}</p>
              <p className="text-xs text-muted-foreground">{r.desc}</p>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
