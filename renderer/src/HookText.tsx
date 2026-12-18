import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Theme } from "./types";

/**
 * Pipeline v3.1 (owner, 2026-12-16; docs/prd-retention-v3.1.md): the screen hook. 3-6 words on the first frame, a
 * paradox, not the title, readable muted at arm's length. It is already on at frame 0 (the first frame is the cover),
 * holds for HOOK_TEXT_SEC and fades out; the word captions start after it (Captions.tsx), and the first scene's
 * label waits for it too (SceneTitle afterSec), so the screen and the voice never say the same words at once.
 * It sits a little above the middle: clear of the captions' band and of the platform buttons on the right.
 */
export const HOOK_TEXT_SEC = 3;
const FADE_SEC = 0.4;

export const HookText = ({ text, theme }: { text: string; theme: Theme }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const end = HOOK_TEXT_SEC * fps;
  const opacity = interpolate(f, [end - FADE_SEC * fps, end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (f >= end) return null;
  const shadow = "0 4px 10px rgba(0,0,0,.95), 0 0 40px rgba(0,0,0,.85)";
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 130px 260px 86px", textAlign: "center", opacity }}>
      <div style={{
        fontSize: 96, fontWeight: 900, lineHeight: 1.04, color: theme.text, textTransform: "uppercase",
        letterSpacing: "0.02em", textShadow: shadow, maxWidth: 864,
      }}>
        {text}
      </div>
      <div style={{ width: 180, height: 6, marginTop: 26, background: theme.accent, boxShadow: "0 2px 10px rgba(0,0,0,.85)" }} />
    </AbsoluteFill>
  );
};
