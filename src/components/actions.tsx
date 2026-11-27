import { Copy, Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { downloadMd } from "@/lib/store";

export function MdActions({ title, markdown }: { title: string; markdown: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        onClick={async () => {
          await navigator.clipboard.writeText(markdown);
          toast.success("markdown copiado");
        }}
      >
        <Copy /> copiar markdown
      </Button>
      <Button variant="outline" onClick={() => downloadMd(title, markdown)}>
        <Download /> descargar .md
      </Button>
    </div>
  );
}

export function Section({ title, children, hint }: { title: string; children: React.ReactNode; hint?: string }) {
  return (
    <section className="rounded-lg border border-border bg-card/60 p-5 backdrop-blur-sm">
      <h3 className="font-display text-xl text-primary">{title}</h3>
      {hint && <p className="mb-3 text-xs text-muted-foreground">{hint}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

export function Chips({ items, tone = "muted" }: { items: string[]; tone?: "muted" | "primary" }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <span key={t} className={tone === "primary" ? "rounded-full border border-primary/40 px-2.5 py-0.5 text-xs text-primary" : "rounded-full bg-secondary px-2.5 py-0.5 text-xs text-secondary-foreground"}>
          {t}
        </span>
      ))}
    </div>
  );
}
