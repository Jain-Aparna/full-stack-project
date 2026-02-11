"use client";

import { Button } from "@/components/ui/button";
import type { CtaProps } from "@/lib/schemas";

export default function CtaSection({ props }: { props: CtaProps; id: string }) {
  const isPrimary = props.variant !== "secondary";

  return (
    <section
      className={`px-6 py-20 ${
        isPrimary ? "bg-primary text-primary-foreground" : "bg-secondary"
      }`}
      aria-labelledby="cta-heading"
    >
      <div className="mx-auto max-w-2xl text-center space-y-6">
        <h2 id="cta-heading" className="text-3xl font-bold tracking-tight">
          {props.heading}
        </h2>
        {props.description && (
          <p className={isPrimary ? "text-primary-foreground/80" : "text-muted-foreground"}>
            {props.description}
          </p>
        )}
        <Button
          asChild
          size="lg"
          variant={isPrimary ? "secondary" : "default"}
        >
          <a href={props.buttonUrl}>{props.buttonText}</a>
        </Button>
      </div>
    </section>
  );
}
