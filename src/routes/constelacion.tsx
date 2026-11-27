import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEntries } from "@/lib/store";
import { Chips, MdActions } from "@/components/actions";

export const Route = createFileRoute("/constelacion")({
  head: () => ({
    meta: [
      { title: "constelación · noXcuro" },
      { name: "description", content: "historial y estadísticas de tus notas e hifas procesadas." },
      { property: "og:title", content: "constelación · noXcuro" },
      { property: "og:description", content: "historial y estadísticas de tus notas e hifas procesadas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Constelacion,
});

function Constelacion() {
  const [entries, setEntries, ready] = useEntries();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const cats: Record<string, number> = {};
  for (const e of entries) for (const c of e.categories) cats[c] = (cats[c] ?? 0) + 1;
  const max = Math.max(1, ...Object.values(cats));
  const stats = [
    ["notas", entries.filter((e) => e.kind === "nota").length],
    ["destilados", entries.filter((e) => e.kind === "hifa").length],
    ["correcciones", entries.reduce((a, e) => a + (e.corrections ?? 0), 0)],
    ["hifas", entries.reduce((a, e) => a + (e.hifas ?? 0), 0)],
    ["preguntas-semilla", entries.reduce((a, e) => a + (e.questions ?? 0), 0)],
  ] as const;
  const shown = entries.filter((e) => `${e.title} ${e.tags.join(" ")} ${e.categories.join(" ")}`.includes(q.toLowerCase()));

  return (
    <div className="space-y-8">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">el montón · archivo vivo</p>
        <h1 className="mt-2 font-display text-5xl">constelación</h1>
      </header>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {stats.map(([l, n]) => (
          <div key={l} className="rounded-lg border border-border bg-card/60 p-4">
            <div className="font-display text-4xl text-primary">{n}</div>
            <div className="font-mono text-xs text-muted-foreground">{l}</div>
          </div>
        ))}
      </div>
      {Object.keys(cats).length > 0 && (
        <div className="space-y-2 rounded-lg border border-border bg-card/60 p-5">
          {Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([c, n]) => (
            <div key={c} className="grid grid-cols-[7rem_minmax(0,1fr)_2rem] items-center gap-3 text-sm">
              <span>{c}</span>
              <div className="h-1.5 rounded-full bg-secondary"><div className="h-full rounded-full bg-primary" style={{ width: `${(n / max) * 100}%` }} /></div>
              <span className="text-right font-mono text-xs text-muted-foreground">{n}</span>
            </div>
          ))}
        </div>
      )}
      <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="buscar por título, tag o categoría…" className="bg-card/60" />
      {ready && shown.length === 0 && <p className="text-muted-foreground">aún no hay estrellas aquí. procesa una nota o destila una conversación y guárdala.</p>}
      <ul className="space-y-3">
        {shown.map((e) => (
          <li key={e.id} className="rounded-lg border border-border bg-card/60 p-4">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
              <button className="min-w-0 text-left" onClick={() => setOpen(open === e.id ? null : e.id)}>
                <span className="font-mono text-xs text-muted-foreground">{e.kind === "nota" ? "✦ nota" : "⟡ hifa"} · {new Date(e.createdAt).toLocaleDateString("es-MX")}</span>
                <span className="block truncate font-display text-2xl">{e.title}</span>
              </button>
              <Button variant="ghost" size="icon" aria-label="eliminar" onClick={() => setEntries((p) => p.filter((x) => x.id !== e.id))}><Trash2 /></Button>
            </div>
            <div className="mt-2"><Chips items={[...e.categories, ...e.tags.map((t) => `#${t}`)]} /></div>
            {open === e.id && (
              <div className="mt-4 space-y-3">
                <pre className="max-h-80 overflow-auto rounded bg-background/70 p-3 font-mono text-xs text-muted-foreground">{e.markdown}</pre>
                <MdActions title={e.title} markdown={e.markdown} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
