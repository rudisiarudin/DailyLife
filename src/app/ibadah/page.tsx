"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { IbadahChecklist } from "@/components/ibadah-checklist";
import { SyncStatusBadge } from "@/components/sync-status-badge";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { db } from "@/lib/db";
import type { WorshipEntry } from "@/lib/types";
import { todayKey } from "@/lib/utils";
import { BookOpen, Clock3, Flame, HeartHandshake, MoonStar, ScrollText, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const emptyPrayers = { subuh: false, dzuhur: false, ashar: false, maghrib: false, isya: false };

type PrayerTimesResponse = {
  method: string;
  times: {
    imsak: string;
    subuh: string;
    sunrise: string;
    dzuhur: string;
    ashar: string;
    maghrib: string;
    isya: string;
  };
};

export default function WorshipPage() {
  const [entry, setEntry] = useState<WorshipEntry>();
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimesResponse>();

  async function load() {
    setEntry((await db.worship.where("date").equals(todayKey()).toArray())[0]);
  }

  useEffect(() => {
    load();
    fetch(`/api/prayer-times?date=${todayKey()}&lat=-6.2&lng=106.816666&timezoneOffset=7&method=kemenag`)
      .then((response) => response.json())
      .then(setPrayerTimes)
      .catch(() => setPrayerTimes(undefined));
  }, []);

  async function save(update: Partial<WorshipEntry>) {
    const current = entry ?? {
      id: `worship_${todayKey()}`,
      date: todayKey(),
      prayers: emptyPrayers,
      quran_pages: 0,
      dzikir_morning: false,
      dzikir_evening: false,
      private_kindness: false,
      sunnah_fast: false,
      reminder_enabled: false,
      sync_status: "pending" as const,
      updated_at: new Date().toISOString()
    };
    await db.worship.put({ ...current, ...update, sync_status: "pending", updated_at: new Date().toISOString() });
    await load();
  }

  const done = Object.values(entry?.prayers ?? emptyPrayers).filter(Boolean).length;
  const prayerProgress = Math.round((done / 5) * 100);
  const prayerRows = [
    ["Imsak", prayerTimes?.times.imsak, "bg-secondary/20 text-secondary-foreground"],
    ["Subuh", prayerTimes?.times.subuh, "bg-sky-500/12 text-sky-600"],
    ["Terbit", prayerTimes?.times.sunrise, "bg-amber-500/12 text-amber-700"],
    ["Dzuhur", prayerTimes?.times.dzuhur, "bg-primary/12 text-primary"],
    ["Ashar", prayerTimes?.times.ashar, "bg-blue-500/12 text-blue-600"],
    ["Maghrib", prayerTimes?.times.maghrib, "bg-rose-500/12 text-rose-600"],
    ["Isya", prayerTimes?.times.isya, "bg-muted text-muted-foreground"]
  ] as const;
  const nextPrayer = prayerRows.find(([, time]) => {
    if (!time) return false;
    const [hour, minute] = time.split(":").map(Number);
    const now = new Date();
    return hour * 60 + minute >= now.getHours() * 60 + now.getMinutes();
  }) ?? prayerRows[1];

  return (
    <AppShell title="Ibadah" subtitle="Checklist, target, sedekah, puasa, dan reminder">
      <Card className="overflow-hidden border-0 bg-primary text-primary-foreground">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-white/75">Progress sholat hari ini</p>
              <h2 className="mt-2 text-3xl font-bold leading-tight">{done}/5 waktu</h2>
              <p className="mt-2 text-sm text-white/75">
                {done === 5 ? "Lengkap hari ini." : `${5 - done} waktu tersisa untuk diselesaikan.`}
              </p>
            </div>
            <div className="rounded-lg bg-white/12 p-3">
              <MoonStar className="h-7 w-7" />
            </div>
          </div>
          <div className="mt-5 grid grid-cols-[1fr_auto] items-center gap-3">
            <div className="h-2.5 rounded-full bg-white/18">
              <div className="h-2.5 rounded-full bg-secondary" style={{ width: `${prayerProgress}%` }} />
            </div>
            <span className="text-sm font-bold">{prayerProgress}%</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <StatCard title="Sholat" value={`${done}/5`} caption="Hari ini" icon={MoonStar} />
        <StatCard title="Streak" value={done === 5 ? "1 hari" : "0 hari"} caption="Selesai penuh" icon={Flame} tone="secondary" />
        <StatCard title="Qur'an" value={`${entry?.quran_pages ?? 0} hlm`} caption="Target baca" icon={ScrollText} tone="accent" />
        <StatCard title="Privat" value={entry?.private_kindness ? "✓" : "-"} caption="Tanpa nominal" icon={HeartHandshake} tone="muted" />
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Sholat 5 Waktu</h2>
          {entry ? <SyncStatusBadge status={entry.sync_status} /> : null}
        </div>
        <IbadahChecklist
          entry={entry}
          onToggle={(name) => save({ prayers: { ...(entry?.prayers ?? emptyPrayers), [name]: !(entry?.prayers ?? emptyPrayers)[name] } })}
        />
      </section>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle>Waktu Sholat</CardTitle>
            <div className="flex items-center gap-1 rounded-full bg-primary/12 px-3 py-1 text-xs font-semibold text-primary">
              <Clock3 className="h-4 w-4" />
              Kemenag
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 rounded-lg bg-primary p-4 text-primary-foreground">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-primary-foreground/75">Waktu berikutnya</p>
                <p className="mt-1 text-2xl font-bold">{nextPrayer[0]}</p>
              </div>
              <p className="rounded-lg bg-white/15 px-4 py-2 text-2xl font-bold">{nextPrayer[1] ?? "--:--"}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {prayerRows.map(([label, time, tone]) => (
              <div key={label} className="rounded-lg border bg-background p-3">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className={cn("mt-2 inline-flex rounded-full px-3 py-1 text-lg font-bold", tone)}>{time ?? "--:--"}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle>Target & Amalan</CardTitle>
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="block rounded-lg border bg-background p-3">
              <span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <BookOpen className="h-4 w-4 text-primary" />
                Qur'an
              </span>
              <Input
                className="mt-2 border-0 bg-muted/60 text-lg font-bold shadow-none focus-visible:ring-1"
                inputMode="numeric"
                value={entry?.quran_pages ?? 0}
                onChange={(event) => save({ quran_pages: Number(event.target.value) })}
              />
            </label>
            <button
              type="button"
              onClick={() => save({ private_kindness: !entry?.private_kindness })}
              className={cn(
                "block rounded-lg border bg-background p-3 text-left transition-colors",
                entry?.private_kindness && "border-primary bg-primary/12"
              )}
            >
              <span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <HeartHandshake className="h-4 w-4 text-primary" />
                Kebaikan privat
              </span>
              <span className="mt-3 block text-lg font-bold">{entry?.private_kindness ? "Sudah" : "Belum"}</span>
              <span className="mt-1 block text-xs text-muted-foreground">Tidak menyimpan jumlah atau detail.</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              ["Dzikir Pagi", entry?.dzikir_morning, () => save({ dzikir_morning: !entry?.dzikir_morning })],
              ["Dzikir Petang", entry?.dzikir_evening, () => save({ dzikir_evening: !entry?.dzikir_evening })],
              ["Puasa Sunnah", entry?.sunnah_fast, () => save({ sunnah_fast: !entry?.sunnah_fast })],
              ["Reminder", entry?.reminder_enabled, () => save({ reminder_enabled: !entry?.reminder_enabled })]
            ].map(([label, active, onClick]) => (
              <Button
                key={String(label)}
                className="h-12 rounded-lg"
                variant={active ? "default" : "outline"}
                onClick={onClick as () => void}
              >
                {String(label)}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
}
