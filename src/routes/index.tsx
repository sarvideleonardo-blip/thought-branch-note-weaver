import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { processNote } from "@/lib/noxcuro.functions";
import { frontmatter, useDictionary, useEntries } from "@/lib/store";
import { Chips, MdActions, Section } from "@/components/actions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "procesador · noXcuro" },
      { name: "description", content: "corrige ortografía y acentos sin tocar tus palabras y genera notas listas para obsidian." },
      { property: "og:title", content: "procesador · noXcuro" },
      { property: "og:description", content: "corrige ortografía y acentos sin tocar tus palabras y genera notas listas para obsidian." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Procesador,
});

function Procesador() {
  const [text, setText] = useState("");
  const [dict] = useDictionary();
  const [, setEntries] = useEntries();
  const run = useServerFn(processNote);
  const m = useMutation({
    mutationFn: (t: string) => run({ data: { text: t, dictionary: dict } }),
    onError: () => toast.error("no se pudo procesar el texto. intenta de nuevo en un momento."),
  });
  const r = m.data;

  const markdown = useMemo(() => {
    if (!r) return "";
    const body = r.segments.map((s) => s.text).join("");
    return `${frontmatter({ title: r.title, tags: r.tags, categories: r.categories, connections: r.connections })}\n\n# ${r.title}\n\n${body}\n\n## conexiones sugeridas\n${r.connections.map((c) => `- [[${c}]]`).join("\n")}\n`;
  }, [r]);
  const fixes = r?.segments.filter((s) => s.original) ?? [];

  const save = () => {
    if (!r) return;
    setEntries((p) => [{ id: crypto.randomUUID(), kind: "nota", title: r.title, createdAt: new Date().toISOString(), categories: r.categories, tags: r.tags, markdown, corrections: fixes.length }, ...p]);
    toast.success("guardada en la constelación");
  };

  return (
    <div className="space-y-8">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">procesador para obsidian</p>
        <h1 className="mt-2 font-display text-5xl text-foreground">tus palabras, intactas.</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">solo se corrigen ortografía y acentos, siempre en minúsculas. nada se agrega, quita ni reordena.</p>
      </header>

      <div className="space-y-3">
        <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="pega o escribe aquí tu texto…" className="min-h-56 bg-card/60 font-mono text-sm" />
        <Button size="lg" disabled={!text.trim() || m.isPending} onClick={() => m.mutate(text)}>
          {m.isPending ? <Loader2 className="animate-spin" /> : <Sparkles />} procesar texto
        </Button>
      </div>

      {r && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Section title="antes y después" hint={`${fixes.length} correcciones · pasa el cursor sobre una palabra resaltada para ver la original`}>
            <p className="whitespace-pre-wrap leading-relaxed">
              {r.segments.map((s, i) =>
                s.original ? (
                  <mark key={i} title={`antes: ${s.original}`} className="rounded bg-highlight px-0.5 text-highlight-foreground">
                    {s.text}
                  </mark>
                ) : (
                  <span key={i}>{s.text}</span>
                ),
              )}
            </p>
            {fixes.length > 0 && (
              <ul className="mt-4 space-y-1 font-mono text-xs text-muted-foreground">
                {fixes.map((f, i) => (
                  <li key={i}>
                    <span className="line-through">{f.original}</span> → <span className="text-highlight-foreground">{f.text}</span>
                  </li>
                ))}
              </ul>
            )}
          </Section>
          <div className="space-y-5">
            <Section title="clasificación">
              <div className="space-y-3">
                <Chips items={r.categories} tone="primary" />
                <Chips items={r.tags.map((t) => `#${t}`)} />
                <Chips items={r.connections.map((c) => `[[${c}]]`)} />
              </div>
            </Section>
            <Section title="markdown para obsidian">
              <pre className="max-h-72 overflow-auto rounded bg-background/70 p-3 font-mono text-xs text-muted-foreground">{markdown}</pre>
              <div className="mt-4 flex flex-wrap gap-2">
                <MdActions title={r.title} markdown={markdown} />
                <Button variant="ghost" onClick={save}>guardar en constelación</Button>
              </div>
            </Section>
          </div>
        </div>
      )}
    </div>
  );
}
