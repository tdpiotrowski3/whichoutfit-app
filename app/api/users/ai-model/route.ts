import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/session";
import { admin } from "@/lib/supabase";
import { AI_MODEL_CHOICES } from "@/lib/aiModels";

export const runtime = "nodejs";

// Admin-only. Puts one account on a test stylist model (or back on the default).
// Stored as studio_settings key "ai_model_overrides" = { "<user id>": "<model>" };
// the `ai` edge function reads it (60s cache) for that user's stylist calls.
const KEY = "ai_model_overrides";
const ALLOWED = new Set(AI_MODEL_CHOICES.map((c) => c.id).filter(Boolean));

export async function POST(req: Request) {
  if (!(await isAuthed())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { userId?: string; model?: string } | null;
  const userId = body?.userId?.trim();
  const model = body?.model?.trim() || "";
  if (!userId) return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  if (model && !ALLOWED.has(model)) return NextResponse.json({ error: "Unknown model" }, { status: 400 });

  const db = admin();
  const { data, error } = await db.from("studio_settings").select("value").eq("key", KEY).maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const map = { ...((data?.value ?? {}) as Record<string, string>) };
  if (model) map[userId] = model;
  else delete map[userId];

  const { error: werr } = await db
    .from("studio_settings")
    .upsert({ key: KEY, value: map, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (werr) return NextResponse.json({ error: werr.message }, { status: 500 });
  return NextResponse.json({ ok: true, model: model || null });
}
