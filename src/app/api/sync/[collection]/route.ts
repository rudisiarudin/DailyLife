import { NextResponse } from "next/server";

export async function POST(request: Request, { params }: { params: Promise<{ collection: string }> }) {
  const { collection } = await params;
  const payload = await request.json();

  return NextResponse.json({
    ok: true,
    collection,
    id: payload.id,
    synced_at: new Date().toISOString()
  });
}
