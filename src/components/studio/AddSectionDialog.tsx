"use client";

import { useState } from "react";
import type { SectionType } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";

const SECTION_OPTIONS: { type: SectionType; label: string; icon: string; desc: string }[] = [
  { type: "hero", label: "Hero", icon: "🎯", desc: "Large banner with heading, subheading, and CTA" },
  { type: "featureGrid", label: "Feature Grid", icon: "📊", desc: "Grid of feature cards with icons" },
  { type: "testimonial", label: "Testimonial", icon: "💬", desc: "Customer quote with author info" },
  { type: "cta", label: "Call to Action", icon: "🚀", desc: "Highlighted section with action button" },
];

interface AddSectionDialogProps {
  onAdd: (type: SectionType) => void;
}

export default function AddSectionDialog({ onAdd }: AddSectionDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          + Add
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Section</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3 pt-2">
          {SECTION_OPTIONS.map((option) => (
            <Card
              key={option.type}
              className="cursor-pointer transition-shadow hover:shadow-md"
              onClick={() => {
                onAdd(option.type);
                setOpen(false);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onAdd(option.type);
                  setOpen(false);
                }
              }}
              aria-label={`Add ${option.label} section`}
            >
              <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
                <span className="text-2xl" aria-hidden="true">{option.icon}</span>
                <p className="text-sm font-semibold">{option.label}</p>
                <p className="text-xs text-muted-foreground">{option.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
