import { ChevronDown, Pencil, Trash2 } from "lucide-react";
import { CheckBars } from "@/components/CheckBars";
import { ChecksGraph } from "@/components/ChecksGraph";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { shortUrl, type Website } from "@/lib/websites";

type WebsiteRowProps = {
  website: Website;
  selected: boolean;
  open: boolean; // is the big graph showing
  onToggleOpen: () => void;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export function WebsiteRow({ website, selected, open, onToggleOpen, onSelect, onEdit, onDelete }: WebsiteRowProps) {
  const name = shortUrl(website.url);
  const lastCheck = website.ticks[0];

  let statusText = "Waiting for the first check";
  if (lastCheck) {
    const time = new Date(lastCheck.createdAt).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
    statusText = `${lastCheck.status}, checked ${time}`;
  }

  let dotColor = "bg-input";
  if (lastCheck?.status === "Up") dotColor = "bg-up";
  if (lastCheck?.status === "Down") dotColor = "bg-down";

  return (
    <li className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-4 px-4 py-5 sm:px-5 lg:grid-cols-[auto_minmax(0,1.2fr)_minmax(0,1fr)_auto_auto]">
      <Checkbox checked={selected} onCheckedChange={onSelect} aria-label={`Select ${name}`} className="size-5" />

      <div className="min-w-0">
        <a
          href={website.url}
          target="_blank"
          rel="noreferrer"
          title={website.url}
          className="block truncate font-semibold underline-offset-4 hover:underline"
        >
          {name}
        </a>
        <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
          <span className={`size-2 shrink-0 rounded-full ${dotColor}`} />
          {statusText}
        </p>
      </div>

      <div className="flex lg:order-last">
        <Button variant="ghost" size="icon" onClick={onEdit} aria-label={`Edit ${name}`}>
          <Pencil />
        </Button>
        <Button variant="ghost" size="icon" onClick={onDelete} aria-label={`Delete ${name}`}>
          <Trash2 />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleOpen}
          aria-expanded={open}
          aria-label={`${open ? "Hide" : "Show"} graph for ${name}`}
        >
          <ChevronDown className={open ? "rotate-180" : ""} />
        </Button>
      </div>

      <CheckBars checks={website.ticks} className="col-span-3 lg:col-span-1" />

      <dl className="col-span-3 flex gap-8 tabular-nums lg:col-span-1 lg:gap-4">
        <div className="lg:w-24">
          <dt className="text-sm text-muted-foreground">Checks up</dt>
          <dd className={`text-xl font-semibold ${website.up_count > 0 ? "text-up" : ""}`}>{website.up_count.toLocaleString()}</dd>
        </div>
        <div className="lg:w-24">
          <dt className="text-sm text-muted-foreground">Checks down</dt>
          <dd className={`text-xl font-semibold ${website.down_count > 0 ? "text-down" : ""}`}>
            {website.down_count.toLocaleString()}
          </dd>
        </div>
      </dl>

      {open && (
        <div className="col-span-full lg:order-last">
          <ChecksGraph websiteId={website.id} latestCheckId={lastCheck?.id} />
        </div>
      )}
    </li>
  );
}
