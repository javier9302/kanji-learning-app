/* Pone en su nivel los kanjis del banco que no están en ninguna lista JLPT
   (regla y motivo en tools/lib/kanji-levels.js).
     node tools/kanji-levels.mjs              informe de todos los niveles (no cambia nada)
     node tools/kanji-levels.mjs N5 N4        informe de los kanjis que hoy están en N5 y N4
     node tools/kanji-levels.mjs --apply N5 N4  los mueve: su línea pasa de bank/n5.js al
                                              archivo de su nivel y se actualiza
                                              BANK.setKanjiLevels en bank/frequency.js
   Después hay que rehacer bank/kanji-info.js (KANJIDIC2_SOURCE=npm node tools/build-kanji.mjs),
   que guarda el nivel de cada kanji.
   Las listas JLPT (las de Tanos) salen del campo jlpt_new de kanji-data
   (github.com/davidluzgouveia/kanji-data, MIT), que se descarga a tools/cache/.
   Un kanji sin jlpt_new pero con nivel del JLPT antiguo (分, 可, 身) es un hueco de la
   fuente: se usa el nivel antiguo (regla 0 de tools/lib/kanji-levels.js).
   El grado escolar también sale de kanji-data: la copia de KANJIDIC2 de
   kanji-info.js no tiene algunos de los kanjis jōyō de 2010 (叱). */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { loadBank, ROOT } = require("./lib/bank.js");
const { download } = require("./lib/cache.js");
const { LEVELS, levelThresholds, outsideLevel, takeKanji, addKanji, updateLevelsLine } = require("./lib/kanji-levels.js");

const DATA_URL = "https://raw.githubusercontent.com/davidluzgouveia/kanji-data/master/kanji.json";

const args = process.argv.slice(2);
const apply = args.includes("--apply");
const only = args.filter((arg) => LEVELS.includes(arg.toUpperCase())).map((arg) => arg.toUpperCase());
const levels = only.length ? only : LEVELS;

const BANK = loadBank();
vm.runInContext(fs.readFileSync(path.join(ROOT, "bank/kanji-info.js"), "utf8"), vm.createContext({ BANK }));
const ref = JSON.parse(fs.readFileSync(await download(DATA_URL, "kanji-data", "kanji.json"), "utf8"));
const official = (c) => ref[c]?.jlpt_new ? `N${ref[c].jlpt_new}` : null;

// El puesto de la palabra más frecuente del banco con cada kanji (en kana no cuentan)
// y el nivel de la más básica, para los que no tienen ninguna en la lista de frecuencia
const best = new Map(), basic = new Map();
for (const word of BANK.words.values()) {
  if (word.kana) continue;
  for (const c of word.kanji) {
    if (!basic.has(c) || LEVELS.indexOf(word.level) < LEVELS.indexOf(basic.get(c))) basic.set(c, word.level);
  }
  const rank = BANK.frequency[word.id];
  if (!rank) continue;
  for (const c of word.kanji) if (!best.has(c) || rank < best.get(c).rank) best.set(c, { rank, word: word.w });
}

const ranks = {};
for (const c of Object.keys(ref)) if (official(c)) (ranks[official(c)] ??= []).push(best.get(c)?.rank);
const thresholds = levelThresholds(ranks);
console.log(`Cortes por la palabra más frecuente: N3 hasta el puesto ${thresholds.N3}, N2 hasta el ${thresholds.N2}; después, N1.`);

const moves = new Map(), review = [];
for (const level of levels) {
  const chars = Object.entries(BANK.kanjiLevels).filter(([, l]) => l === level).map(([c]) => c);
  const outside = chars.filter((c) => official(c) !== level);
  console.log(`\n${level}: ${chars.length} kanjis, ${outside.length} fuera de su lista`);
  for (const c of outside) {
    const info = BANK.kanjiInfo.get(c), word = best.get(c);
    // La copia de KANJIDIC2 de kanji-info.js es anterior a 2010 en algunos: 叱 sale sin grado
    const grade = ref[c]?.grade || info?.grade || 0;
    const oldLevel = ref[c]?.jlpt_old || null;
    const describe = `${c}  palabra ${word ? `${word.word} (n.º ${word.rank})` : `— (la más básica, ${basic.get(c) || "—"})`}, grado ${grade || "—"}` +
      (oldLevel ? `, JLPT antiguo ${oldLevel}` : "");
    if (official(c)) { review.push(`${describe}: la lista lo pone en ${official(c)}`); continue; }
    const target = outsideLevel({ wordRank: word?.rank, wordLevel: basic.get(c), grade, oldLevel, current: level }, thresholds);
    console.log(`  ${describe} -> ${target}${target === level ? " (se queda)" : ""}`);
    if (target !== level) moves.set(c, target);
  }
}
if (review.length) console.log(`\nA revisar a mano (no se mueven):\n  ${review.join("\n  ")}`);

if (!apply) {
  console.log(`\n${moves.size} kanjis cambiarían de nivel. Con --apply se mueven.`);
  process.exit(0);
}

// Cada línea sale de su archivo y entra en el del nivel nuevo
const file = (level) => path.join(ROOT, `bank/${level.toLowerCase()}.js`);
const texts = new Map(LEVELS.map((level) => [level, fs.readFileSync(file(level), "utf8")]));
const lines = new Map();
for (const level of LEVELS) {
  const { text, removed } = takeKanji(texts.get(level), new Set([...moves.keys()].filter((c) => BANK.kanjiLevels[c] === level)));
  texts.set(level, text);
  for (const [c, line] of removed) lines.set(c, line);
}
for (const level of LEVELS) {
  const incoming = [...moves].filter(([c, target]) => target === level && lines.has(c)).map(([c]) => lines.get(c));
  if (incoming.length) texts.set(level, addKanji(texts.get(level), incoming));
}
for (const [level, text] of texts) fs.writeFileSync(file(level), text);
const frequency = path.join(ROOT, "bank/frequency.js");
fs.writeFileSync(frequency, updateLevelsLine(fs.readFileSync(frequency, "utf8"), moves));
console.log(`\n${moves.size} kanjis movidos. Falta: KANJIDIC2_SOURCE=npm node tools/build-kanji.mjs`);
