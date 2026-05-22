"use client";

import { FormEvent, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { db, makeId } from "@/lib/db";
import { todayKey } from "@/lib/utils";

export function QuickAddPanel() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("dailylife:quick-add", handler);
    return () => window.removeEventListener("dailylife:quick-add", handler);
  }, []);

  async function addExpense(event: FormEvent) {
    event.preventDefault();
    const now = new Date().toISOString();
    if (title && amount) {
      await db.finances.add({
        id: makeId("trx"),
        type: "expense",
        title,
        amount: Number(amount),
        category: "Cepat",
        date: todayKey(),
        sync_status: "pending",
        updated_at: now
      });
    }
    if (content) {
      await db.notes.add({
        id: makeId("note"),
        title: title || "Quick note",
        content,
        type: "quick",
        tags: ["quick"],
        pinned: false,
        date: todayKey(),
        sync_status: "pending",
        updated_at: now
      });
    }
    setTitle("");
    setAmount("");
    setContent("");
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 px-4 pb-4">
      <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-full max-w-[390px]">
        <Card className="p-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold">Tambah Cepat</h2>
            <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Tutup">
              <X className="h-5 w-5" />
            </Button>
          </div>
          <form className="space-y-3" onSubmit={addExpense}>
            <Input placeholder="Judul" value={title} onChange={(event) => setTitle(event.target.value)} />
            <Input placeholder="Nominal pengeluaran" inputMode="numeric" value={amount} onChange={(event) => setAmount(event.target.value)} />
            <Input placeholder="Quick note" value={content} onChange={(event) => setContent(event.target.value)} />
            <Button className="w-full" type="submit">Simpan offline</Button>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}
