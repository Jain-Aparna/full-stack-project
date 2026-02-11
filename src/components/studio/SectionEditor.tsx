"use client";

import type { Section } from "@/lib/schemas";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface SectionEditorProps {
  section: Section;
  onUpdate: (props: Record<string, unknown>) => void;
}

export default function SectionEditor({ section, onUpdate }: SectionEditorProps) {
  const props = section.props as Record<string, unknown>;

  const handleChange = (key: string, value: unknown) => {
    onUpdate({ [key]: value });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h3 className="text-base font-semibold capitalize">{section.type}</h3>
        <Badge variant="outline" className="text-[10px]">
          {section.id.slice(0, 8)}
        </Badge>
      </div>
      <Separator />

      {section.type === "hero" && (
        <HeroEditor props={props} onChange={handleChange} />
      )}
      {section.type === "featureGrid" && (
        <FeatureGridEditor
          props={props}
          onUpdate={onUpdate}
        />
      )}
      {section.type === "testimonial" && (
        <TestimonialEditor props={props} onChange={handleChange} />
      )}
      {section.type === "cta" && (
        <CtaEditor props={props} onChange={handleChange} />
      )}
    </div>
  );
}

// ── Hero Editor ──
function HeroEditor({
  props,
  onChange,
}: {
  props: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="hero-heading">Heading</Label>
        <Input
          id="hero-heading"
          value={(props.heading as string) ?? ""}
          onChange={(e) => onChange("heading", e.target.value)}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="hero-subheading">Subheading</Label>
        <Input
          id="hero-subheading"
          value={(props.subheading as string) ?? ""}
          onChange={(e) => onChange("subheading", e.target.value)}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="hero-cta-text">CTA Text</Label>
        <Input
          id="hero-cta-text"
          value={(props.ctaText as string) ?? ""}
          onChange={(e) => onChange("ctaText", e.target.value)}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="hero-cta-url">CTA URL</Label>
        <Input
          id="hero-cta-url"
          value={(props.ctaUrl as string) ?? ""}
          onChange={(e) => onChange("ctaUrl", e.target.value)}
          type="url"
        />
      </div>
    </div>
  );
}

// ── Feature Grid Editor ──
function FeatureGridEditor({
  props,
  onUpdate,
}: {
  props: Record<string, unknown>;
  onUpdate: (props: Record<string, unknown>) => void;
}) {
  const features = (props.features as Array<{ title: string; description: string; icon?: string }>) ?? [];

  const updateFeature = (index: number, field: string, value: string) => {
    const updated = features.map((f, i) =>
      i === index ? { ...f, [field]: value } : f
    );
    onUpdate({ features: updated });
  };

  const addFeature = () => {
    onUpdate({
      features: [...features, { title: "New Feature", description: "Description", icon: "✨" }],
    });
  };

  const removeFeature = (index: number) => {
    onUpdate({ features: features.filter((_, i) => i !== index) });
  };

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="fg-heading">Heading</Label>
        <Input
          id="fg-heading"
          value={(props.heading as string) ?? ""}
          onChange={(e) => onUpdate({ heading: e.target.value })}
        />
      </div>
      <Separator />
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Features ({features.length})</Label>
          <Button variant="outline" size="sm" onClick={addFeature}>
            + Add
          </Button>
        </div>
        {features.map((feature, idx) => (
          <div key={idx} className="space-y-2 rounded-md border p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Feature {idx + 1}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-5 w-5 text-destructive"
                onClick={() => removeFeature(idx)}
                aria-label={`Remove feature ${idx + 1}`}
              >
                ×
              </Button>
            </div>
            <Input
              placeholder="Icon (emoji)"
              value={feature.icon ?? ""}
              onChange={(e) => updateFeature(idx, "icon", e.target.value)}
              aria-label={`Feature ${idx + 1} icon`}
            />
            <Input
              placeholder="Title"
              value={feature.title}
              onChange={(e) => updateFeature(idx, "title", e.target.value)}
              aria-label={`Feature ${idx + 1} title`}
            />
            <Input
              placeholder="Description"
              value={feature.description}
              onChange={(e) => updateFeature(idx, "description", e.target.value)}
              aria-label={`Feature ${idx + 1} description`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Testimonial Editor ──
function TestimonialEditor({
  props,
  onChange,
}: {
  props: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="test-quote">Quote</Label>
        <Input
          id="test-quote"
          value={(props.quote as string) ?? ""}
          onChange={(e) => onChange("quote", e.target.value)}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="test-author">Author</Label>
        <Input
          id="test-author"
          value={(props.author as string) ?? ""}
          onChange={(e) => onChange("author", e.target.value)}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="test-role">Role</Label>
        <Input
          id="test-role"
          value={(props.role as string) ?? ""}
          onChange={(e) => onChange("role", e.target.value)}
        />
      </div>
    </div>
  );
}

// ── CTA Editor ──
function CtaEditor({
  props,
  onChange,
}: {
  props: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="cta-heading">Heading</Label>
        <Input
          id="cta-heading"
          value={(props.heading as string) ?? ""}
          onChange={(e) => onChange("heading", e.target.value)}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="cta-desc">Description</Label>
        <Input
          id="cta-desc"
          value={(props.description as string) ?? ""}
          onChange={(e) => onChange("description", e.target.value)}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="cta-btn-text">Button Text</Label>
        <Input
          id="cta-btn-text"
          value={(props.buttonText as string) ?? ""}
          onChange={(e) => onChange("buttonText", e.target.value)}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="cta-btn-url">Button URL</Label>
        <Input
          id="cta-btn-url"
          value={(props.buttonUrl as string) ?? ""}
          onChange={(e) => onChange("buttonUrl", e.target.value)}
          type="url"
        />
      </div>
    </div>
  );
}
