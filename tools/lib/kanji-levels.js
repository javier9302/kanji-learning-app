/* El nivel de los kanjis del banco que no están en ninguna lista JLPT (tools/kanji-levels.mjs).

   Las listas oficiosas de kanjis por nivel (las de Tanos, las que usa todo el
   mundo) son de antes de 2010 y no traen, por ejemplo, 誰, 鍵 o 頃, que entraron
   en la lista jōyō ese año. Al montar el banco, cada kanji que faltaba en ellas
   se quedó con el nivel de la primera palabra que lo usa: 醤 y 鹸 eran «N5» por
   醤油 y 石鹸, y 嘘 o 挨拶 «N4». Con ese nivel el estudiante de N5 los tenía que
   demostrar y escribir, y le salían palabras con ellos (kanjiGate).

   La regla, de más a menos fuerte:
     0. Si la fuente no le da nivel nuevo pero sí del JLPT antiguo (de 4 niveles), es
        un hueco de la fuente, no un kanji raro: el antiguo 4 es N5 y el 3 es N4 (分,
        de 分かる, estaba en N3); con el 2 vale N3 o N2 y con el 1, N1: si su nivel ya
        es uno de esos se queda (可, 無, 的, 身), y si no sigue la regla.
     1. Fuera de la lista jōyō (grado escolar 9-10 o sin grado: 醤, 鹸, 嘘, 噌) -> N1.
     2. Por la frecuencia de la palabra más usada del banco que lo lleva, comparada
        con la de los kanjis de las listas: hasta el punto medio entre la mediana
        de N3 y la de N2 es N3, hasta el punto medio entre N2 y N1 es N2, y si no N1.
        Si ninguna palabra suya está en la lista de frecuencia, el nivel de la más
        básica que lo lleva (膝: ひざ es vocabulario de N3).
     3. Nunca por debajo de N3: lo que no está en las listas de N5 y N4 no es
        de principiante, aunque una palabra suya sea frecuente (誰 だれ -> N3).
   La frecuencia en prensa de KANJIDIC2 no sirve aquí: pone 誰 y 頃 a la altura de
   los kanjis más raros de N1, cuando だれ y ころ se usan a diario. */

const LEVELS = ["N5", "N4", "N3", "N2", "N1"];
const FLOOR = "N3";

const median = (values) => {
  const sorted = values.filter(Boolean).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

/* Los cortes, a partir de los kanjis de las listas: ranks = { N3: [puestos], N2: […], N1: […] }
   (el puesto de la palabra más frecuente de cada kanji). Devuelve { N3, N2 }: el puesto
   más alto que todavía es de ese nivel. */
function levelThresholds(ranks) {
  const m3 = median(ranks.N3 || []), m2 = median(ranks.N2 || []), m1 = median(ranks.N1 || []);
  if (!m3 || !m2 || !m1) throw new Error("Faltan kanjis de las listas para calcular los cortes");
  return { N3: Math.round((m3 + m2) / 2), N2: Math.round((m2 + m1) / 2) };
}

/* Qué niveles nuevos corresponden a cada nivel del JLPT antiguo */
const OLD_LEVELS = { 4: ["N5"], 3: ["N4"], 2: ["N3", "N2"], 1: ["N1"] };

/* El nivel de un kanji que no está en las listas.
     wordRank   puesto de su palabra más frecuente del banco (0 o null: ninguna en la lista)
     wordLevel  nivel de la palabra más básica del banco que lo lleva
     grade      grado escolar de KANJIDIC2 (1-6 primaria, 8 secundaria: jōyō; 9-10 nombres)
     oldLevel   nivel del JLPT antiguo (1-4), si lo tiene
     current    su nivel en el banco ahora */
function outsideLevel({ wordRank, wordLevel, grade, oldLevel, current }, thresholds) {
  const old = OLD_LEVELS[oldLevel];
  if (old && oldLevel >= 3) return old[0];
  if (old?.includes(current)) return current;
  if (!(grade >= 1 && grade <= 8)) return "N1";
  let level = "N1";
  if (wordRank && wordRank <= thresholds.N3) level = "N3";
  else if (wordRank && wordRank <= thresholds.N2) level = "N2";
  else if (!wordRank && LEVELS.includes(wordLevel)) level = wordLevel;
  return LEVELS.indexOf(level) < LEVELS.indexOf(FLOOR) ? FLOOR : level;
}

/* ---------- Mover un kanji de un archivo del banco a otro ----------
   bank/<nivel>.js termina en «kanji: [» con una entrada por línea y «]» sin coma en
   la última. Se trabaja sobre el texto para no reescribir el archivo entero. */

function kanjiBlock(text) {
  const start = text.lastIndexOf("\n  kanji: [\n");
  const end = text.indexOf("\n  ]\n", start);
  if (start < 0 || end < 0) throw new Error("No se encuentra la lista de kanjis");
  const head = text.slice(0, start + "\n  kanji: [\n".length);
  const lines = text.slice(head.length, end).split("\n").map((line) => line.replace(/,\s*$/, ""));
  return { head, lines, tail: text.slice(end) };
}
const joinBlock = ({ head, lines, tail }) => head + lines.map((line, i) => i < lines.length - 1 ? `${line},` : line).join("\n") + tail;
const charOf = (line) => JSON.parse(line.trim())[0];

/* Saca de un archivo las líneas de esos kanjis: { text, removed: Map c -> línea } */
function takeKanji(text, chars) {
  const block = kanjiBlock(text), removed = new Map();
  block.lines = block.lines.filter((line) => {
    const c = charOf(line);
    if (!chars.has(c)) return true;
    removed.set(c, line);
    return false;
  });
  return { text: joinBlock(block), removed };
}

/* Añade líneas al final de la lista de kanjis de un archivo */
function addKanji(text, lines) {
  const block = kanjiBlock(text);
  const present = new Set(block.lines.map(charOf));
  block.lines.push(...lines.filter((line) => !present.has(charOf(line))));
  return joinBlock(block);
}

/* La línea BANK.setKanjiLevels({...}) de bank/frequency.js con los niveles nuevos.
   moves: Map c -> nivel. Cada kanji movido va al final de su nivel nuevo. */
function updateLevelsLine(text, moves) {
  const match = text.match(/BANK\.setKanjiLevels\((\{.*\})\);?/);
  if (!match) throw new Error("No se encuentra BANK.setKanjiLevels en bank/frequency.js");
  const byLevel = JSON.parse(match[1]);
  for (const level of Object.keys(byLevel)) byLevel[level] = [...byLevel[level]].filter((c) => !moves.has(c)).join("");
  for (const [c, level] of moves) byLevel[level] = (byLevel[level] || "") + c;
  return text.replace(match[1], JSON.stringify(byLevel));
}

module.exports = { LEVELS, FLOOR, median, levelThresholds, outsideLevel, takeKanji, addKanji, updateLevelsLine };
