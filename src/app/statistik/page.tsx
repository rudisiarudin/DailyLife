"use client";

import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";
import type { FinanceTransaction, HealthEntry } from "@/lib/types";
import { currency } from "@/lib/utils";

export default function StatisticsPage() {
  const [finances, setFinances] = useState<FinanceTransaction[]>([]);
  const [health, setHealth] = useState<HealthEntry[]>([]);

  useEffect(() => {
    Promise.all([db.finances.toArray(), db.health.orderBy("date").reverse().limit(7).toArray()]).then(([trx, healthItems]) => {
      setFinances(trx);
      setHealth(healthItems);
    });
  }, []);

  const financeData = useMemo(() => {
    const map = new Map<string, { date: string; income: number; expense: number }>();
    finances.forEach((item) => {
      const current = map.get(item.date) ?? { date: item.date, income: 0, expense: 0 };
      current[item.type] += item.amount;
      map.set(item.date, current);
    });
    return Array.from(map.values()).slice(-7);
  }, [finances]);

  return (
    <AppShell title="Statistik" subtitle="Tren keuangan dan kesehatan mingguan">
      <Card>
        <CardHeader>
          <CardTitle>Keuangan 7 Hari</CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={financeData}>
              <CartesianGrid vertical={false} strokeDasharray="4 4" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={(value) => currency(Number(value))} />
              <Bar dataKey="income" fill="#1d6f5a" radius={[6, 6, 0, 0]} />
              <Bar dataKey="expense" fill="#d84c4c" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Kesehatan Mingguan</CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={[...health].reverse()}>
              <CartesianGrid vertical={false} strokeDasharray="4 4" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Line dataKey="water_glasses" stroke="#2f88c5" strokeWidth={3} />
              <Line dataKey="exercise_minutes" stroke="#f0b429" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </AppShell>
  );
}
