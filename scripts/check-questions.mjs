// Data quality check for the question bank. Run: npm run check:data
// Fails on: duplicate ids, bad answerIndex, duplicate options, CBT&A items without cblm/refs,
// a paper question used twice, near-duplicate CBT&A questions, and manifest counts that don't match.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const DATA = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "data");
const read = (f) => JSON.parse(readFileSync(join(DATA, f), "utf8"));
const errors = [];
const err = (m) => errors.push(m);

// ---- web-design modules (manifest)
const manifest = read("manifest.json");
const all = [];
for (const m of manifest) {
  const items = read(`${m.id}.json`);
  if (items.length !== m.count) err(`manifest ${m.id}: count ${m.count} but file has ${items.length}`);
  all.push(...items);
}

// ---- CBT&A bank
const bank = read("cbta/bank.json");
const cbta = [...bank.mcq, ...bank.cards];
all.push(...cbta);

const ids = new Map();
for (const q of all) ids.set(q.id, (ids.get(q.id) ?? 0) + 1);
for (const [id, n] of ids) if (n > 1) err(`duplicate id ${id} (x${n})`);

for (const q of all) {
  if (q.type === "mcq") {
    if (!(q.answerIndex >= 0 && q.answerIndex < q.options.length)) err(`${q.id}: answerIndex out of range`);
    const norm = q.options.map((o) => o.trim()); // case-sensitive: code options like <!DOCTYPE HTML5> vs html5 differ
    if (new Set(norm).size !== norm.length) err(`${q.id}: duplicate options`);
  }
}

const CBLMS = Array.from({ length: 11 }, (_, i) => String(i + 1).padStart(2, "0"));
const usedRefs = new Map();
for (const q of cbta) {
  if (!CBLMS.includes(q.cblm)) err(`${q.id}: missing/invalid cblm`);
  if (!q.refs?.length) err(`${q.id}: missing refs`);
  if (q.type === "mcq" && q.options.length !== 4) err(`${q.id}: expected 4 options`);
  if (q.type === "card" && !q.answerPoints?.length) err(`${q.id}: missing answerPoints`);
  for (const r of q.refs ?? []) {
    const k = `${r.paper} Q${r.q}`;
    if (usedRefs.has(k)) err(`${k} is used by both ${usedRefs.get(k)} and ${q.id}`);
    usedRefs.set(k, q.id);
  }
}

// near-duplicate guard: same type, same answer, scenario+question token overlap >= 0.8
const STOP = new Set("a an the of to in and or is are for on by with what which this that be it as at his her he she does do from".split(" "));
const toks = (s) => new Set((s ?? "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w)));
const ans = (q) => (q.type === "mcq" ? q.options[q.answerIndex] : q.answerPoints.join(" ")).toLowerCase().trim();
const sigs = cbta.map((q) => ({ q, t: toks(`${q.scenario ?? ""} ${q.question}`), a: ans(q) }));
for (let i = 0; i < sigs.length; i++) {
  for (let j = i + 1; j < sigs.length; j++) {
    const A = sigs[i], B = sigs[j];
    if (A.q.type !== B.q.type) continue;
    let inter = 0;
    for (const w of A.t) if (B.t.has(w)) inter++;
    const jac = inter / (A.t.size + B.t.size - inter || 1);
    if (jac >= 0.8 && A.a === B.a) err(`near-duplicate: ${A.q.id} ~ ${B.q.id} (${jac.toFixed(2)})`);
  }
}

// ---- summary
const per = {};
for (const q of cbta) {
  per[q.cblm] ??= { mcq: 0, card: 0 };
  per[q.cblm][q.type]++;
}
console.log(`Web-design items: ${all.length - cbta.length}`);
console.log(`CBT&A items: ${cbta.length} (${bank.mcq.length} MCQ, ${bank.cards.length} short answer), from ${usedRefs.size} paper questions`);
for (const c of CBLMS) if (per[c]) console.log(`  CBLM ${c}: ${per[c].mcq} MCQ, ${per[c].card} short`);

if (errors.length) {
  console.error(`\n${errors.length} problem(s):`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
console.log("\nAll checks passed.");
