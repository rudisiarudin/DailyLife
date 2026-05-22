"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { NoteCard } from "@/components/note-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { db, makeId } from "@/lib/db";
import type { NoteItem } from "@/lib/types";
import { todayKey } from "@/lib/utils";

export default function NotesPage() {
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("harian");
  const [type, setType] = useState<NoteItem["type"]>("quick");

  async function load() {
    setNotes(await db.notes.orderBy("pinned").reverse().toArray());
  }

  useEffect(() => {
    load();
    const id = window.setInterval(load, 2500);
    return () => window.clearInterval(id);
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!title && !content) return;
    await db.notes.add({
      id: makeId("note"),
      title: title || "Catatan cepat",
      content,
      type,
      tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      pinned: false,
      date: todayKey(),
      sync_status: "pending",
      updated_at: new Date().toISOString()
    });
    setTitle("");
    setContent("");
    await load();
  }

  const filtered = useMemo(() => {
    const normalized = query.toLowerCase();
    return notes.filter((note) => `${note.title} ${note.content} ${note.tags.join(" ")}`.toLowerCase().includes(normalized));
  }, [notes, query]);

  return (
    <AppShell title="Notes" subtitle="Quick note, jurnal, checklist, pin, tag, dan search">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
        <Input className="pl-9" placeholder="Cari catatan offline" value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Catatan Baru</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-3" onSubmit={submit}>
            <div className="grid grid-cols-3 gap-2">
              {(["quick", "journal", "checklist"] as const).map((name) => (
                <Button key={name} type="button" size="sm" variant={type === name ? "default" : "outline"} onClick={() => setType(name)}>{name}</Button>
              ))}
            </div>
            <Input placeholder="Judul" value={title} onChange={(event) => setTitle(event.target.value)} />
            <Input placeholder="Isi catatan" value={content} onChange={(event) => setContent(event.target.value)} />
            <Input placeholder="Tag/folder, pisahkan koma" value={tags} onChange={(event) => setTags(event.target.value)} />
            <Button className="w-full" type="submit">Simpan Note Offline</Button>
          </form>
        </CardContent>
      </Card>

      <section className="space-y-3">
        {filtered.length ? filtered.map((note) => <NoteCard key={note.id} note={note} />) : <EmptyState title="Belum ada catatan" description="Catatan yang dibuat offline akan muncul di sini." />}
      </section>
    </AppShell>
  );
}
