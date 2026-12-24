const LRI = "\u2066";
const PDI = "\u2069";

export type Segment = { type: "text" | "ltr"; text: string };

// One left-to-right token: a word, code, handle, URL, price, phone or range.
// + and - only count as a sign when they do not follow a letter or digit.
const TOKEN =
  "(?:[@#$€£]|(?<![\\p{L}\\p{N}])[+\\-])?[\\p{Script=Latin}0-9](?:[._:/\\-'’&@+=?%#,]*[\\p{Script=Latin}0-9])*[%+]*";
const LTR_RUN = new RegExp(`${TOKEN}(?:[ \\u00a0]+${TOKEN})*`, "gu");
const HAS_LATIN = /\p{Script=Latin}/u;

/**
 * Splits text into plain parts and left-to-right runs. Neighbouring tokens
 * form one run when it holds a Latin word ("Galaxy S25 Ultra") or starts with
 * a plus sign ("+966 50 123 4567"). Unrelated numbers stay separate.
 */
export const splitLtrRuns = (text: string): Segment[] => {
  const out: Segment[] = [];
  const push = (type: Segment["type"], value: string) => {
    if (value) out.push({ type, text: value });
  };
  let last = 0;
  for (const match of text.matchAll(LTR_RUN)) {
    push("text", text.slice(last, match.index));
    const run = match[0];
    if (HAS_LATIN.test(run) || run.startsWith("+")) {
      push("ltr", run);
    } else {
      for (const part of run.split(/([ \u00a0]+)/)) {
        push(/^[ \u00a0]*$/.test(part) ? "text" : "ltr", part);
      }
    }
    last = match.index + run.length;
  }
  push("text", text.slice(last));
  return out;
};

// A phone number should not break across two lines.
const keepPhoneWhole = (run: string) => (run.startsWith("+") ? run.replace(/ /g, "\u00a0") : run);

/** Wraps every left-to-right run in invisible Unicode isolates. */
export const isolateLtr = (text: string): string =>
  splitLtrRuns(text.replace(/[\u2066-\u2069]/g, ""))
    .map((s) => (s.type === "ltr" ? LRI + keepPhoneWhole(s.text) + PDI : s.text))
    .join("");
