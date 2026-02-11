"use client";

import React, { Component, type ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("ErrorBoundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <section className="px-6 py-12" role="alert">
          <Card className="mx-auto max-w-2xl border-destructive">
            <CardContent className="flex flex-col items-center gap-4 py-8 text-center">
              <Badge variant="destructive">Render Error</Badge>
              <p className="text-sm text-muted-foreground">
                Something went wrong rendering this section.
              </p>
              <p className="text-xs font-mono text-destructive">
                {this.state.error?.message}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => this.setState({ hasError: false, error: undefined })}
              >
                Try Again
              </Button>
            </CardContent>
          </Card>
        </section>
      );
    }

    return this.props.children;
  }
}
