import { generateResponse } from "@lovable.dev/ai-gateway";

export const CATEGORIES = ["método", "cosmogonía", "museo", "escritura", "identidad", "leyes"] as const;

type JsonSchema = Record<string, unknown>;

export async function askJson<T>(instructions: string, input: string, name: string, schema: JsonSchema): Promise<T> {
  const res = await generateResponse({
    model: "openai/gpt-6.1-terra",
    instructions,
    input,
    text: { format: { type: "json_schema", name, schema, strict: true } },
  });
  const out = (res as unknown as { output?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }> }).output ?? [];
  let text = "";
  for (const item of out) {
    if (item.type !== "message") continue;
    for (const c of item.content ?? []) if (c.type === "output_text" && c.text) text += c.text;
  }
  if (!text) throw new Error("respuesta vacía del modelo");
  return JSON.parse(text) as T;
}

const strip = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function distance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0]![j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i]![j] = Math.min(dp[i - 1]![j]! + 1, dp[i]![j - 1]! + 1, dp[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length]![b.length]!;
}

/** Applies only safe word-level spelling fixes: same word, small edit, never reordering or adding. */
export function applySafeCorrections(original: string, fixes: Array<{ original: string; corrected: string }>, protectedTerms: string[]) {
  const lower = original.toLowerCase();
  const protect = new Set(protectedTerms.map((t) => t.toLowerCase().trim()));
  const map = new Map<string, string>();
  for (const f of fixes) {
    const o = f.original.toLowerCase().trim();
    const c = f.corrected.toLowerCase().trim();
    if (!o || !c || o === c || protect.has(o)) continue;
    if (/\s/.test(o) || /\s/.test(c)) continue;
    const limit = Math.max(1, Math.ceil(o.length * 0.34));
    if (strip(o) !== strip(c) && distance(o, c) > limit) continue;
    map.set(o, c);
  }
  const segments: Array<{ text: string; original?: string }> = [];
  const re = /[\p{L}\p{M}]+/gu;
  let last = 0;
  for (const m of lower.matchAll(re)) {
    const idx = m.index ?? 0;
    if (idx > last) segments.push({ text: lower.slice(last, idx) });
    const fix = map.get(m[0]);
    segments.push(fix ? { text: fix, original: m[0] } : { text: m[0] });
    last = idx + m[0].length;
  }
  if (last < lower.length) segments.push({ text: lower.slice(last) });
  return segments;
}
