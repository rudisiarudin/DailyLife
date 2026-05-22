import { Activity, Droplets, Moon, Scale } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { HealthEntry } from "@/lib/types";
import { cn } from "@/lib/utils";

export function HealthCard({ entry }: { entry?: HealthEntry }) {
  const water = entry?.water_glasses ?? 0;
  const sleep = entry?.sleep_hours ?? 0;
  const exercise = entry?.exercise_minutes ?? 0;
  const items = [
    { label: "Air", value: `${water}/8`, caption: "gelas", icon: Droplets, tone: "text-sky-600 bg-sky-500/12" },
    { label: "Tidur", value: `${sleep}`, caption: "jam", icon: Moon, tone: "text-primary bg-primary/12" },
    { label: "Berat", value: `${entry?.weight_kg ?? 0}`, caption: "kg", icon: Scale, tone: "text-secondary-foreground bg-secondary/25" },
    { label: "Olahraga", value: `${exercise}`, caption: "menit", icon: Activity, tone: "text-rose-600 bg-rose-500/12" }
  ];
  const waterProgress = Math.min(100, (water / 8) * 100);

  return (
    <Card className="overflow-hidden">
      <div className="border-b bg-card p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">Skor hidrasi</p>
            <p className="mt-1 text-3xl font-bold text-sky-600">{Math.round(waterProgress)}%</p>
          </div>
          <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-sky-500/12 text-sky-600">
            <Droplets className="h-8 w-8" />
          </div>
        </div>
        <div className="mt-4 h-2 rounded-full bg-muted">
          <div className="h-2 rounded-full bg-sky-500" style={{ width: `${waterProgress}%` }} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 p-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-lg border bg-background p-3">
              <div className={cn("mb-3 inline-flex rounded-lg p-2", item.tone)}>
                <Icon className="h-4 w-4" />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{item.label}</p>
              <div className="mt-1 flex items-baseline gap-1">
                <p className="text-xl font-bold leading-none">{item.value}</p>
                <p className="text-xs text-muted-foreground">{item.caption}</p>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
