"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDownLeft, ArrowRight, ArrowUpRight, BarChart3, HeartPulse, Landmark, NotebookText, Sparkles, Wifi, WifiOff } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { HealthCard } from "@/components/health-card";
import { IbadahChecklist } from "@/components/ibadah-checklist";
import { SyncSummaryBadge } from "@/components/sync-status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { db } from "@/lib/db";
import { countByStatus, syncPendingData } from "@/lib/sync";
import type { FinanceTransaction, HealthEntry, NoteItem, WorshipEntry } from "@/lib/types";
import { useOnlineStatus } from "@/lib/use-online-status";
import { currency, monthKey, todayKey } from "@/lib/utils";

export default function HomePage() {
  const online = useOnlineStatus();
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [pending, setPending] = useState(0);
  const [finances, setFinances] = useState<FinanceTransaction[]>([]);
  const [health, setHealth] = useState<HealthEntry>();
  const [worship, setWorship] = useState<WorshipEntry>();
  const [notes, setNotes] = useState<NoteItem[]>([]);

  async function load() {
    const today = todayKey();
    const [trx, healthEntries, worshipEntries, noteItems, pendingCount] = await Promise.all([
      db.finances.toArray(),
      db.health.where("date").equals(today).toArray(),
      db.worship.where("date").equals(today).toArray(),
      db.notes.where("date").equals(today).toArray(),
      countByStatus("pending")
    ]);
    setFinances(trx);
    setHealth(healthEntries[0]);
    setWorship(worshipEntries[0]);
    setNotes(noteItems);
    setPending(pendingCount);
    setLoading(false);
  }

  useEffect(() => {
    load();
    const id = window.setInterval(load, 2500);
    return () => window.clearInterval(id);
  }, []);

  const summary = useMemo(() => {
    const today = todayKey();
    const month = monthKey();
    const todayExpense = finances.filter((item) => item.date === today && item.type === "expense").reduce((sum, item) => sum + item.amount, 0);
    const todayIncome = finances.filter((item) => item.date === today && item.type === "income").reduce((sum, item) => sum + item.amount, 0);
    const monthExpense = finances.filter((item) => item.date.startsWith(month) && item.type === "expense").reduce((sum, item) => sum + item.amount, 0);
    return { todayExpense, todayIncome, monthExpense };
  }, [finances]);

  async function retrySync() {
    setSyncing(true);
    const result = await syncPendingData();
    setPending(result.pending);
    setSyncing(false);
    await load();
  }

  return (
    <AppShell title="Halo, siap menata hari?" subtitle="Ringkasan personal hari ini">
      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-36" />
          <Skeleton className="h-24" />
        </div>
      ) : (
        <>
          <Card className="overflow-hidden border-0 bg-primary text-primary-foreground">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-white/75">Saldo aktivitas hari ini</p>
                  <CardTitle className="mt-2 text-[2.15rem] leading-none tracking-normal">{currency(summary.todayIncome - summary.todayExpense)}</CardTitle>
                  <p className="mt-3 max-w-[230px] text-sm text-white/78">
                    {online ? "Online dan siap sync otomatis." : "Offline, data aman di perangkat."}
                  </p>
                </div>
                <div className="rounded-lg bg-white/12 p-3 shadow-sm">
                  {online ? <Wifi className="h-7 w-7" /> : <WifiOff className="h-7 w-7" />}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-white/12 p-3">
                  <div className="flex items-center gap-2 text-xs text-white/72">
                    <ArrowDownLeft className="h-4 w-4" />
                    Masuk
                  </div>
                  <p className="mt-2 truncate text-lg font-bold">{currency(summary.todayIncome)}</p>
                </div>
                <div className="rounded-lg bg-white/12 p-3">
                  <div className="flex items-center gap-2 text-xs text-white/72">
                    <ArrowUpRight className="h-4 w-4" />
                    Keluar
                  </div>
                  <p className="mt-2 truncate text-lg font-bold">{currency(summary.todayExpense)}</p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3">
                <SyncSummaryBadge pending={pending} syncing={syncing} />
                <Button variant="secondary" size="sm" onClick={retrySync}>Retry Sync</Button>
              </div>
            </CardContent>
          </Card>

          <section className="grid grid-cols-[1.2fr_0.8fr] gap-3">
            <Card className="p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground">Bulan ini</p>
                  <p className="mt-2 truncate text-2xl font-bold">{currency(summary.monthExpense)}</p>
                </div>
                <div className="rounded-lg bg-accent/12 p-2 text-accent">
                  <BarChart3 className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 h-2 rounded-full bg-muted">
                <div className="h-2 w-2/3 rounded-full bg-accent" />
              </div>
            </Card>
            <Card className="flex flex-col justify-between p-4">
              <div className="rounded-lg bg-secondary/25 p-2 text-secondary-foreground">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{Object.values(worship?.prayers ?? {}).filter(Boolean).length}/5</p>
                <p className="text-xs text-muted-foreground">Ibadah</p>
              </div>
            </Card>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Aksi Cepat</h2>
              <span className="text-xs font-semibold text-muted-foreground">Hari ini</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Keuangan", href: "/keuangan", icon: Landmark, caption: "Catat transaksi" },
                { label: "Kesehatan", href: "/kesehatan", icon: HeartPulse, caption: "Update wellness" },
                { label: "Ibadah", href: "/ibadah", icon: Sparkles, caption: "Checklist sholat" },
                { label: "Note Baru", href: "/notes", icon: NotebookText, caption: "Tulis cepat" }
              ].map((action) => {
                const Icon = action.icon;
                return (
                <Link key={action.label} href={action.href} className="group rounded-lg border bg-card p-4 shadow-soft transition-colors hover:bg-muted/50">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="rounded-lg bg-primary/12 p-2.5 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="h-5 w-5" />
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <p className="font-semibold">{action.label}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{action.caption}</p>
                </Link>
                );
              })}
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Kesehatan</h2>
              <HeartPulse className="h-5 w-5 text-primary" />
            </div>
            <HealthCard entry={health} />
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Progress Ibadah</h2>
              <span className="rounded-full bg-secondary/20 px-3 py-1 text-xs font-semibold text-secondary-foreground">{notes.length} note</span>
            </div>
            <IbadahChecklist entry={worship} />
          </section>
        </>
      )}
    </AppShell>
  );
}
