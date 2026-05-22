export type SyncStatus = "synced" | "pending" | "failed";

export type TransactionType = "income" | "expense";

export type FinanceTransaction = {
  id: string;
  account_id?: string;
  type: TransactionType;
  title: string;
  amount: number;
  category: string;
  date: string;
  note?: string;
  sync_status: SyncStatus;
  updated_at: string;
};

export type FinanceAccount = {
  id: string;
  name: string;
  type: "cash" | "bank" | "ewallet";
  initial_balance: number;
  color: string;
  sync_status: SyncStatus;
  updated_at: string;
};

export type HealthEntry = {
  id: string;
  date: string;
  water_glasses: number;
  sleep_hours: number;
  weight_kg: number;
  mood: "tenang" | "senang" | "lelah" | "cemas";
  exercise_minutes: number;
  sync_status: SyncStatus;
  updated_at: string;
};

export type WorshipEntry = {
  id: string;
  date: string;
  prayers: Record<"subuh" | "dzuhur" | "ashar" | "maghrib" | "isya", boolean>;
  quran_pages: number;
  dzikir_morning: boolean;
  dzikir_evening: boolean;
  private_kindness: boolean;
  sunnah_fast: boolean;
  reminder_enabled: boolean;
  sync_status: SyncStatus;
  updated_at: string;
};

export type NoteItem = {
  id: string;
  title: string;
  content: string;
  type: "quick" | "journal" | "checklist";
  tags: string[];
  pinned: boolean;
  date: string;
  sync_status: SyncStatus;
  updated_at: string;
};

export type Budget = {
  id: string;
  month: string;
  amount: number;
  sync_status: SyncStatus;
  updated_at: string;
};
