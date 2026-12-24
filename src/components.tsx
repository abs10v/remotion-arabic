import { Fragment, type CSSProperties, type ReactNode } from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { isolateLtr } from "./bidi.js";
import { type Digits, formatNumber, toArabicDigits, toLatinDigits } from "./digits.js";
import { kashida, splitTypingUnits } from "./shaping.js";
import { groupWords, type WordPart } from "./words.js";

export type BaseProps = {
  /** Convert every digit in the text. Left alone by default. */
  digits?: Digits;
  style?: CSSProperties;
  className?: string;
};
export type TextProps = BaseProps & { text: string };

const applyDigits = (text: string, digits?: Digits) =>
  digits === "arabic" ? toArabicDigits(text) : digits === "latin" ? toLatinDigits(text) : text;

const Box = ({ style, className, children }: Omit<BaseProps, "digits"> & { children: ReactNode }) => (
  // letterSpacing 0 comes last on purpose: any other value disconnects Arabic letters.
  <div dir="rtl" lang="ar" className={className} style={{ whiteSpace: "pre-wrap", ...style, letterSpacing: 0 }}>
    {children}
  </div>
);

/** Static text with codes, prices, URLs and English names kept in order. */
export const ArabicText = ({ text, digits, ...box }: TextProps) => (
  <Box {...box}>{isolateLtr(applyDigits(text, digits))}</Box>
);

export type ArabicTypewriterProps = TextProps & {
  /** Letters revealed per second. */
  speed?: number;
  /** Frames to wait before typing. */
  delay?: number;
};

/**
 * Typewriter that lays out the full text from the first frame and only hides
 * the rest, so letters never change shape and lines never jump.
 */
export const ArabicTypewriter = ({ text, digits, speed = 14, delay = 0, ...box }: ArabicTypewriterProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const units = splitTypingUnits(isolateLtr(applyDigits(text, digits)));
  const shown = Math.min(units.length, Math.max(0, Math.floor(((frame - delay) / fps) * speed)));
  return (
    <Box {...box}>
      <span>{units.slice(0, shown).join("")}</span>
      <span style={{ visibility: "hidden" }}>{units.slice(shown).join("")}</span>
    </Box>
  );
};

export type ArabicWordRevealProps = TextProps & {
  /** Frames between one word and the next. */
  stagger?: number;
  delay?: number;
  /** Override the look of a word. progress goes from 0 to 1. */
  wordStyle?: (progress: number, index: number) => CSSProperties;
};

const riseIn = (progress: number): CSSProperties => ({
  opacity: Math.min(1, progress),
  transform: `translateY(${(1 - progress) * 0.6}em)`,
});

/** Brings words in one by one, in reading order. */
export const ArabicWordReveal = ({
  text, digits, stagger = 4, delay = 0, wordStyle = riseIn, ...box
}: ArabicWordRevealProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const word = (part: WordPart, key: number) => {
    if (/^\s+$/.test(part.text)) return <Fragment key={key}>{part.text}</Fragment>;
    const progress = spring({ frame: frame - delay - part.index * stagger, fps, config: { damping: 200 } });
    return (
      <span key={key} style={{ display: "inline-block", ...wordStyle(progress, part.index) }}>
        {part.text}
      </span>
    );
  };
  return (
    <Box {...box}>
      {groupWords(applyDigits(text, digits)).map((group, g) => {
        const phrase = group.parts.some((p) => /^\s+$/.test(p.text));
        const runs: { type: WordPart["type"]; parts: WordPart[] }[] = [];
        for (const part of group.parts) {
          const run = runs[runs.length - 1];
          if (run?.type === part.type) run.parts.push(part);
          else runs.push({ type: part.type, parts: [part] });
        }
        return (
          <Fragment key={g}>
            <span style={{ whiteSpace: phrase ? undefined : "nowrap" }}>
              {runs.map((run, r) =>
                run.type === "ltr" ? (
                  <bdi key={r} dir="ltr">{run.parts.map(word)}</bdi>
                ) : (
                  <Fragment key={r}>{run.parts.map(word)}</Fragment>
                ),
              )}
            </span>
            {group.spaceAfter}
          </Fragment>
        );
      })}
    </Box>
  );
};

export type KashidaStretchProps = TextProps & {
  /** Largest number of tatweel characters added to each word. */
  max?: number;
  delay?: number;
  durationInFrames?: number;
};

/** Stretches words with kashida, the Arabic answer to animated letter-spacing. */
export const KashidaStretch = ({
  text, digits, max = 6, delay = 0, durationInFrames = 30, ...box
}: KashidaStretchProps) => {
  const amount = interpolate(useCurrentFrame(), [delay, delay + durationInFrames], [0, max], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return <Box {...box}>{isolateLtr(kashida(applyDigits(text, digits), amount))}</Box>;
};

export type ArabicCountUpProps = BaseProps & {
  to: number;
  from?: number;
  decimals?: number;
  /** Text before the number, in reading order. */
  before?: string;
  /** Text after the number, in reading order. */
  after?: string;
  delay?: number;
  durationInFrames?: number;
};

/** Counts to a number inside an Arabic sentence. */
export const ArabicCountUp = ({
  to, from = 0, decimals = 0, before = "", after = "", digits = "latin", delay = 0, durationInFrames = 45, ...box
}: ArabicCountUpProps) => {
  const value = interpolate(useCurrentFrame(), [delay, delay + durationInFrames], [from, to], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <Box {...box} style={{ fontVariantNumeric: "tabular-nums", ...box.style }}>
      {isolateLtr(before + formatNumber(value, digits, decimals) + after)}
    </Box>
  );
};
