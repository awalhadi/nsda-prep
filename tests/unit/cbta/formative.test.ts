import { describe, expect, it } from "vitest";
import bank from "../../../src/data/cbta/formative.json";
import index from "../../../src/data/cbta/generated/index.json";
import type { FormativeItem } from "../../../src/lib/cbta/formative";

const items = bank as FormativeItem[];
const concepts = new Map((index.concepts as { id: string; cblmPrimary: number }[]).map((c) => [c.id, c]));

describe("formative question bank", () => {
  it("uses every paper position exactly once (37 papers x 25 questions)", () => {
    const positions = items.flatMap((q) => q.refs.map((r) => `${r.paper} Q${r.q}`));
    expect(positions).toHaveLength(925);
    expect(new Set(positions).size).toBe(925);
    expect(new Set(items.flatMap((q) => q.refs.map((r) => r.paper))).size).toBe(37);
  });

  it("has unique ids and valid CBLM numbers", () => {
    expect(new Set(items.map((q) => q.id)).size).toBe(items.length);
    for (const q of items) expect(q.cblm >= 1 && q.cblm <= 12).toBe(true);
  });

  it("has well-formed answers", () => {
    for (const q of items) {
      if (q.kind === "mcq") {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.trim().toLowerCase())).size).toBe(4);
        expect(q.answerIndex >= 0 && q.answerIndex < 4).toBe(true);
      } else {
        expect(q.answerPoints.length).toBeGreaterThan(0);
      }
    }
  });

  it("links to existing concepts, filed under the concept's CBLM", () => {
    for (const q of items) {
      if (!q.concept) continue;
      const c = concepts.get(q.concept);
      expect(c, `${q.id} -> ${q.concept}`).toBeDefined();
      expect(q.cblm).toBe(c!.cblmPrimary);
    }
  });

  it("has no near-duplicate questions (same answer, nearly the same wording)", () => {
    const STOP = new Set("a an the of to in and or is are for on by with what which this that be it as at his her he she does do from".split(" "));
    const toks = (s: string) => new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w)));
    const ans = (q: FormativeItem) => (q.kind === "mcq" ? q.options[q.answerIndex] : q.answerPoints.join(" ")).toLowerCase();
    const sig = items.map((q) => ({ q, t: toks(`${q.scenario ?? ""} ${q.question}`), a: ans(q) }));
    const dups: string[] = [];
    for (let i = 0; i < sig.length; i++)
      for (let j = i + 1; j < sig.length; j++) {
        const A = sig[i], B = sig[j];
        if (A.q.kind !== B.q.kind || A.a !== B.a) continue;
        let inter = 0;
        for (const w of A.t) if (B.t.has(w)) inter++;
        if (inter / (A.t.size + B.t.size - inter || 1) >= 0.8) dups.push(`${A.q.id} ~ ${B.q.id}`);
      }
    expect(dups).toEqual([]);
  });
});
