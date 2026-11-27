import { describe, expect, it } from "vitest";
import { applySafeCorrections } from "@/lib/noxcuro.server";

const join = (s: Array<{ text: string }>) => s.map((x) => x.text).join("");

describe("regla de oro", () => {
  it("corrige acentos y pasa todo a minúsculas", () => {
    expect(join(applySafeCorrections("Tambien el Metodo", [{ original: "tambien", corrected: "también" }, { original: "metodo", corrected: "método" }], []))).toBe("también el método");
  });
  it("nunca sustituye una palabra por otra distinta", () => {
    expect(join(applySafeCorrections("el oso camina", [{ original: "oso", corrected: "perro" }], []))).toBe("el oso camina");
  });
  it("nunca agrega palabras", () => {
    expect(join(applySafeCorrections("hola mundo", [{ original: "hola", corrected: "hola querido" }], []))).toBe("hola mundo");
  });
  it("respeta el diccionario personal", () => {
    expect(join(applySafeCorrections("la hifanía", [{ original: "hifanía", corrected: "sinfonía" }, { original: "hifania", corrected: "hifanía" }], ["hifanía"]))).toBe("la hifanía");
  });
});
