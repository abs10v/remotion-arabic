import { describe, expect, it } from "vitest";
import {
  formatNumber, groupWords, isolateLtr, kashida, splitLtrRuns, splitTypingUnits, toArabicDigits, toLatinDigits,
} from "../src/index.js";

const ltr = (t: string) => splitLtrRuns(t).filter((s) => s.type === "ltr").map((s) => s.text);

describe("splitLtrRuns", () => {
  it.each([
    ["استخدم كود SAVE-20 الآن", ["SAVE-20"]],
    ["جهاز Galaxy S25 Ultra وصل", ["Galaxy S25 Ultra"]],
    ["خصم 50-70% اليوم", ["50-70%"]],
    ["اتصل +966 50 123 4567.", ["+966 50 123 4567"]],
    ["زوروا example.com/ar، الآن", ["example.com/ar"]],
    ["بين 2025 2026", ["2025", "2026"]],
    ["حساب @my_shop!", ["@my_shop"]],
    ["لغة C++ سهلة", ["C++"]],
    ["نص عربي #خصم", []],
  ])("%s", (text, expected) => expect(ltr(text)).toEqual(expected));

  it("never loses a character", () => {
    const t = "كود:SAVE20، خصم -20% (iPhone 17) ذهب-20";
    expect(splitLtrRuns(t).map((s) => s.text).join("")).toBe(t);
  });
  it("keeps a phone number on one line", () =>
    expect(isolateLtr("اتصل +966 50 1")).toBe("اتصل \u2066+966\u00a050\u00a01\u2069"));
  it("isolating twice changes nothing", () => {
    const once = isolateLtr("كود SAVE20 الآن");
    expect(isolateLtr(once)).toBe(once);
  });
});

describe("splitTypingUnits", () => {
  it("keeps lam-alef whole", () => expect(splitTypingUnits("سلام")).toEqual(["س", "لا", "م"]));
  it("keeps lam-alef whole with diacritics", () => expect(splitTypingUnits("لَا")).toEqual(["لَا"]));
  it("keeps diacritics with their letter", () => expect(splitTypingUnits("مَرَّ")).toEqual(["مَ", "رَّ"]));
  it("gives direction controls no step", () => {
    const units = splitTypingUnits(isolateLtr("كود AB."));
    expect(units).toHaveLength(7);
    expect(units.join("")).toBe(isolateLtr("كود AB."));
  });
});

describe("kashida", () => {
  it("stretches at a joining point", () => expect(kashida("محمد", 2)).toBe("محمــد"));
  it("prefers seen", () => expect(kashida("مستمر", 1)).toBe("مسـتمر"));
  it("skips words that cannot join", () => expect(kashida("دار", 3)).toBe("دار"));
  it("never splits lam-alef", () => expect(kashida("لا", 3)).toBe("لا"));
  it("leaves English alone", () => expect(kashida("SAVE20", 3)).toBe("SAVE20"));
});

describe("groupWords", () => {
  it("keeps an English phrase in one group", () => {
    const groups = groupWords("جهاز Galaxy S25 Ultra، وصل");
    expect(groups).toHaveLength(3);
    expect(groups[1]!.parts.map((p) => [p.text, p.index])).toEqual([
      ["Galaxy", 1], [" ", 1], ["S25", 2], [" ", 2], ["Ultra", 3], ["،", 3],
    ]);
    expect(groups[2]!.parts[0]!.index).toBe(4);
  });
  it("never loses a character", () => {
    const t = " خصم 20%، كود SAVE20 ";
    expect(groupWords(t).map((g) => g.parts.map((p) => p.text).join("") + g.spaceAfter).join("")).toBe(t.trimStart());
  });
});

describe("digits", () => {
  it("converts both ways", () => {
    expect(toArabicDigits("2026")).toBe("٢٠٢٦");
    expect(toLatinDigits("٢٠٢٦ ۴")).toBe("2026 4");
  });
  it("formats", () => {
    expect(formatNumber(1234.5, "latin", 1)).toBe("1,234.5");
    expect(formatNumber(1234, "arabic")).toBe("١٬٢٣٤");
  });
});
