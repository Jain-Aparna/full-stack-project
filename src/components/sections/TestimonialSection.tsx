"use client";

import { Card, CardContent } from "@/components/ui/card";
import type { TestimonialProps } from "@/lib/schemas";

export default function TestimonialSection({
  props,
}: {
  props: TestimonialProps;
  id: string;
}) {
  return (
    <section className="bg-muted/50 px-6 py-20" aria-labelledby="testimonial-heading">
      <div className="mx-auto max-w-3xl">
        <h2 id="testimonial-heading" className="sr-only">
          Testimonial
        </h2>
        <Card className="border-0 bg-transparent shadow-none">
          <CardContent className="space-y-6 text-center pt-6">
            <blockquote className="text-xl font-medium italic leading-relaxed">
              &ldquo;{props.quote}&rdquo;
            </blockquote>
            <div className="flex flex-col items-center gap-2">
              {props.avatar && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={props.avatar}
                  alt={`Portrait of ${props.author}`}
                  className="h-12 w-12 rounded-full object-cover"
                />
              )}
              <div>
                <p className="font-semibold">{props.author}</p>
                {props.role && (
                  <p className="text-sm text-muted-foreground">{props.role}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
