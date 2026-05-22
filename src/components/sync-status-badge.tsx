"use client";

import { CheckCircle2, Clock3, RefreshCcw, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { SyncStatus } from "@/lib/types";

export function SyncStatusBadge({ status }: { status: SyncStatus }) {
  if (status === "synced") {
    return (
      <Badge variant="default" className="gap-1">
        <CheckCircle2 className="h-3 w-3" /> Synced
      </Badge>
    );
  }
  if (status === "failed") {
    return (
      <Badge variant="destructive" className="gap-1">
        <XCircle className="h-3 w-3" /> Failed
      </Badge>
    );
  }
  return (
    <Badge variant="secondary" className="gap-1">
      <Clock3 className="h-3 w-3" /> Pending
    </Badge>
  );
}

export function SyncSummaryBadge({ pending, syncing }: { pending: number; syncing: boolean }) {
  return (
    <Badge variant={pending > 0 ? "secondary" : "default"} className="gap-1">
      <RefreshCcw className={syncing ? "h-3 w-3 animate-spin" : "h-3 w-3"} />
      {pending > 0 ? `${pending} pending` : "All synced"}
    </Badge>
  );
}
