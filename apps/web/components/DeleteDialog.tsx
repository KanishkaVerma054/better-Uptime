"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useReturnFocus } from "@/hooks/useReturnFocus";
import { deleteWebsites, shortUrl, type Website } from "@/lib/websites";

type DeleteDialogProps = {
  websites: Website[];
  onClose: () => void;
  onDeleted: () => void;
};

export function DeleteDialog({ websites, onClose, onDeleted }: DeleteDialogProps) {
  const returnFocus = useReturnFocus();
  const [busy, setBusy] = useState(false);
  const name = websites.length === 1 ? shortUrl(websites[0].url) : `${websites.length} websites`;

  const handleDelete = async () => {
    setBusy(true);
    try {
      await deleteWebsites(websites.map((w) => w.id));
      toast.success(websites.length === 1 ? "Website deleted" : `${websites.length} websites deleted`);
      onDeleted();
      onClose();
    } catch {
      toast.error("Couldn't delete. Try again.");
      setBusy(false);
    }
  };

  return (
    <AlertDialog open onOpenChange={onClose}>
      <AlertDialogContent onCloseAutoFocus={returnFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle className="break-all">Delete {name}?</AlertDialogTitle>
          <AlertDialogDescription>
            Checking stops and all recorded checks are deleted. You can&apos;t undo this.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button variant="destructive" onClick={handleDelete} disabled={busy}>
            {busy ? "Deleting..." : "Delete"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
