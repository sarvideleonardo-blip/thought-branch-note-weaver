import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDictionary } from "@/lib/store";

export const Route = createFileRoute("/diccionario")({
  head: () => ({
    meta: [
      { title: "diccionario personal · noXcuro" },
      { name: "description", content: "tus propios términos, que el corrector respeta y nunca modifica." },
      { property: "og:title", content: "diccionario personal · noXcuro" },
      { property: "og:description", content: "tus propios términos, que el corrector respeta y nunca modifica." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Diccionario,
});

function Diccionario() {
  const [dict, setDict, ready] = useDictionary();
  const [term, setTerm] = useState("");
  const add = () => {
    const words = term.split(/[,\n]/).map((t) => t.trim().toLowerCase()).filter(Boolean);
    if (!words.length) return;
    setDict((p) => Array.from(new Set([...p, ...words])).sort());
    setTerm("");
  };
  return (
    <div className="space-y-8">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">el sistema aprende tu lenguaje</p>
        <h1 className="mt-2 font-display text-5xl">diccionario personal</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">las palabras que agregues aquí (inventadas, deformadas o propias) nunca se corregirán.</p>
      </header>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <Input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="nuevo término (puedes separar varios con comas)" className="bg-card/60" />
        <Button type="submit">agregar</Button>
      </form>
      <p className="font-mono text-xs text-muted-foreground">{dict.length} términos</p>
      {ready && dict.length === 0 && <p className="text-muted-foreground">todavía no hay términos.</p>}
      <div className="flex flex-wrap gap-2">
        {dict.map((t) => (
          <span key={t} className="flex items-center gap-1 rounded-full border border-primary/40 py-1 pl-3 pr-1 text-sm text-primary">
            {t}
            <button aria-label={`quitar ${t}`} className="rounded-full p-0.5 hover:bg-secondary" onClick={() => setDict((p) => p.filter((x) => x !== t))}><X className="size-3.5" /></button>
          </span>
        ))}
      </div>
    </div>
  );
}
