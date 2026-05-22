"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { FinanceCard } from "@/components/finance-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { db, ensureDefaultAccounts, makeId } from "@/lib/db";
import type { FinanceAccount, FinanceTransaction } from "@/lib/types";
import { currency, monthKey, todayKey } from "@/lib/utils";
import { ArrowDownLeft, ArrowUpRight, PiggyBank, Plus, ReceiptText, WalletCards } from "lucide-react";
import { cn } from "@/lib/utils";

const colors = ["#1d6f5a", "#2f88c5", "#f0b429", "#d84c4c", "#7c8a5a"];

export default function FinancePage() {
  const [items, setItems] = useState<FinanceTransaction[]>([]);
  const [accounts, setAccounts] = useState<FinanceAccount[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState("account_cash");
  const [loadError, setLoadError] = useState("");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Makanan");
  const [type, setType] = useState<"income" | "expense">("expense");
  const [budget, setBudget] = useState(0);
  const amountRef = useRef<HTMLInputElement>(null);

  async function load() {
    try {
      await ensureDefaultAccounts();
      const [trx, budgets, accountItems] = await Promise.all([
        db.finances.orderBy("updated_at").reverse().toArray(),
        db.budgets.where("month").equals(monthKey()).toArray(),
        db.accounts.toArray()
      ]);
      setItems(trx);
      setBudget(budgets[0]?.amount ?? 0);
      setAccounts(accountItems);
      setSelectedAccountId((current) => accountItems.some((account) => account.id === current) ? current : accountItems[0]?.id ?? "account_cash");
      setLoadError("");
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Data lokal gagal dibuka.");
    }
  }

  useEffect(() => {
    load();
    const id = window.setInterval(load, 2500);
    return () => window.clearInterval(id);
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!title || !amount) return;
    await db.finances.add({
      id: makeId("trx"),
      account_id: selectedAccountId,
      type,
      title,
      amount: Number(amount),
      category,
      date: todayKey(),
      sync_status: "pending",
      updated_at: new Date().toISOString()
    });
    setTitle("");
    setAmount("");
    await load();
  }

  const monthExpense = items.filter((item) => item.type === "expense" && item.date.startsWith(monthKey())).reduce((sum, item) => sum + item.amount, 0);
  const monthIncome = items.filter((item) => item.type === "income" && item.date.startsWith(monthKey())).reduce((sum, item) => sum + item.amount, 0);
  const budgetProgress = Math.min(100, Math.round((monthExpense / Math.max(budget, 1)) * 100));
  const accountBalances = useMemo(() => {
    const fallbackId = accounts[0]?.id;
    return accounts.map((account) => {
      const transactionTotal = items.reduce((sum, item) => {
        const belongsToAccount = item.account_id ? item.account_id === account.id : account.id === fallbackId;
        if (!belongsToAccount) return sum;
        return sum + (item.type === "income" ? item.amount : -item.amount);
      }, 0);
      return {
        ...account,
        balance: account.initial_balance + transactionTotal
      };
    });
  }, [accounts, items]);
  const totalBalance = accountBalances.reduce((sum, account) => sum + account.balance, 0);
  const selectedAccount = accountBalances.find((account) => account.id === selectedAccountId) ?? accountBalances[0];
  const categoryData = useMemo(() => {
    const map = new Map<string, number>();
    items.filter((item) => item.type === "expense").forEach((item) => map.set(item.category, (map.get(item.category) ?? 0) + item.amount));
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [items]);
  const topCategory = categoryData.sort((a, b) => b.value - a.value)[0];

  function chooseType(nextType: "income" | "expense") {
    setType(nextType);
    setCategory(nextType === "income" ? "Pemasukan" : "Makanan");
    amountRef.current?.focus();
  }

  return (
    <AppShell title="Keuangan" subtitle="Catat pemasukan, pengeluaran, dan budget">
      {loadError ? (
        <Card className="border-destructive/30 bg-destructive/10 p-4">
          <p className="font-semibold text-destructive">Data lokal gagal dimuat</p>
          <p className="mt-1 text-sm text-muted-foreground">{loadError}</p>
          <Button className="mt-3" size="sm" onClick={load}>Coba lagi</Button>
        </Card>
      ) : null}

      <Card className="overflow-hidden border-0 bg-primary text-primary-foreground">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-white/75">Total uang tercatat</p>
              <h2 className="mt-2 text-3xl font-bold leading-tight">{currency(totalBalance)}</h2>
              <p className="mt-2 text-sm text-white/75">
                Sisa budget {currency(Math.max(budget - monthExpense, 0))}.
              </p>
            </div>
            <div className="rounded-lg bg-white/12 p-3">
              <PiggyBank className="h-7 w-7" />
            </div>
          </div>
          <div className="mt-5 h-2.5 rounded-full bg-white/18">
            <div className="h-2.5 rounded-full bg-secondary" style={{ width: `${budgetProgress}%` }} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-white/12 p-3">
              <p className="text-xs text-white/70">Masuk bulan ini</p>
              <p className="mt-1 truncate text-lg font-bold">{currency(monthIncome)}</p>
            </div>
            <div className="rounded-lg bg-white/12 p-3">
              <p className="text-xs text-white/70">Keluar bulan ini</p>
              <p className="mt-1 truncate text-lg font-bold">{currency(monthExpense)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="p-4">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-accent/12 p-2 text-accent">
            <WalletCards className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-bold">{budgetProgress < 70 ? "Budget masih aman" : "Budget perlu dijaga"}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {topCategory
                ? `${topCategory.name} jadi pengeluaran terbesar: ${currency(topCategory.value)}.`
                : "Belum ada kategori dominan bulan ini."}
            </p>
          </div>
        </div>
      </Card>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Sumber Uang</h2>
          <span className="text-xs font-semibold text-muted-foreground">saldo real dari akun</span>
        </div>
        <div className="no-scrollbar flex snap-x gap-3 overflow-x-auto pb-1">
          {accountBalances.map((account) => (
            <button
              key={account.id}
              type="button"
              onClick={() => setSelectedAccountId(account.id)}
              className={cn(
                "min-w-[172px] snap-start rounded-lg border bg-card p-4 text-left shadow-soft transition-colors",
                selectedAccountId === account.id && "border-primary bg-primary text-primary-foreground"
              )}
            >
              <div className="mb-4 flex items-center justify-between">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: selectedAccountId === account.id ? "#ffffff" : account.color }}
                />
                <span className={cn("text-xs font-semibold capitalize", selectedAccountId === account.id ? "text-primary-foreground/75" : "text-muted-foreground")}>
                  {account.type}
                </span>
              </div>
              <p className="font-bold">{account.name}</p>
              <p className={cn("mt-2 text-xl font-bold", selectedAccountId !== account.id && "text-foreground")}>{currency(account.balance)}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => chooseType("expense")}
          className={cn(
            "rounded-lg border bg-card p-4 text-left shadow-soft transition-colors",
            type === "expense" && "border-primary bg-primary text-primary-foreground"
          )}
        >
          <div className={cn("mb-5 inline-flex rounded-lg p-2.5", type === "expense" ? "bg-white/15" : "bg-primary/12 text-primary")}>
            <ArrowUpRight className="h-5 w-5" />
          </div>
          <p className="font-bold">Catat keluar</p>
          <p className={cn("mt-1 text-xs", type === "expense" ? "text-primary-foreground/75" : "text-muted-foreground")}>Belanja, makan, tagihan</p>
        </button>
        <button
          type="button"
          onClick={() => chooseType("income")}
          className={cn(
            "rounded-lg border bg-card p-4 text-left shadow-soft transition-colors",
            type === "income" && "border-primary bg-primary text-primary-foreground"
          )}
        >
          <div className={cn("mb-5 inline-flex rounded-lg p-2.5", type === "income" ? "bg-white/15" : "bg-secondary/25 text-secondary-foreground")}>
            <ArrowDownLeft className="h-5 w-5" />
          </div>
          <p className="font-bold">Catat masuk</p>
          <p className={cn("mt-1 text-xs", type === "income" ? "text-primary-foreground/75" : "text-muted-foreground")}>Gaji, bonus, refund</p>
        </button>
      </section>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle>{type === "expense" ? "Pengeluaran Baru" : "Pemasukan Baru"}</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                {type === "expense" ? `Keluar dari ${selectedAccount?.name ?? "akun"}.` : `Masuk ke ${selectedAccount?.name ?? "akun"}.`}
              </p>
            </div>
            <div className="rounded-lg bg-primary/12 p-2 text-primary">
              <ReceiptText className="h-5 w-5" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={submit}>
            <div className="rounded-lg border bg-muted/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Nominal</p>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-2xl font-bold text-muted-foreground">Rp</span>
                <input
                  ref={amountRef}
                  className="min-w-0 flex-1 bg-transparent text-4xl font-bold leading-none outline-none placeholder:text-muted-foreground/35"
                  placeholder="0"
                  inputMode="numeric"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1">
              <Button type="button" variant={type === "expense" ? "default" : "ghost"} onClick={() => chooseType("expense")}>
                <ArrowUpRight className="h-4 w-4" />
                Keluar
              </Button>
              <Button type="button" variant={type === "income" ? "default" : "ghost"} onClick={() => chooseType("income")}>
                <ArrowDownLeft className="h-4 w-4" />
                Masuk
              </Button>
            </div>
            <label className="block space-y-2">
              <span className="text-sm font-semibold">{type === "expense" ? "Keluar dari" : "Masuk ke"}</span>
              <div className="grid grid-cols-3 gap-2">
                {accountBalances.map((account) => (
                  <button
                    key={account.id}
                    type="button"
                    onClick={() => setSelectedAccountId(account.id)}
                    className={cn(
                      "rounded-lg border px-3 py-3 text-left text-xs font-semibold text-muted-foreground",
                      selectedAccountId === account.id && "border-primary bg-primary/12 text-primary"
                    )}
                  >
                    <span className="block truncate">{account.name}</span>
                    <span className="mt-1 block truncate font-bold">{currency(account.balance)}</span>
                  </button>
                ))}
              </div>
            </label>
            <label className="block space-y-2">
              <span className="text-sm font-semibold">Detail</span>
              <Input placeholder={type === "expense" ? "Contoh: makan siang" : "Contoh: gaji freelance"} value={title} onChange={(event) => setTitle(event.target.value)} />
            </label>
            <div className="space-y-2">
              <span className="text-sm font-semibold">Kategori</span>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {(type === "expense" ? ["Makanan", "Transport", "Belanja", "Tagihan", "Kesehatan"] : ["Pemasukan", "Gaji", "Bonus", "Refund"]).map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setCategory(name)}
                    className={cn(
                      "shrink-0 rounded-full border px-3 py-2 text-xs font-semibold text-muted-foreground",
                      category === name && "border-primary bg-primary/12 text-primary"
                    )}
                  >
                    {name}
                  </button>
                ))}
              </div>
              <Input placeholder="Kategori custom" value={category} onChange={(event) => setCategory(event.target.value)} />
            </div>
            <Button className="h-12 w-full rounded-lg" type="submit">
              <Plus className="h-4 w-4" />
              Simpan {type === "expense" ? "Pengeluaran" : "Pemasukan"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle>Insight Pengeluaran</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                {topCategory ? `${topCategory.name} paling besar bulan ini.` : "Belum ada pola pengeluaran."}
              </p>
            </div>
            <div className="rounded-lg bg-accent/12 p-2 text-accent">
              <WalletCards className="h-5 w-5" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {categoryData.length ? (
            <div className="grid grid-cols-[150px_1fr] items-center gap-3">
              <div className="h-40 min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryData} dataKey="value" innerRadius={42} outerRadius={68} paddingAngle={3}>
                      {categoryData.map((entry, index) => <Cell key={entry.name} fill={colors[index % colors.length]} />)}
                    </Pie>
                    <Tooltip formatter={(value) => currency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {categoryData.slice(0, 5).map((entry, index) => (
                  <div key={entry.name} className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />
                      <span className="truncate font-medium">{entry.name}</span>
                    </span>
                    <span className="shrink-0 text-muted-foreground">{currency(entry.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <EmptyState title="Belum ada data" description="Tambahkan transaksi untuk melihat grafik." />
          )}
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Riwayat Transaksi</h2>
        {items.length ? items.map((item) => <FinanceCard key={item.id} item={item} />) : <EmptyState title="Kosong" description="Transaksi offline akan tampil di sini." />}
      </section>
    </AppShell>
  );
}
