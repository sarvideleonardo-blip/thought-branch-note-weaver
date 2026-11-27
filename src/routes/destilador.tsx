import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { Loader2, Waypoints } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { distillConversation } from "@/lib/noxcuro.functions";
import { frontmatter, useDictionary, useEntries } from "@/lib/store";
import { Chips, MdActions, Section } from "@/components/actions";

export const Route = createFileRoute("/destilador")({
  head: () => ({
    meta: [
      { title: "destilador de hifas · noXcuro" },
      { name: "description", content: "extrae hifas de pensamiento, preguntas-semilla y conceptos de conversaciones largas." },
      { property: "og:title", content: "destilador de hifas · noXcuro" },
      { property: "og:description", content: "extrae hifas de pensamiento, preguntas-semilla y conceptos de conversaciones largas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Destilador,
});

const EPI = [
  ["backed", "conocimiento respaldado"],
  ["hypotheses", "hipótesis de trabajo"],
  ["associations", "asociaciones exploratorias"],
  ["metaphors", "metáforas y ficciones"],
] as const;

function Destilador() {
  const [text, setText] = useState("");
  const [, setEntries] = useEntries();
  const [, setDict] = useDictionary();
  const run = useServerFn(distillConversation);
  const m = useMutation({
    mutationFn: (t: string) => run({ data: { text: t } }),
    onError: () => toast.error("no se pudo destilar. intenta de nuevo en un momento."),
  });
  const r = m.data;

  const markdown = useMemo(() => {
    if (!r) return "";
    const list = (xs: string[]) => (xs.length ? xs.map((x) => `- ${x}`).join("\n") : "- —");
    return [
      frontmatter({ title: r.title, tags: ["hifa", "plm", ...r.tags], categories: r.categories, connections: r.concepts.map((c) => c.term), extra: { tipo: "destilado" } }),
      `\n# ${r.title}\n\n> ${r.summary}\n`,
      `## hifas de pensamiento\n${r.hifas.map((h) => `- ${h.chain.map((c) => `[[${c}]]`).join(" → ")} → ¿${h.question.replace(/^¿|\?$/g, "")}?`).join("\n")}\n`,
      `## preguntas-semilla\n${list(r.questions)}\n`,
      `## glosario\n${r.concepts.map((c) => `- **${c.term}**: ${c.definition}`).join("\n")}\n`,
      `## fricción epistémica\n${EPI.map(([k, l]) => `### ${l}\n${list(r.epistemic[k])}`).join("\n\n")}\n`,
    ].join("\n");
  }, [r]);

  const save = () => {
    if (!r) return;
    setEntries((p) => [{ id: crypto.randomUUID(), kind: "hifa", title: r.title, createdAt: new Date().toISOString(), categories: r.categories, tags: r.tags, markdown, hifas: r.hifas.length, questions: r.questions.length }, ...p]);
    toast.success("guardada en la constelación");
  };
  const addTerms = () => {
    if (!r) return;
    setDict((p) => Array.from(new Set([...p, ...r.concepts.map((c) => c.term.toLowerCase())])).sort());
    toast.success("conceptos agregados al diccionario");
  };

  return (
    <div className="space-y-8">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">pensamiento limino marginal · habitar la incertidumbre</p>
        <h1 className="mt-2 font-display text-5xl">destilador de hifas</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">pega una conversación completa o un texto revuelto. preguntar → ramificar → deformar → dudar → volver a preguntar.</p>
      </header>
      <div className="space-y-3">
        <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="pega aquí la conversación…" className="min-h-64 bg-card/60 font-mono text-sm" />
        <Button size="lg" disabled={!text.trim() || m.isPending} onClick={() => m.mutate(text)}>
          {m.isPending ? <Loader2 className="animate-spin" /> : <Waypoints />} destilar
        </Button>
      </div>

      {r && (
        <div className="space-y-5">
          <div>
            <h2 className="font-display text-3xl">{r.title}</h2>
            <p className="mt-1 text-muted-foreground">{r.summary}</p>
            <div className="mt-3"><Chips items={r.categories} tone="primary" /></div>
          </div>
          <Section title="hifas de pensamiento">
            <ul className="space-y-4">
              {r.hifas.map((h, i) => (
                <li key={i} className="flex flex-wrap items-center gap-1.5 text-sm">
                  {h.chain.map((c, j) => (
                    <span key={j} className="flex items-center gap-1.5">
                      <span className="rounded-full border border-primary/40 px-2.5 py-0.5 text-primary">{c}</span>
                      <span className="text-muted-foreground">→</span>
                    </span>
                  ))}
                  <span className="italic text-accent-foreground">¿{h.question.replace(/^¿|\?$/g, "")}?</span>
                </li>
              ))}
            </ul>
          </Section>
          <div className="grid gap-5 lg:grid-cols-2">
            <Section title="preguntas-semilla">
              <ul className="list-disc space-y-1.5 pl-5 text-sm">{r.questions.map((q, i) => <li key={i}>{q}</li>)}</ul>
            </Section>
            <Section title="glosario">
              <dl className="space-y-2 text-sm">
                {r.concepts.map((c) => (
                  <div key={c.term}><dt className="font-medium text-primary">{c.term}</dt><dd className="text-muted-foreground">{c.definition}</dd></div>
                ))}
              </dl>
              <Button variant="outline" size="sm" className="mt-4" onClick={addTerms}>agregar al diccionario</Button>
            </Section>
          </div>
          <Section title="fricción epistémica">
            <div className="grid gap-4 sm:grid-cols-2">
              {EPI.map(([k, l]) => (
                <div key={k}>
                  <h4 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">{l}</h4>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                    {r.epistemic[k].length ? r.epistemic[k].map((x, i) => <li key={i}>{x}</li>) : <li className="text-muted-foreground">—</li>}
                  </ul>
                </div>
              ))}
            </div>
          </Section>
          <Section title="ficha para obsidian">
            <pre className="max-h-80 overflow-auto rounded bg-background/70 p-3 font-mono text-xs text-muted-foreground">{markdown}</pre>
            <div className="mt-4 flex flex-wrap gap-2">
              <MdActions title={r.title} markdown={markdown} />
              <Button variant="ghost" onClick={save}>guardar en constelación</Button>
            </div>
          </Section>
        </div>
      )}
    </div>
  );
}
