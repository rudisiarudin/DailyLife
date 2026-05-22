import { NextResponse } from "next/server";
import { calculatePrayerTimes, isPrayerMethod } from "@/lib/prayer-times";

function parseNumber(value: string | null, fallback: number) {
  if (value === null || value.trim() === "") return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const latitude = parseNumber(url.searchParams.get("lat"), -6.2);
  const longitude = parseNumber(url.searchParams.get("lng"), 106.816666);
  const timezoneOffset = parseNumber(url.searchParams.get("timezoneOffset"), 7);
  const date = url.searchParams.get("date") ?? new Date().toISOString().slice(0, 10);
  const methodParam = url.searchParams.get("method") ?? "kemenag";
  const asrParam = parseNumber(url.searchParams.get("asrFactor"), 1);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Parameter date harus format YYYY-MM-DD." }, { status: 400 });
  }

  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    return NextResponse.json({ error: "Koordinat tidak valid." }, { status: 400 });
  }

  if (!isPrayerMethod(methodParam)) {
    return NextResponse.json({ error: "Method harus salah satu: kemenag, mwl, egypt, isna." }, { status: 400 });
  }

  const result = calculatePrayerTimes({
    date,
    latitude,
    longitude,
    timezoneOffset,
    method: methodParam,
    asrFactor: asrParam === 2 ? 2 : 1
  });

  return NextResponse.json(result);
}
