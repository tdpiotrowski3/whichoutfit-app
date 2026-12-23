// Stylist models the admin can put a test account on. Must match OVERRIDE_MODELS
// in FitCheck supabase/functions/ai/index.ts — anything else is ignored there.
// "" = no override (the AI_MODEL secret, gemini-helium since 2026-12-23).
export const AI_MODEL_CHOICES: { id: string; label: string }[] = [
  { id: "", label: "Default (Helium)" },
  { id: "gemini-4-carbon", label: "Carbon (best, ~2.8x cost)" },
  { id: "gemini-3.8-flash", label: "3.8 Flash (old default)" },
];
