"use client";

import { db } from "./db";
import type { SyncStatus } from "./types";

type SyncResult = {
  pending: number;
  failed: number;
  synced: number;
};

const tables = ["finances", "accounts", "health", "worship", "notes", "budgets"] as const;

async function fakeApiSync(collection: string, record: { id: string }) {
  await fetch(`/api/sync/${collection}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(record)
  });
}

export async function syncPendingData(): Promise<SyncResult> {
  if (!navigator.onLine) {
    const pending = await countByStatus("pending");
    return { pending, failed: 0, synced: 0 };
  }

  let synced = 0;
  let failed = 0;

  for (const tableName of tables) {
    const table = db[tableName];
    const items = await table.where("sync_status").anyOf("pending", "failed").toArray();
    for (const item of items) {
      try {
        await fakeApiSync(tableName, item);
        await table.update(item.id, { sync_status: "synced" as SyncStatus, updated_at: new Date().toISOString() });
        synced += 1;
      } catch {
        await table.update(item.id, { sync_status: "pending" as SyncStatus, updated_at: new Date().toISOString() });
        failed += 1;
      }
    }
  }

  const pending = await countByStatus("pending");
  return { pending, failed, synced };
}

export async function countByStatus(status: SyncStatus) {
  const counts = await Promise.all(tables.map((tableName) => db[tableName].where("sync_status").equals(status).count()));
  return counts.reduce((sum, value) => sum + value, 0);
}
