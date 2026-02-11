"use client";

import { Button } from "@/components/ui/button";
import type { HeroProps } from "@/lib/schemas";

export default function HeroSection({ props }: { props: HeroProps; id: string }) {
  return (
    <section
      className="relative flex min-h-[60vh] flex-col items-center justify-center px-6 py-24 text-center"
      style={
        props.backgroundImage
          ? {
              backgroundImage: `url(${props.backgroundImage})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
          : undefined
      }
      aria-labelledby="hero-heading"
    >
      {props.backgroundImage && (
        <div className="absolute inset-0 bg-black/40" aria-hidden="true" />
      )}
      <div className="relative z-10 max-w-3xl space-y-6">
        <h1
          id="hero-heading"
          className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl"
        >
          {props.heading}
        </h1>
        {props.subheading && (
          <p className="text-lg text-muted-foreground sm:text-xl">
            {props.subheading}
          </p>
        )}
        {props.ctaText && props.ctaUrl && (
          <Button asChild size="lg" className="mt-4">
            <a href={props.ctaUrl}>{props.ctaText}</a>
          </Button>
        )}
      </div>
    </section>
  );
}
