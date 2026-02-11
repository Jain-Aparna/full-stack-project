"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function UnsupportedSection({
  id,
  type,
}: {
  id: string;
  type: string;
}) {
  return (
    <section className="px-6 py-12" role="alert">
      <Card className="mx-auto max-w-2xl border-dashed border-destructive/50">
        <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
          <Badge variant="destructive">Unsupported Section</Badge>
          <p className="text-sm text-muted-foreground">
            Section type <code className="font-mono font-bold">&quot;{type}&quot;</code>{" "}
            is not registered. <span className="text-xs">(id: {id})</span>
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
