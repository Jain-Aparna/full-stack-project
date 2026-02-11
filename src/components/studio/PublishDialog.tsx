"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

interface PublishDialogProps {
  onPublish: (changelog: string) => void;
  isPublishing: boolean;
  disabled: boolean;
}

export default function PublishDialog({
  onPublish,
  isPublishing,
  disabled,
}: PublishDialogProps) {
  const [open, setOpen] = useState(false);
  const [changelog, setChangelog] = useState("");

  const handlePublish = () => {
    onPublish(changelog);
    setChangelog("");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" disabled={disabled}>
          Publish
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Publish Version</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="changelog">Changelog (optional)</Label>
            <Input
              id="changelog"
              placeholder="Describe what changed..."
              value={changelog}
              onChange={(e) => setChangelog(e.target.value)}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            The version number will be automatically determined based on your
            changes (patch/minor/major).
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handlePublish} disabled={isPublishing}>
            {isPublishing ? "Publishing..." : "Publish"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
