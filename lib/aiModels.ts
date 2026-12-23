// Stylist models the admin can put a test account on. Must match OVERRIDE_MODELS
// in FitCheck supabase/functions/ai/index.ts — anything else is ignored there.
// "" = no override (the AI_MODEL secret, currently gemini-3.8-flash).
export const AI_MODEL_CHOICES: { id: string; label: string }[] = [
  { id: "", label: "Default (3.8 Flash)" },
  { id: "gemini-3.1-pro-preview", label: "3.1 Pro (preview)" },
  { id: "gemini-pro-latest", label: "Pro (latest)" },
  { id: "gemini-3.1-flash-lite", label: "3.1 Flash-Lite (cheaper)" },
];
