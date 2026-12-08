const test = require("node:test");
const assert = require("node:assert/strict");
const { loadBank } = require("../tools/lib/bank.js");
const { levelThresholds, outsideLevel, takeKanji, addKanji, updateLevelsLine } = require("../tools/lib/kanji-levels.js");

test("levelThresholds: punto medio entre las medianas de N3, N2 y N1", () => {
  assert.deepEqual(levelThresholds({ N3: [100, 200, 300], N2: [400, 500, 600], N1: [900, 1000, 1100, undefined] }), { N3: 350, N2: 750 });
  assert.throws(() => levelThresholds({ N3: [1], N2: [] }));
});

test("outsideLevel: fuera de la jōyō es N1; si no, por su palabra más frecuente y nunca por debajo de N3", () => {
  const cuts = { N3: 1464, N2: 2677 };
  assert.equal(outsideLevel({ wordRank: 329, grade: 8 }, cuts), "N3");   // 誰: だれ es frecuentísima, pero no es de principiante
  assert.equal(outsideLevel({ wordRank: 1839, grade: 8 }, cuts), "N2");  // 頃
  assert.equal(outsideLevel({ wordRank: 5814, grade: 8 }, cuts), "N1");  // 喉
  assert.equal(outsideLevel({ wordRank: 0, grade: 8 }, cuts), "N1");     // sin palabra en la lista de frecuencia ni nivel
  assert.equal(outsideLevel({ wordRank: 0, wordLevel: "N3", grade: 8 }, cuts), "N3"); // 膝: ひざ es de N3
  assert.equal(outsideLevel({ wordRank: 0, wordLevel: "N5", grade: 8 }, cuts), "N3"); // nunca por debajo de N3
  assert.equal(outsideLevel({ wordRank: 1932, grade: 0 }, cuts), "N1");  // 醤: no es jōyō
  assert.equal(outsideLevel({ wordRank: 1741, grade: 9 }, cuts), "N1");  // 濡: solo para nombres
});

test("outsideLevel: el nivel del JLPT antiguo tapa los huecos de la fuente", () => {
  const cuts = { N3: 1464, N2: 2677 };
  assert.equal(outsideLevel({ wordRank: 25, grade: 2, oldLevel: 4, current: "N3" }, cuts), "N5");  // 分
  assert.equal(outsideLevel({ wordRank: 1544, grade: 3, oldLevel: 2, current: "N3" }, cuts), "N3"); // 身 se queda
  assert.equal(outsideLevel({ wordRank: 359, grade: 8, oldLevel: 1, current: "N1" }, cuts), "N1"); // 丈 se queda
  assert.equal(outsideLevel({ wordRank: 1750, grade: 8, oldLevel: 1, current: "N3" }, cuts), "N2"); // 粧: no encaja, por la regla
});

test("takeKanji y addKanji mueven una línea sin romper las comas", () => {
  const file = (lines) => `BANK.add("N5", {\n  words: [\n  ],\n  kanji: [\n${lines.join(",\n")}\n  ]\n});\n`;
  const a = file([`    ["一",["one"]]`, `    ["誰",["who"]]`]);
  const b = file([`    ["捲",["roll"]]`]);
  const { text, removed } = takeKanji(a, new Set(["誰"]));
  assert.equal(text, file([`    ["一",["one"]]`]));
  assert.equal(addKanji(b, [...removed.values()]), file([`    ["捲",["roll"]]`, `    ["誰",["who"]]`]));
  assert.equal(addKanji(b, [`    ["捲",["roll"]]`]), b); // ya estaba
});

test("updateLevelsLine cambia el nivel en BANK.setKanjiLevels", () => {
  const line = `BANK.setKanjiLevels({"N5":"一誰","N3":"捲"});`;
  assert.equal(updateLevelsLine(line, new Map([["誰", "N3"]])), `BANK.setKanjiLevels({"N5":"一","N3":"捲誰"});`);
});

test("N5 y N4 tienen solo los kanjis de sus listas (más 分, del JLPT antiguo)", () => {
  const BANK = loadBank();
  const of = (level) => [...BANK.kanji.values()].filter((k) => k.level === level).map((k) => k.c);
  assert.equal(of("N5").length, 80);
  assert.ok(of("N5").includes("分"));
  assert.equal(of("N4").length, 166);
  for (const c of "飴鍵誰箸椅醤鹸貼嘘喉噛痩坊匂挨拶噌凄叱濡頃") {
    assert.ok(!["N5", "N4"].includes(BANK.kanjiLevel(c)), c);
    assert.equal(BANK.kanji.get(c).level, BANK.kanjiLevels[c], c); // el archivo y BANK.setKanjiLevels coinciden
  }
});

test("el archivo de cada kanji y BANK.setKanjiLevels dicen el mismo nivel", () => {
  const BANK = loadBank();
  for (const k of BANK.kanji.values()) assert.equal(BANK.kanjiLevels[k.c], k.level, k.c);
});
