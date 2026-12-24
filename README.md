# remotion-arabic

Animate Arabic text in [Remotion](https://www.remotion.dev) without breaking letter joining or scrambling mixed Arabic and English.

[اقرأ بالعربية](README.ar.md)

![Demo of all five components](docs/demo.gif)

## Why

Common text animations assume Latin letters. With Arabic:

- A typewriter that adds letters one at a time makes each letter change shape as the next arrives.
- Word-by-word reveals turn "Galaxy S25 Ultra" into "Ultra S25 Galaxy".
- Ranges such as 50-70% flip after an Arabic word.
- `letter-spacing` pulls joined letters apart.

## Install

```bash
npm install https://github.com/abs10v/remotion-arabic/releases/download/v0.1.0/remotion-arabic-0.1.0.tgz
```

Needs `remotion` 4+ and `react` 18+. Load an Arabic font yourself, for example with `@remotion/google-fonts`.

## Use

```tsx
import { ArabicTypewriter } from "remotion-arabic";

export const Title = () => (
  <ArabicTypewriter
    text="استخدم كود SAVE-20 قبل نهاية اليوم"
    speed={18}
    style={{ fontSize: 80, fontFamily: "IBM Plex Sans Arabic" }}
  />
);
```

| Component | What it does | Main props |
| --- | --- | --- |
| `ArabicText` | Static text, mixed content in order | `text` |
| `ArabicTypewriter` | Types with stable letter shapes and lines | `text`, `speed`, `delay` |
| `ArabicWordReveal` | Brings words in, in reading order | `text`, `stagger`, `delay`, `wordStyle` |
| `KashidaStretch` | Stretches words with tatweel | `text`, `max`, `delay`, `durationInFrames` |
| `ArabicCountUp` | Counts inside a sentence | `to`, `from`, `before`, `after`, `decimals` |

All accept `style`, `className` and `digits` (`"latin"` or `"arabic"`).

The helpers behind them have no React in their signatures: `isolateLtr`, `splitLtrRuns`, `splitTypingUnits`, `kashida`, `groupWords`, `toArabicDigits`, `toLatinDigits`, `formatNumber`.

## Limits

- `letterSpacing` in `style` is always reset to 0. Use `KashidaStretch`.
- Kashida length moves in whole tatweel characters, and its look depends on the font.
- The typewriter has no cursor, because an element between two joined letters would separate them.
- Tested with Arabic. Persian and Urdu letters are only partly covered.

For captions, see [`remotion-captions-kit`](https://www.npmjs.com/package/remotion-captions-kit) or [`arabic-captions`](https://www.npmjs.com/package/arabic-captions).

## License

MIT. Remotion has [its own license](https://www.remotion.dev/license), which some companies must pay for. This is an independent project, not affiliated with Remotion.
