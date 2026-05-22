"use client";

import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { SyncStatusBadge } from "@/components/sync-status-badge";
import type { FinanceTransaction } from "@/lib/types";
import { cn, currency } from "@/lib/utils";

export function FinanceCard({ item }: { item: FinanceTransaction }) {
  const expense = item.type === "expense";
  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <div className={cn("rounded-lg p-2", expense ? "bg-destructive/12 text-destructive" : "bg-primary/12 text-primary")}>
          {expense ? <ArrowUpRight className="h-5 w-5" /> : <ArrowDownLeft className="h-5 w-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-semibold">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.category} · {item.date}</p>
            </div>
            <p className={cn("shrink-0 font-bold", expense ? "text-destructive" : "text-primary")}>
              {expense ? "-" : "+"}{currency(item.amount)}
            </p>
          </div>
          <div className="mt-3 flex justify-end">
            <SyncStatusBadge status={item.sync_status} />
          </div>
        </div>
      </div>
    </Card>
  );
}
