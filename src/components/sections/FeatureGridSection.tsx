"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { FeatureGridProps } from "@/lib/schemas";

export default function FeatureGridSection({
  props,
}: {
  props: FeatureGridProps;
  id: string;
}) {
  return (
    <section className="px-6 py-20" aria-labelledby="features-heading">
      <div className="mx-auto max-w-6xl">
        {props.heading && (
          <h2
            id="features-heading"
            className="mb-12 text-center text-3xl font-bold tracking-tight"
          >
            {props.heading}
          </h2>
        )}
        <div
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          role="list"
        >
          {props.features.map((feature, idx) => (
            <Card key={idx} role="listitem" className="transition-shadow hover:shadow-lg">
              <CardHeader>
                {feature.icon && (
                  <span className="mb-2 text-3xl" aria-hidden="true">
                    {feature.icon}
                  </span>
                )}
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
