"use client";

import type { Section } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface SectionListProps {
  sections: Section[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRemove?: (id: string) => void;
  onReorder?: (fromIndex: number, toIndex: number) => void;
}

export default function SectionList({
  sections,
  selectedId,
  onSelect,
  onRemove,
  onReorder,
}: SectionListProps) {
  return (
    <ul className="space-y-1 p-2" role="listbox" aria-label="Page sections">
      {sections.map((section, index) => (
        <li
          key={section.id}
          role="option"
          aria-selected={selectedId === section.id}
          className={`group flex items-center gap-2 rounded-md px-3 py-2 text-sm cursor-pointer transition-colors ${
            selectedId === section.id
              ? "bg-primary/10 text-primary"
              : "hover:bg-muted"
          }`}
          onClick={() => onSelect(section.id)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSelect(section.id);
            }
          }}
          tabIndex={0}
        >
          <span className="flex-1 truncate font-medium capitalize">
            {section.type}
          </span>
          <Badge variant="outline" className="text-[10px]">
            {index + 1}
          </Badge>

          {onReorder && (
            <div className="hidden gap-0.5 group-hover:flex">
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                disabled={index === 0}
                onClick={(e) => {
                  e.stopPropagation();
                  onReorder(index, index - 1);
                }}
                aria-label={`Move ${section.type} section up`}
              >
                ↑
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                disabled={index === sections.length - 1}
                onClick={(e) => {
                  e.stopPropagation();
                  onReorder(index, index + 1);
                }}
                aria-label={`Move ${section.type} section down`}
              >
                ↓
              </Button>
            </div>
          )}

          {onRemove && (
            <Button
              variant="ghost"
              size="icon"
              className="hidden h-6 w-6 text-destructive group-hover:flex"
              onClick={(e) => {
                e.stopPropagation();
                onRemove(section.id);
              }}
              aria-label={`Remove ${section.type} section`}
            >
              ×
            </Button>
          )}
        </li>
      ))}
      {sections.length === 0 && (
        <li className="px-3 py-8 text-center text-sm text-muted-foreground">
          No sections yet. Add one to get started.
        </li>
      )}
    </ul>
  );
}
