import { splitLtrRuns } from "./bidi.js";

export type WordPart = { type: "text" | "ltr"; text: string; index: number };
/** Parts with no space between them, or one left-to-right phrase. */
export type WordGroup = { parts: WordPart[]; spaceAfter: string };

/**
 * Groups text for word-by-word animation. A left-to-right phrase stays in one
 * group: when its words are laid out as separate boxes in a right-to-left
 * line, "Galaxy S25 Ultra" shows up as "Ultra S25 Galaxy".
 */
export const groupWords = (text: string): WordGroup[] => {
  const groups: WordGroup[] = [];
  let current: WordPart[] = [];
  let index = -1;
  const close = (space: string) => {
    if (current.length) groups.push({ parts: current, spaceAfter: space });
    else if (groups.length) groups[groups.length - 1]!.spaceAfter += space;
    current = [];
  };
  for (const segment of splitLtrRuns(text)) {
    for (const piece of segment.text.split(/(\s+)/)) {
      if (!piece) continue;
      if (/^\s+$/.test(piece)) {
        if (segment.type === "ltr") current.push({ type: "ltr", text: piece, index });
        else close(piece);
        continue;
      }
      // Attached pieces such as "SAVE20،" move together.
      const attached = current.length > 0 && !/^\s+$/.test(current[current.length - 1]!.text);
      if (!attached) index++;
      current.push({ type: segment.type, text: piece, index });
    }
  }
  close("");
  return groups;
};
