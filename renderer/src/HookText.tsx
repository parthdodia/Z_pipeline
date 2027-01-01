import { Fragment } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CREAM, GOLD, flat, hookRows } from "./lettering";
import type { Theme } from "./types";

/**
 * Pipeline v3.1 (owner, 2026-12-16; docs/prd-retention-v3.1.md): the screen hook. 3-6 words on the first frame, a
 * paradox, not the title, readable muted at arm's length. It is already on at frame 0 (the first frame is the cover),
 * holds for HOOK_TEXT_SEC and fades out; the word captions start after it (Captions.tsx), and the first scene's
 * label waits for it too (SceneTitle afterSec), so the screen and the voice never say the same words at once.
 * With theme.lettering (The Epic Paradox, owner 2027-01-01) it is flat Yatra One in the bottom third, one word in gold: under the
 * figure, never over the face, and ending where the captions end (above the apps' own title and buttons).
 * Without it, it sits a little above the middle: clear of the captions' band and of the platform buttons on the right.
 */
export const HOOK_TEXT_SEC = 3;
const FADE_SEC = 0.4;

export const HookText = ({ text, theme }: { text: string; theme: Theme }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const end = HOOK_TEXT_SEC * fps;
  const opacity = interpolate(f, [end - FADE_SEC * fps, end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (f >= end) return null;
  if (theme.lettering) {
    const { rows, size } = hookRows(text);
    return (
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", padding: "0 130px 420px 86px", textAlign: "center", opacity }}>
        <div style={{ fontFamily: `"Yatra One", ${theme.fontFamily ?? "serif"}`, fontSize: size, lineHeight: 1.02, textTransform: "uppercase", whiteSpace: "nowrap", ...flat(CREAM, 7) }}>
          {rows.map((row, r) => (
            <div key={r}>
              {row.map((word, w) => <Fragment key={w}>{w > 0 ? " " : ""}{word.map((p, i) => <span key={i} style={p.gold ? { color: GOLD } : undefined}>{p.text}</span>)}</Fragment>)}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    );
  }
  const shadow = "0 4px 10px rgba(0,0,0,.95), 0 0 40px rgba(0,0,0,.85)";
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 130px 260px 86px", textAlign: "center", opacity }}>
      <div style={{
        fontSize: 96, fontWeight: 900, lineHeight: 1.04, color: theme.text, textTransform: "uppercase",
        letterSpacing: "0.02em", textShadow: shadow, maxWidth: 864,
      }}>
        {text.replace(/\*/g, "")}
      </div>
      <div style={{ width: 180, height: 6, marginTop: 26, background: theme.accent, boxShadow: "0 2px 10px rgba(0,0,0,.85)" }} />
    </AbsoluteFill>
  );
};
