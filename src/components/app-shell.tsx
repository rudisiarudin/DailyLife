"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { BottomNav } from "@/components/bottom-nav";
import { FloatingActionButton } from "@/components/floating-action-button";
import { Header } from "@/components/header";
import { OfflineBanner } from "@/components/offline-banner";
import { QuickAddPanel } from "@/components/quick-add-panel";
import { ThemeProvider } from "@/components/theme-provider";
import { seedDailyLife } from "@/lib/db";
import { countByStatus, syncPendingData } from "@/lib/sync";
import { useOnlineStatus } from "@/lib/use-online-status";

function AppShellInner({
  title,
  subtitle,
  children
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const online = useOnlineStatus();
  const pathname = usePathname();
  const [pending, setPending] = useState(0);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    seedDailyLife().then(() => countByStatus("pending").then(setPending));
  }, []);

  useEffect(() => {
    if (!online) return;
    setSyncing(true);
    syncPendingData()
      .then((result) => setPending(result.pending))
      .finally(() => setSyncing(false));
  }, [online]);

  useEffect(() => {
    const interval = window.setInterval(() => countByStatus("pending").then(setPending), 3500);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="mobile-shell min-h-screen overflow-x-hidden">
      <Header title={title} subtitle={subtitle} />
      <OfflineBanner />
      <motion.main
        className="space-y-4 px-4 pb-28 pt-2"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
      >
        {children}
      </motion.main>
      {pathname === "/" ? <FloatingActionButton onClick={() => window.dispatchEvent(new Event("dailylife:quick-add"))} /> : null}
      <QuickAddPanel />
      <BottomNav />
      <div className="sr-only" aria-live="polite">
        {syncing ? "Sync berjalan" : `${pending} data pending sync`}
      </div>
    </div>
  );
}

export function AppShell(props: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AppShellInner {...props} />
    </ThemeProvider>
  );
}
