"use client";

import { useState } from "react";
import { AI_MODEL_CHOICES } from "@/lib/aiModels";

// Per-user stylist model for A/B testing. Takes effect within ~1 minute (the
// ai function caches overrides for 60s). Default = no override.
export function ModelPicker({ userId, current }: { userId: string; current: string | null }) {
  const [value, setValue] = useState(current ?? "");
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function change(next: string) {
    const prev = value;
    setValue(next);
    setState("saving");
    try {
      const res = await fetch("/api/users/ai-model", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, model: next }),
      });
      if (!res.ok) throw new Error();
      setState("saved");
    } catch {
      setValue(prev);
      setState("error");
    }
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={value}
        onChange={(e) => change(e.target.value)}
        disabled={state === "saving"}
        className={`rounded-md border border-[var(--wo-border)] bg-white px-2 py-1 text-xs ${value ? "font-semibold text-[var(--wo-blue)]" : "text-[var(--wo-text)]"}`}
      >
        {AI_MODEL_CHOICES.map((c) => (
          <option key={c.id} value={c.id}>{c.label}</option>
        ))}
      </select>
      {state === "saved" && <span className="text-xs" style={{ color: "var(--wo-green)" }}>✓</span>}
      {state === "error" && <span className="text-xs text-[var(--wo-muted)]">failed</span>}
    </div>
  );
}
