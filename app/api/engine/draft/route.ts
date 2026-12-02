import { NextResponse } from "next/server";
import { draftIdeas } from "@/lib/contentEngine/planner";
import { engineAuthorized, errorMessage } from "@/lib/contentEngine/auth";
import { editIdea, requestVideo, type IdeaEdit, type VideoRequest } from "@/lib/contentEngine/studio";

export const runtime = "nodejs";
export const maxDuration = 300;

// For `./engine.py` on the Mac (ENGINE_SECRET only):
//   POST {}                  → the same drafting as the Monday cron and "Draft ideas now"
//   POST {request}           → one idea for exactly this template/inputs/closet/note (Content Studio "request")
//   POST {id, edit}          → change an idea's script, captions, closet or inputs (Content Studio "edit")
// Ideas land as 'proposed'; approving is POST /api/engine/jobs {id, status: "approved"}.
export async function POST(req: Request) {
  if (!engineAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as { request?: VideoRequest; id?: string; edit?: IdeaEdit };
  try {
    if (b.request) return NextResponse.json({ idea: await requestVideo(b.request) });
    if (b.id && b.edit) return NextResponse.json({ idea: await editIdea(b.id, b.edit) });
    return NextResponse.json(await draftIdeas());
  } catch (e) {
    return NextResponse.json({ error: errorMessage(e, "drafting failed") }, { status: 500 });
  }
}
