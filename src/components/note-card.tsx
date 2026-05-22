"use client";

import { Pin } from "lucide-react";
import { Card } from "@/components/ui/card";
import { SyncStatusBadge } from "@/components/sync-status-badge";
import type { NoteItem } from "@/lib/types";

export function NoteCard({ note }: { note: NoteItem }) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-semibold">{note.title}</h3>
            {note.pinned ? <Pin className="h-4 w-4 shrink-0 fill-secondary text-secondary" /> : null}
          </div>
          <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{note.content}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {note.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground">
                #{tag}
              </span>
            ))}
          </div>
        </div>
        <SyncStatusBadge status={note.sync_status} />
      </div>
    </Card>
  );
}
