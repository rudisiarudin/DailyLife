"use client";

import Link from "next/link";
import { Bell, CalendarDays, Moon, Settings, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useThemeMode } from "@/components/theme-provider";

export function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  const { dark, toggle } = useThemeMode();
  const dateLabel = new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric", month: "short" }).format(new Date());

  return (
    <header className="sticky top-0 z-30 bg-background/86 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+12px)] backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-md border bg-card/80 px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
            <CalendarDays className="h-3.5 w-3.5" />
            {dateLabel}
          </div>
          <h1 className="truncate text-2xl font-bold">{title}</h1>
          {subtitle ? <p className="mt-1 text-sm leading-snug text-muted-foreground">{subtitle}</p> : null}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button variant="outline" size="icon" className="rounded-lg bg-card/80 shadow-none" aria-label="Toggle dark mode" onClick={toggle}>
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          <Button variant="outline" size="icon" className="rounded-lg bg-card/80 shadow-none" aria-label="Reminder">
            <Bell className="h-5 w-5" />
          </Button>
          <Button variant="outline" size="icon" className="rounded-lg bg-card/80 shadow-none" aria-label="Settings" asChild>
            <Link href="/settings">
              <Settings className="h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
