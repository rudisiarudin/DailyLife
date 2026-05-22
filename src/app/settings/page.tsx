"use client";

import { useEffect, useState } from "react";
import { Download, RefreshCcw, Trash2 } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { SyncSummaryBadge } from "@/components/sync-status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";
import { countByStatus, syncPendingData } from "@/lib/sync";

export default function SettingsPage() {
  const [pending, setPending] = useState(0);
  const [syncing, setSyncing] = useState(false);

  async function refresh() {
    setPending(await countByStatus("pending"));
  }

  useEffect(() => {
    refresh();
  }, []);

  async function retry() {
    setSyncing(true);
    const result = await syncPendingData();
    setPending(result.pending);
    setSyncing(false);
  }

  async function clearLocal() {
    await Promise.all([db.finances.clear(), db.accounts.clear(), db.health.clear(), db.worship.clear(), db.notes.clear(), db.budgets.clear()]);
    await refresh();
  }

  return (
    <AppShell title="Settings" subtitle="Preferensi PWA, sinkronisasi, dan data lokal">
      <Card>
        <CardHeader>
          <CardTitle>Sinkronisasi</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between rounded-xl bg-muted p-3">
            <span className="text-sm font-medium">Status data</span>
            <SyncSummaryBadge pending={pending} syncing={syncing} />
          </div>
          <Button className="w-full" onClick={retry}>
            <RefreshCcw className="h-4 w-4" />
            Retry manual
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>PWA & Data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" className="w-full justify-start">
            <Download className="h-4 w-4" />
            Install dari browser
          </Button>
          <Button variant="destructive" className="w-full justify-start" onClick={clearLocal}>
            <Trash2 className="h-4 w-4" />
            Hapus data lokal
          </Button>
          <p className="text-xs text-muted-foreground">
            DailyLife menyimpan input ke IndexedDB terlebih dahulu. Backend contoh tersedia di `/api/sync/[collection]`.
          </p>
        </CardContent>
      </Card>
    </AppShell>
  );
}
