"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeartPulse, Home, Landmark, NotebookText, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/keuangan", label: "Keuangan", icon: Landmark },
  { href: "/kesehatan", label: "Sehat", icon: HeartPulse },
  { href: "/ibadah", label: "Ibadah", icon: Sparkles },
  { href: "/notes", label: "Note", icon: NotebookText }
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[430px] border-t bg-card/94 px-3 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur">
      <div className="grid grid-cols-5 gap-1">
        {items.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex h-14 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-medium text-muted-foreground transition-colors",
                active && "bg-primary/10 text-primary"
              )}
            >
              {active ? <span className="absolute top-1 h-0.5 w-5 rounded-full bg-primary" /> : null}
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
