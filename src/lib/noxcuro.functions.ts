import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { applySafeCorrections, askJson, CATEGORIES } from "./noxcuro.server";

const str = { type: "string" };
const arr = (items: object) => ({ type: "array", items });
const obj = (properties: Record<string, object>) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });

export const processNote = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ text: z.string().min(1).max(20000), dictionary: z.array(z.string().max(80)).max(2000) }).parse(d))
  .handler(async ({ data }) => {
    type R = { title: string; corrections: Array<{ original: string; corrected: string }>; categories: string[]; tags: string[]; connections: string[] };
    const r = await askJson<R>(
      `eres el corrector de noxcuro. regla de oro: nunca cambies, sustituyas, elimines, agregues ni reordenes palabras. solo detectas palabras con faltas de ortografía o acentuación y devuelves la palabra original y su forma corregida, en minúsculas. no corrijas estilo, gramática ni puntuación. si una palabra es ambigua (si/sí, mas/más, tu/tú, aun/aún, el/él, se/sé, de/dé, solo) corrígela solo si el contexto es inequívoco. respeta estos términos del diccionario personal, nunca los corrijas: ${data.dictionary.join(", ") || "(ninguno)"}.
además: clasifica el texto en una o más de estas categorías: ${CATEGORIES.join(", ")}. propone un título breve en minúsculas tomado del propio texto, de 3 a 8 tags en minúsculas sin espacios (usa guiones), y de 3 a 6 conexiones semánticas sugeridas (nombres de notas posibles de obsidian, sin corchetes, en minúsculas).`,
      data.text,
      "nota",
      obj({ title: str, corrections: arr(obj({ original: str, corrected: str })), categories: arr({ type: "string", enum: [...CATEGORIES] }), tags: arr(str), connections: arr(str) }),
    );
    const segments = applySafeCorrections(data.text, r.corrections, data.dictionary);
    return {
      title: r.title.toLowerCase(),
      segments,
      categories: r.categories,
      tags: r.tags.map((t) => t.toLowerCase().replace(/\s+/g, "-").replace(/^#/, "")),
      connections: r.connections.map((c) => c.toLowerCase()),
    };
  });

export const distillConversation = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ text: z.string().min(1).max(60000) }).parse(d))
  .handler(async ({ data }) => {
    type R = {
      title: string;
      summary: string;
      hifas: Array<{ chain: string[]; question: string }>;
      questions: string[];
      concepts: Array<{ term: string; definition: string }>;
      epistemic: { backed: string[]; hypotheses: string[]; associations: string[]; metaphors: string[] };
      categories: string[];
      tags: string[];
    };
    return askJson<R>(
      `eres el destilador de hifas de noxcuro, dentro del marco "pensamiento limino marginal" (habitar la incertidumbre). recibes conversaciones o textos revueltos. extrae, siempre en minúsculas y en español, conservando las palabras del autor cuando sea posible:
- hifas de pensamiento: cadenas de ramificación conceptual (concepto a → b → c) que aparecen en el recorrido, cada una cerrando con una pregunta abierta.
- preguntas nucleares / preguntas-semilla abiertas que surgieron.
- conceptos y términos para glosario con una definición breve según el uso en el texto.
- fricción epistémica: separa afirmaciones en conocimiento respaldado, hipótesis de trabajo, asociaciones exploratorias y metáforas/ficciones. deja vacías las que no apliquen.
- un título breve, un resumen de 2-3 líneas, categorías entre: ${CATEGORIES.join(", ")}, y de 3 a 8 tags sin espacios (con guiones).
no inventes contenido que no esté en el texto.`,
      data.text,
      "destilado",
      obj({
        title: str,
        summary: str,
        hifas: arr(obj({ chain: arr(str), question: str })),
        questions: arr(str),
        concepts: arr(obj({ term: str, definition: str })),
        epistemic: obj({ backed: arr(str), hypotheses: arr(str), associations: arr(str), metaphors: arr(str) }),
        categories: arr({ type: "string", enum: [...CATEGORIES] }),
        tags: arr(str),
      }),
    );
  });
