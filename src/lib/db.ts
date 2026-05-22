"use client";

import Dexie, { type Table } from "dexie";
import type { Budget, FinanceAccount, FinanceTransaction, HealthEntry, NoteItem, WorshipEntry } from "./types";
import { monthKey, todayKey } from "./utils";

export class DailyLifeDB extends Dexie {
  finances!: Table<FinanceTransaction, string>;
  accounts!: Table<FinanceAccount, string>;
  health!: Table<HealthEntry, string>;
  worship!: Table<WorshipEntry, string>;
  notes!: Table<NoteItem, string>;
  budgets!: Table<Budget, string>;

  constructor() {
    super("DailyLifeDB");
    this.version(1).stores({
      finances: "id, type, category, date, sync_status, updated_at",
      health: "id, date, sync_status, updated_at",
      worship: "id, date, sync_status, updated_at",
      notes: "id, date, pinned, *tags, sync_status, updated_at",
      budgets: "id, month, sync_status, updated_at"
    });
    this.version(2).stores({
      finances: "id, account_id, type, category, date, sync_status, updated_at",
      accounts: "id, type, sync_status, updated_at",
      health: "id, date, sync_status, updated_at",
      worship: "id, date, sync_status, updated_at",
      notes: "id, date, pinned, *tags, sync_status, updated_at",
      budgets: "id, month, sync_status, updated_at"
    });
    this.version(3)
      .stores({
        finances: "id, account_id, type, category, date, sync_status, updated_at",
        accounts: "id, type, sync_status, updated_at",
        health: "id, date, sync_status, updated_at",
        worship: "id, date, sync_status, updated_at",
        notes: "id, date, pinned, *tags, sync_status, updated_at",
        budgets: "id, month, sync_status, updated_at"
      })
      .upgrade(async (tx) => {
        await tx.table("worship").toCollection().modify((entry) => {
          entry.private_kindness = Boolean(entry.private_kindness);
          delete entry.charity_amount;
        });
      });
  }
}

export const db = new DailyLifeDB();

export function makeId(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`;
}

export async function seedDailyLife() {
  await ensureDefaultAccounts();
  const existing = await db.finances.count();
  if (existing > 0) return;

  const now = new Date().toISOString();
  const today = todayKey();
  const primaryAccount = (await db.accounts.toArray())[0];
  await db.transaction("rw", [db.finances, db.health, db.worship, db.notes, db.budgets], async () => {
    await db.finances.bulkAdd([
      {
        id: makeId("trx"),
        account_id: primaryAccount?.id,
        type: "income",
        title: "Gaji freelance",
        amount: 750000,
        category: "Pemasukan",
        date: today,
        sync_status: "synced",
        updated_at: now
      },
      {
        id: makeId("trx"),
        account_id: primaryAccount?.id,
        type: "expense",
        title: "Makan siang",
        amount: 42000,
        category: "Makanan",
        date: today,
        sync_status: "pending",
        updated_at: now
      },
      {
        id: makeId("trx"),
        account_id: primaryAccount?.id,
        type: "expense",
        title: "Transport",
        amount: 28000,
        category: "Transport",
        date: today,
        sync_status: "synced",
        updated_at: now
      }
    ]);
    await db.health.add({
      id: makeId("health"),
      date: today,
      water_glasses: 5,
      sleep_hours: 7,
      weight_kg: 68,
      mood: "tenang",
      exercise_minutes: 20,
      sync_status: "pending",
      updated_at: now
    });
    await db.worship.add({
      id: makeId("worship"),
      date: today,
      prayers: { subuh: true, dzuhur: true, ashar: false, maghrib: false, isya: false },
      quran_pages: 4,
      dzikir_morning: true,
      dzikir_evening: false,
      private_kindness: false,
      sunnah_fast: false,
      reminder_enabled: true,
      sync_status: "pending",
      updated_at: now
    });
    await db.notes.bulkAdd([
      {
        id: makeId("note"),
        title: "Rencana hari ini",
        content: "Selesaikan pekerjaan utama, minum air cukup, dan evaluasi budget.",
        type: "journal",
        tags: ["harian"],
        pinned: true,
        date: today,
        sync_status: "synced",
        updated_at: now
      }
    ]);
    await db.budgets.add({
      id: makeId("budget"),
      month: monthKey(),
      amount: 3500000,
      sync_status: "synced",
      updated_at: now
    });
  });
}

export async function ensureDefaultAccounts() {
  const existing = await db.accounts.count();
  if (existing > 0) return;

  const now = new Date().toISOString();
  await db.accounts.bulkAdd([
    {
      id: "account_cash",
      name: "Dompet",
      type: "cash",
      initial_balance: 500000,
      color: "#1d6f5a",
      sync_status: "synced",
      updated_at: now
    },
    {
      id: "account_bank",
      name: "Bank Utama",
      type: "bank",
      initial_balance: 2750000,
      color: "#2f88c5",
      sync_status: "synced",
      updated_at: now
    },
    {
      id: "account_ewallet",
      name: "e-Wallet",
      type: "ewallet",
      initial_balance: 250000,
      color: "#f0b429",
      sync_status: "synced",
      updated_at: now
    }
  ]);
}
