"use client";

import { WifiOff } from "lucide-react";
import { useOnlineStatus } from "@/lib/use-online-status";

export function OfflineBanner() {
  const online = useOnlineStatus();
  if (online) return null;

  return (
    <div className="mx-4 mt-3 flex items-center gap-2 rounded-xl border border-secondary/40 bg-secondary/20 px-3 py-2 text-sm font-medium text-secondary-foreground">
      <WifiOff className="h-4 w-4" />
      Offline Mode - perubahan disimpan lokal dan akan disinkronkan nanti.
    </div>
  );
}
