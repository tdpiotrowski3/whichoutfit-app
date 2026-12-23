// Stylist models the admin can put a test account on. Must match OVERRIDE_MODELS
// in FitCheck supabase/functions/ai/index.ts — anything else is ignored there.
// "" = no override (the AI_MODEL secret, currently gemini-3.8-flash).
export const AI_MODEL_CHOICES: { id: string; label: string }[] = [
  { id: "", label: "Default (3.8 Flash)" },
  { id: "gemini-4-carbon", label: "Carbon (best, ~2.7x cost)" },
  { id: "gemini-4-neon", label: "Neon (~2x cost)" },
  { id: "gemini-helium", label: "Helium (fast, same cost)" },
  { id: "gemini-3.5-flash-lite", label: "3.5 Flash-Lite (cheapest)" },
];
