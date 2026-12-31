"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { AccountMenu } from "@/components/AccountMenu";
import { useAuth } from "@/components/AuthProvider";
import { DeleteDialog } from "@/components/DeleteDialog";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { WebsiteDialog } from "@/components/WebsiteDialog";
import { WebsiteRow } from "@/components/WebsiteRow";
import { getToken } from "@/lib/auth";
import { getWebsites, isAuthError, type Website } from "@/lib/websites";

const REFRESH_MS = 60 * 1000;

export function Dashboard() {
  const router = useRouter();
  const { signOut } = useAuth();
  const [websites, setWebsites] = useState<Website[] | null>(null); // null while loading
  const [loadFailed, setLoadFailed] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [openId, setOpenId] = useState<string | null>(null); // the website whose big graph is showing
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Website | null>(null);
  const [deleting, setDeleting] = useState<Website[]>([]);

  const loadWebsites = useCallback(async () => {
    try {
      const data = await getWebsites();
      setWebsites(data);
      setLoadFailed(false);
    } catch (e) {
      if (isAuthError(e)) {
        signOut();
        router.replace("/signin");
        return;
      }
      setLoadFailed(true);
    }
  }, [router, signOut]);

  // load once, then refresh every minute to pick up new checks
  useEffect(() => {
    if (!getToken()) {
      router.replace("/signin");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is only set after the request finishes
    loadWebsites();
    const timer = setInterval(loadWebsites, REFRESH_MS);
    return () => clearInterval(timer);
  }, [loadWebsites, router]);

  const toggleSelected = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((selectedId) => selectedId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const list = websites ?? [];
  const selected = list.filter((w) => selectedIds.includes(w.id));
  const allSelected = list.length > 0 && selected.length === list.length;
  const downNow = list.filter((w) => w.ticks[0]?.status === "Down").length;

  return (
    <div className="min-h-dvh">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Logo />
          <AccountMenu />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-wide text-3xl font-semibold">Websites</h1>
            {list.length > 0 && (
              <p className="mt-2 text-muted-foreground">
                {downNow === 0 ? "None are down right now" : `${downNow} of ${list.length} down right now`}
              </p>
            )}
          </div>
          {list.length > 0 && (
            <Button onClick={() => setAdding(true)}>
              <Plus /> Add website
            </Button>
          )}
        </div>

        {loadFailed && (
          <div role="alert" className="mt-8 flex flex-wrap items-center gap-4 rounded-md border border-down px-4 py-3">
            <p>Can&apos;t load the latest checks. Make sure you&apos;re online, then try again.</p>
            <Button variant="outline" size="sm" onClick={loadWebsites}>
              Try again
            </Button>
          </div>
        )}

        {!websites && !loadFailed && <p className="mt-8 text-muted-foreground">Loading websites...</p>}

        {websites?.length === 0 && (
          <div className="mt-8 rounded-lg bg-card px-6 py-14 sm:px-10">
            <h2 className="text-xl font-semibold">Add your first website</h2>
            <p className="mt-2 max-w-md text-muted-foreground">
              Its checks will show up here, starting within about three minutes.
            </p>
            <Button className="mt-6" onClick={() => setAdding(true)}>
              <Plus /> Add website
            </Button>
          </div>
        )}

        {list.length > 0 && (
          <div className="mt-8 rounded-lg bg-card">
            <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b px-4 py-2 sm:px-5">
              <label className="flex items-center gap-4 text-sm">
                <Checkbox
                  checked={allSelected ? true : selected.length > 0 ? "indeterminate" : false}
                  onCheckedChange={() => setSelectedIds(allSelected ? [] : list.map((w) => w.id))}
                  className="size-5"
                />
                {selected.length > 0 ? `${selected.length} selected` : "Select all"}
              </label>
              {selected.length > 0 && (
                <Button variant="destructive" size="sm" onClick={() => setDeleting(selected)}>
                  Delete selected
                </Button>
              )}
            </div>
            <ul className="divide-y">
              {list.map((website) => (
                <WebsiteRow
                  key={website.id}
                  website={website}
                  selected={selectedIds.includes(website.id)}
                  open={openId === website.id}
                  onToggleOpen={() => setOpenId(openId === website.id ? null : website.id)}
                  onSelect={() => toggleSelected(website.id)}
                  onEdit={() => setEditing(website)}
                  onDelete={() => setDeleting([website])}
                />
              ))}
            </ul>
          </div>
        )}
      </main>

      {(adding || editing) && (
        <WebsiteDialog
          website={editing}
          onClose={() => {
            setAdding(false);
            setEditing(null);
          }}
          onSaved={loadWebsites}
        />
      )}
      {deleting.length > 0 && (
        <DeleteDialog websites={deleting} onClose={() => setDeleting([])} onDeleted={loadWebsites} />
      )}
    </div>
  );
}
