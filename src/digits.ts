export type Digits = "latin" | "arabic";

/** 0-9 to ٠-٩ */
export const toArabicDigits = (text: string): string =>
  text.replace(/[0-9]/g, (d) => String.fromCharCode(0x0660 + Number(d)));

/** ٠-٩ and ۰-۹ to 0-9 */
export const toLatinDigits = (text: string): string =>
  text.replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 0xf));

export const formatNumber = (value: number, digits: Digits = "latin", decimals = 0): string =>
  new Intl.NumberFormat(digits === "arabic" ? "ar-u-nu-arab" : "en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
