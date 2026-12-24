const MARK = /\p{M}/u;
const LAM = "\u0644";
const ALEFS = new Set(["\u0622", "\u0623", "\u0625", "\u0627", "\u0671"]);
const TATWEEL = "\u0640";
const CONTROL = /^[\u200c-\u200f\u2060\u2066-\u2069]+$/u;

// Letters that join to the letter after them.
const JOINS_NEXT = new Set("بتثجحخسشصضطظعغفقكلمنهيئپچکگی");
const isArabicLetter = (c: string) => /[\u0620-\u063a\u0641-\u064a\u0671-\u06d3]/.test(c);

const baseOf = (unit: string) => [...unit].find((c) => !MARK.test(c)) ?? "";

/**
 * Splits text into the units a typewriter may reveal one by one. Diacritics
 * stay with their letter, lam-alef stays whole because it is a single glyph,
 * and invisible direction controls never take a step of their own.
 */
export const splitTypingUnits = (text: string): string[] => {
  const graphemes = [
    ...new Intl.Segmenter("ar", { granularity: "grapheme" }).segment(text),
  ].map((s) => s.segment);
  const out: string[] = [];
  let pending = "";
  for (const g of graphemes) {
    if (CONTROL.test(g)) {
      // An opening control goes with what follows; others with what came before.
      if (/^[\u2066-\u2068]/.test(g) || out.length === 0) pending += g;
      else out[out.length - 1] += g;
      continue;
    }
    const previous = out[out.length - 1];
    if (!pending && previous && ALEFS.has(baseOf(g)) && baseOf(previous) === LAM && !CONTROL.test(previous.slice(-1))) {
      out[out.length - 1] = previous + g;
    } else {
      out.push(pending + g);
    }
    pending = "";
  }
  if (pending) out.push(pending);
  return out;
};

const stretchWord = (word: string, amount: number): string => {
  const units = splitTypingUnits(word);
  let best = -1;
  let bestScore = -1;
  for (let i = 0; i < units.length - 1; i++) {
    const unit = units[i]!;
    const letters = [...unit].filter((c) => !MARK.test(c));
    const next = baseOf(units[i + 1]!);
    // A lam-alef unit ends in alef, which never joins forward.
    if (letters.length !== 1 || !JOINS_NEXT.has(letters[0]!) || !isArabicLetter(next)) continue;
    // Calligraphic habit: after seen/sad first, otherwise late in the word.
    const score = ("سشصض".includes(letters[0]!) ? 100 : 0) + i;
    if (score > bestScore) {
      bestScore = score;
      best = i;
    }
  }
  if (best < 0) return word;
  units[best] += TATWEEL.repeat(amount);
  return units.join("");
};

/**
 * Lengthens each Arabic word with kashida (tatweel) at one legal joining point.
 * Use it instead of letter-spacing, which tears joined letters apart.
 */
export const kashida = (text: string, amount: number): string => {
  const count = Math.max(0, Math.round(amount));
  if (count === 0) return text;
  return text.replace(/[\u0620-\u065f\u0670-\u06d3]+/g, (w) => stretchWord(w, count));
};
