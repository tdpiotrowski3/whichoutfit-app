import { NextResponse } from "next/server";
import { admin } from "@/lib/supabase";
import { WHICHOUTFIT } from "@/lib/brand";
import { engineAuthorized } from "@/lib/contentEngine/auth";

export const runtime = "nodejs";

// POST {id, reason} → pull a rendered idea's clip off the calendar (only posts that
// have NOT gone out: queued / manual) and put the idea back in review with the reason,
// the same as dropping it from the Social calendar. Re-approving it then re-films and
// books a fresh slot (completeIdea won't re-book while its old rows exist). ENGINE_SECRET only.
export async function POST(req: Request) {
  if (!engineAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id, reason } = (await req.json().catch(() => ({}))) as { id?: string; reason?: string };
  if (!id) return NextResponse.json({ error: "Need id." }, { status: 400 });
  const db = admin();
  const { data: idea, error } = await db.from("social_ideas").select("id,clip_id").eq("id", id).eq("brand", WHICHOUTFIT).single();
  if (error || !idea) return NextResponse.json({ error: "No such idea." }, { status: 404 });
  let pulled = 0;
  if (idea.clip_id) {
    const { data: gone, error: dErr } = await db.from("social_posts").delete()
      .eq("clip_id", idea.clip_id).in("status", ["queued", "manual"]).is("posted_at", null).select("id");
    if (dErr) return NextResponse.json({ error: dErr.message }, { status: 500 });
    pulled = gone?.length ?? 0;
  }
  const { error: uErr } = await db.from("social_ideas")
    .update({ status: "proposed", clip_id: null, error: (reason ?? "Pulled for rework").slice(0, 480) }).eq("id", id);
  if (uErr) return NextResponse.json({ error: uErr.message }, { status: 500 });
  return NextResponse.json({ ok: true, pulled });
}
