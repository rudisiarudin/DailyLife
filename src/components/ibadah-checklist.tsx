"use client";

import { Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { WorshipEntry } from "@/lib/types";

const prayers = ["subuh", "dzuhur", "ashar", "maghrib", "isya"] as const;

export function IbadahChecklist({ entry, onToggle }: { entry?: WorshipEntry; onToggle?: (name: (typeof prayers)[number]) => void }) {
  return (
    <Card className="p-4">
      <div className="grid grid-cols-5 gap-2">
        {prayers.map((name) => {
          const done = entry?.prayers[name];
          return (
            <button
              key={name}
              onClick={() => onToggle?.(name)}
              className={cn(
                "flex aspect-square flex-col items-center justify-center rounded-xl border text-[11px] font-semibold capitalize transition-colors",
                done ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground"
              )}
            >
              <Check className={cn("mb-1 h-4 w-4", !done && "opacity-20")} />
              {name}
            </button>
          );
        })}
      </div>
    </Card>
  );
}
