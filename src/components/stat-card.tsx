import { type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  title,
  value,
  caption,
  icon: Icon,
  tone = "primary"
}: {
  title: string;
  value: string;
  caption?: string;
  icon: LucideIcon;
  tone?: "primary" | "accent" | "secondary" | "muted";
}) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-2 truncate text-xl font-bold leading-tight" title={value}>{value}</p>
          {caption ? <p className="mt-1 text-xs text-muted-foreground">{caption}</p> : null}
        </div>
        <div
          className={cn(
            "rounded-lg p-2",
            tone === "primary" && "bg-primary/12 text-primary",
            tone === "accent" && "bg-accent/12 text-accent",
            tone === "secondary" && "bg-secondary/25 text-secondary-foreground",
            tone === "muted" && "bg-muted text-muted-foreground"
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}
