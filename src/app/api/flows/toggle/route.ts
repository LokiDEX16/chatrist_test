import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  return NextResponse.json({
    ok: true,
    nextStatus: body.status ?? "active",
    message:
      "This is a placeholder route handler. Wire it to Supabase Edge Functions or RPC calls to persist state.",
  });
}
