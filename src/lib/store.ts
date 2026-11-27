import { useCallback, useEffect, useState } from "react";

export type Entry = {
  id: string;
  kind: "nota" | "hifa";
  title: string;
  createdAt: string;
  categories: string[];
  tags: string[];
  markdown: string;
  corrections?: number;
  hifas?: number;
  questions?: number;
};

const KEYS = { entries: "noxcuro:entries", dict: "noxcuro:dictionary" } as const;

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

function useStored<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setValue(read(key, fallback));
    setReady(true);
    const onChange = () => setValue(read(key, fallback));
    window.addEventListener(`store:${key}`, onChange);
    return () => window.removeEventListener(`store:${key}`, onChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const update = useCallback(
    (fn: (prev: T) => T) => {
      const next = fn(read(key, fallback));
      localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event(`store:${key}`));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  return [value, update, ready] as const;
}

export const useEntries = () => useStored<Entry[]>(KEYS.entries, []);
export const useDictionary = () => useStored<string[]>(KEYS.dict, []);

export function slugDate() {
  return new Date().toISOString().slice(0, 10);
}

export function frontmatter(f: { title: string; tags: string[]; categories: string[]; connections: string[]; extra?: Record<string, string> }) {
  const q = (s: string) => `"${s.replace(/"/g, '\\"')}"`;
  const lines = [
    "---",
    `title: ${q(f.title)}`,
    `date: ${slugDate()}`,
    `tags:`,
    ...f.tags.map((t) => `  - ${t}`),
    `categories:`,
    ...f.categories.map((c) => `  - ${c}`),
    `connections:`,
    ...f.connections.map((c) => `  - ${q(`[[${c}]]`)}`),
    ...Object.entries(f.extra ?? {}).map(([k, v]) => `${k}: ${v}`),
    "---",
  ];
  return lines.join("\n");
}

export function downloadMd(title: string, md: string) {
  const name = (title || "nota").replace(/[\\/:*?"<>|]/g, "").trim().slice(0, 80) || "nota";
  const url = URL.createObjectURL(new Blob([md], { type: "text/markdown;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}.md`;
  a.click();
  URL.revokeObjectURL(url);
}
