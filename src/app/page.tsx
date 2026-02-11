import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import RoleSwitcher from "@/components/RoleSwitcher";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="border-b">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <h1 className="text-xl font-bold tracking-tight">Page Studio</h1>
          <div className="flex items-center gap-3">
            <RoleSwitcher />
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="px-6 py-24 text-center" aria-labelledby="home-heading">
        <div className="mx-auto max-w-3xl space-y-6">
          <Badge variant="secondary" className="text-sm">
            Schema-driven landing pages
          </Badge>
          <h2
            id="home-heading"
            className="text-4xl font-bold tracking-tight sm:text-5xl"
          >
            Build, Edit &amp; Publish
            <br />
            Landing Pages
          </h2>
          <p className="text-lg text-muted-foreground">
            Load pages from Contentful, edit them in a WYSIWYG-lite studio,
            preview live, and publish immutable versioned releases.
          </p>
          <div className="flex justify-center gap-4">
            <Button asChild size="lg">
              <Link href="/studio/demo">Open Studio</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/preview/demo">Preview Demo</Link>
            </Button>
          </div>
        </div>
      </section>

      <Separator />

      {/* Features */}
      <section className="px-6 py-20" aria-labelledby="features-heading">
        <div className="mx-auto max-w-6xl">
          <h2
            id="features-heading"
            className="mb-12 text-center text-3xl font-bold"
          >
            Architecture Overview
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Schema-Driven Renderer",
                desc: "Zod-validated schemas, typed section registry, and error boundaries ensure safe rendering.",
                badge: "Core",
              },
              {
                title: "Contentful Integration",
                desc: "Real Contentful client with adapter pattern. Draft vs published support. No CMS logic in UI.",
                badge: "Data",
              },
              {
                title: "Redux Studio Editor",
                desc: "WYSIWYG-lite editing with Redux slices for draftPage, ui state, and publish flow.",
                badge: "Editor",
              },
              {
                title: "RBAC Enforcement",
                desc: "Server-side role checks via middleware. Viewer → preview, Editor → studio, Publisher → publish.",
                badge: "Security",
              },
              {
                title: "SemVer Publishing",
                desc: "Deterministic diff logic, automatic version bumps, immutable JSON snapshots.",
                badge: "Release",
              },
              {
                title: "WCAG 2.2 AAA",
                desc: "Keyboard navigation, visible focus, logical headings, prefers-reduced-motion, labeled forms.",
                badge: "a11y",
              },
            ].map((feature) => (
              <Card key={feature.title}>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{feature.badge}</Badge>
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {feature.desc}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Quick links */}
      <section className="bg-muted/50 px-6 py-16" aria-labelledby="routes-heading">
        <div className="mx-auto max-w-4xl text-center">
          <h2 id="routes-heading" className="mb-8 text-2xl font-bold">
            Routes
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardContent className="py-6">
                <code className="text-sm font-mono">/preview/[slug]</code>
                <p className="mt-2 text-sm text-muted-foreground">
                  Rendered landing page preview
                </p>
                <Button asChild variant="link" className="mt-2">
                  <Link href="/preview/demo">Try it →</Link>
                </Button>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="py-6">
                <code className="text-sm font-mono">/studio/[slug]</code>
                <p className="mt-2 text-sm text-muted-foreground">
                  WYSIWYG-lite page editor (requires editor role)
                </p>
                <Button asChild variant="link" className="mt-2">
                  <Link href="/studio/demo">Try it →</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <footer className="border-t px-6 py-8 text-center text-sm text-muted-foreground">
        Page Studio — Schema-driven landing page builder
      </footer>
    </div>
  );
}
