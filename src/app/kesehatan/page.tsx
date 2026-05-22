"use client";

import { FormEvent, useEffect, useState } from "react";
import { Activity, CheckCircle2, Droplets, HeartPulse, Moon, Plus, Scale, SmilePlus, Target } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AppShell } from "@/components/app-shell";
import { HealthCard } from "@/components/health-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { db } from "@/lib/db";
import type { HealthEntry } from "@/lib/types";
import { cn } from "@/lib/utils";
import { todayKey } from "@/lib/utils";

const moodOptions: Array<{ value: HealthEntry["mood"]; label: string; icon: typeof SmilePlus; tone: string }> = [
  { value: "tenang", label: "Tenang", icon: SmilePlus, tone: "border-primary bg-primary/10 text-primary" },
  { value: "senang", label: "Senang", icon: HeartPulse, tone: "border-sky-500 bg-sky-500/10 text-sky-600" },
  { value: "lelah", label: "Lelah", icon: Moon, tone: "border-secondary bg-secondary/20 text-secondary-foreground" },
  { value: "cemas", label: "Cemas", icon: Activity, tone: "border-rose-500 bg-rose-500/10 text-rose-600" }
];

function FieldCard({
  label,
  unit,
  icon: Icon,
  value,
  onChange,
  inputMode = "numeric"
}: {
  label: string;
  unit: string;
  icon: typeof Droplets;
  value: string;
  onChange: (value: string) => void;
  inputMode?: "numeric" | "decimal";
}) {
  return (
    <label className="block rounded-lg border bg-background p-3">
      <span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
        <Icon className="h-4 w-4 text-primary" />
        {label}
      </span>
      <div className="mt-2 flex items-center gap-2">
        <Input
          className="h-10 border-0 bg-muted/60 px-3 text-lg font-bold shadow-none focus-visible:ring-1"
          inputMode={inputMode}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <span className="w-12 text-right text-xs font-medium text-muted-foreground">{unit}</span>
      </div>
    </label>
  );
}

export default function HealthPage() {
  const [items, setItems] = useState<HealthEntry[]>([]);
  const [water, setWater] = useState("6");
  const [sleep, setSleep] = useState("7");
  const [weight, setWeight] = useState("68");
  const [mood, setMood] = useState<HealthEntry["mood"]>("tenang");
  const [exercise, setExercise] = useState("20");

  async function load() {
    setItems(await db.health.orderBy("date").reverse().limit(7).toArray());
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    await db.health.put({
      id: `health_${todayKey()}`,
      date: todayKey(),
      water_glasses: Number(water),
      sleep_hours: Number(sleep),
      weight_kg: Number(weight),
      mood,
      exercise_minutes: Number(exercise),
      sync_status: "pending",
      updated_at: new Date().toISOString()
    });
    await load();
  }

  const todayEntry = items.find((item) => item.date === todayKey());
  const waterProgress = Math.min(100, (Number(water) / 8) * 100);
  const sleepScore = Math.min(100, (Number(sleep) / 8) * 100);
  const moveScore = Math.min(100, (Number(exercise) / 30) * 100);
  const wellnessScore = Math.round((waterProgress + sleepScore + moveScore) / 3);
  const focus =
    Number(water) < 8
      ? { title: "Minum air dulu", description: `${8 - Number(water)} gelas lagi untuk target harian.`, icon: Droplets }
      : Number(exercise) < 30
        ? { title: "Gerak ringan", description: `${30 - Number(exercise)} menit lagi menuju target.`, icon: Activity }
        : Number(sleep) < 7
          ? { title: "Pulihkan tidur", description: "Tidur masih di bawah ritme ideal.", icon: Moon }
          : { title: "Ritme bagus", description: "Pertahankan pola hari ini.", icon: CheckCircle2 };
  const FocusIcon = focus.icon;

  async function saveQuick(update: Partial<HealthEntry>) {
    await db.health.put({
      id: `health_${todayKey()}`,
      date: todayKey(),
      water_glasses: Number(update.water_glasses ?? water),
      sleep_hours: Number(update.sleep_hours ?? sleep),
      weight_kg: Number(update.weight_kg ?? weight),
      mood: update.mood ?? mood,
      exercise_minutes: Number(update.exercise_minutes ?? exercise),
      sync_status: "pending",
      updated_at: new Date().toISOString()
    });
    setWater(String(update.water_glasses ?? water));
    setSleep(String(update.sleep_hours ?? sleep));
    setWeight(String(update.weight_kg ?? weight));
    setExercise(String(update.exercise_minutes ?? exercise));
    if (update.mood) setMood(update.mood);
    await load();
  }

  return (
    <AppShell title="Kesehatan" subtitle="Air, tidur, berat, mood, dan olahraga">
      <Card className="overflow-hidden border-0 bg-primary text-primary-foreground">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-white/75">Skor wellness hari ini</p>
              <h2 className="mt-2 text-4xl font-bold leading-tight">{wellnessScore}</h2>
              <p className="mt-2 text-sm text-white/75">
                {water} gelas air, {sleep} jam tidur, {exercise} menit gerak.
              </p>
            </div>
            <div className="rounded-lg bg-white/12 p-3">
              <HeartPulse className="h-7 w-7" />
            </div>
          </div>
          <div className="mt-5 grid grid-cols-[1fr_auto] items-center gap-3">
            <div className="h-2.5 rounded-full bg-white/18">
              <div className="h-2.5 rounded-full bg-secondary" style={{ width: `${wellnessScore}%` }} />
            </div>
            <span className="text-sm font-bold">{wellnessScore}%</span>
          </div>
        </CardContent>
      </Card>

      <Card className="p-4">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-primary/12 p-2 text-primary">
            <FocusIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-bold">{focus.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{focus.description}</p>
              </div>
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">{mood}</span>
            </div>
          </div>
        </div>
      </Card>

      <section className="grid grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => saveQuick({ water_glasses: Number(water) + 1 })}
          className="rounded-lg border bg-card p-4 text-left shadow-soft"
        >
          <Plus className="mb-4 h-5 w-5 text-sky-600" />
          <p className="font-bold">1 gelas</p>
          <p className="mt-1 text-xs text-muted-foreground">air</p>
        </button>
        <button
          type="button"
          onClick={() => saveQuick({ exercise_minutes: Number(exercise) + 10 })}
          className="rounded-lg border bg-card p-4 text-left shadow-soft"
        >
          <Activity className="mb-4 h-5 w-5 text-rose-600" />
          <p className="font-bold">10 menit</p>
          <p className="mt-1 text-xs text-muted-foreground">gerak</p>
        </button>
        <button
          type="button"
          onClick={() => saveQuick({ mood: "tenang" })}
          className="rounded-lg border bg-card p-4 text-left shadow-soft"
        >
          <SmilePlus className="mb-4 h-5 w-5 text-primary" />
          <p className="font-bold">Mood</p>
          <p className="mt-1 text-xs text-muted-foreground">tenang</p>
        </button>
      </section>

      <HealthCard entry={todayEntry} />

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle>Catatan Detail</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">Ubah angka saat ada update yang lebih spesifik.</p>
            </div>
            <div className="rounded-lg bg-primary/12 p-2 text-primary">
              <Target className="h-5 w-5" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={submit}>
            <div className="grid grid-cols-2 gap-3">
              <FieldCard label="Air minum" unit="gelas" icon={Droplets} value={water} onChange={setWater} />
              <FieldCard label="Tidur" unit="jam" icon={Moon} value={sleep} onChange={setSleep} inputMode="decimal" />
              <FieldCard label="Berat" unit="kg" icon={Scale} value={weight} onChange={setWeight} inputMode="decimal" />
              <FieldCard label="Olahraga" unit="menit" icon={Activity} value={exercise} onChange={setExercise} />
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold">Mood</p>
              <div className="grid grid-cols-4 gap-2">
                {moodOptions.map((option) => {
                  const Icon = option.icon;
                  const active = mood === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setMood(option.value)}
                      className={cn(
                        "flex h-20 flex-col items-center justify-center gap-2 rounded-lg border bg-background text-xs font-semibold text-muted-foreground transition-colors",
                        active && option.tone
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <Button type="submit" className="h-12 w-full rounded-lg">Simpan Tracking</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle>Grafik Mingguan</CardTitle>
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">7 hari</span>
          </div>
        </CardHeader>
        <CardContent className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={[...items].reverse()} margin={{ left: -22, right: 4, top: 6, bottom: 0 }}>
              <defs>
                <linearGradient id="waterFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2f88c5" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#2f88c5" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="sleepFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1d6f5a" stopOpacity={0.24} />
                  <stop offset="95%" stopColor="#1d6f5a" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="4 4" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Area type="monotone" dataKey="water_glasses" stroke="#2f88c5" strokeWidth={3} fill="url(#waterFill)" />
              <Area type="monotone" dataKey="sleep_hours" stroke="#1d6f5a" strokeWidth={3} fill="url(#sleepFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </AppShell>
  );
}
