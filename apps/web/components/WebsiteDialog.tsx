"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useReturnFocus } from "@/hooks/useReturnFocus";
import { addWebsite, cleanUrl, editWebsite, type Website } from "@/lib/websites";

type WebsiteDialogProps = {
  website: Website | null; // the website to edit, or null to add a new one
  onClose: () => void;
  onSaved: () => void;
};

export function WebsiteDialog({ website, onClose, onSaved }: WebsiteDialogProps) {
  const returnFocus = useReturnFocus();
  const [url, setUrl] = useState(website ? website.url : "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const newUrl = cleanUrl(url);
    if (!newUrl) {
      setError("Enter a web address, like example.com");
      return;
    }

    setBusy(true);
    setError("");
    try {
      if (website) {
        await editWebsite(website.id, newUrl);
        toast.success("Changes saved");
      } else {
        await addWebsite(newUrl);
        toast.success("Website added");
      }
      onSaved();
      onClose();
    } catch {
      setError("Couldn't save the website. Try again.");
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent onCloseAutoFocus={returnFocus}>
        <form onSubmit={handleSubmit} noValidate className="grid gap-5">
          <DialogHeader>
            <DialogTitle>{website ? "Edit website" : "Add website"}</DialogTitle>
            <DialogDescription>
              {website
                ? "New checks will use this address. Earlier checks stay in the counts."
                : "It will be checked every three minutes."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="url">Web address</Label>
            <Input
              id="url"
              type="url"
              placeholder="example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              aria-invalid={error !== ""}
              aria-describedby={error ? "url-error" : undefined}
              className="h-11"
            />
            {error && (
              <p id="url-error" role="alert" className="text-sm text-down">
                {error}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? "Saving..." : website ? "Save changes" : "Add website"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
