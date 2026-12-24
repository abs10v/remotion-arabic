import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import { type ReactNode, useEffect, useState } from "react";
import { AbsoluteFill, Composition, continueRender, delayRender, Sequence } from "remotion";
import {
  ArabicCountUp, ArabicText, ArabicTypewriter, ArabicWordReveal, KashidaStretch,
} from "remotion-arabic";

const FONT = "IBM Plex Sans Arabic";
const SCENE = 90;

const Scene = ({ index, label, children }: { index: number; label: string; children: ReactNode }) => (
  <Sequence from={index * SCENE} durationInFrames={SCENE}>
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 110px", textAlign: "center" }}>
      {children}
      <div style={{ position: "absolute", bottom: 60, left: 0, right: 0, fontSize: 30, opacity: 0.55 }}>{label}</div>
    </AbsoluteFill>
  </Sequence>
);

const Demo = () => {
  const [handle] = useState(() => delayRender("Loading Arabic font"));
  useEffect(() => {
    Promise.all([400, 700].map((w) => document.fonts.load(`${w} 80px "${FONT}"`, "سلام Aa1")))
      .then(() => continueRender(handle));
  }, [handle]);
  const big = { fontSize: 84, fontWeight: 700, lineHeight: 1.5 };
  return (
    <AbsoluteFill style={{ background: "#12342f", color: "#f6f1e4", fontFamily: `"${FONT}"` }}>
      <Scene index={0} label="ArabicTypewriter">
        <ArabicTypewriter text="السلام عليكم، استخدم كود SAVE-20 قبل نهاية اليوم" speed={22} style={big} />
      </Scene>
      <Scene index={1} label="ArabicWordReveal">
        <ArabicWordReveal text="وصل جهاز Galaxy S25 Ultra، وعليه خصم 50-70% لفترة محدودة" style={big} />
      </Scene>
      <Scene index={2} label="KashidaStretch">
        <KashidaStretch text="مستمر" max={9} style={{ ...big, fontSize: 190 }} />
      </Scene>
      <Scene index={3} label="ArabicCountUp">
        <ArabicCountUp before="وفّرنا " to={12500} after=" ساعة" style={{ ...big, fontSize: 120 }} />
      </Scene>
      <Scene index={4} label="ArabicText">
        <ArabicText text={"اتصل على +966 50 000 0000\nأو زر example.com/ar (متاح 24/7)"} style={{ ...big, fontSize: 64 }} />
      </Scene>
    </AbsoluteFill>
  );
};

export const Root = () => (
  <Composition id="Demo" component={Demo} width={1280} height={720} fps={30} durationInFrames={SCENE * 5} />
);
