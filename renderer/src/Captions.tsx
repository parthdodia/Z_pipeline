import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { CaptionWord, Theme } from "./types";

// Words are shown in short groups, with the word being spoken highlighted.
// A group ends after MAX_WORDS, or wherever the voice pauses (sentence ends and
// scene changes), so a group never mixes two sentences or two scenes.
// Captions sit above the bottom fifth and away from the right edge (platform UI).
const MAX_WORDS = 4;
const PAUSE_SEC = 0.25;
const HOLD_SEC = 0.5;

const groupWords = (words: CaptionWord[]) => {
  const groups: number[][] = [];
  let current: number[] = [];
  words.forEach((w, i) => {
    const gap = i > 0 ? w.start - words[i - 1].end : 0;
    if (current.length > 0 && (current.length >= MAX_WORDS || gap > PAUSE_SEC)) {
      groups.push(current);
      current = [];
    }
    current.push(i);
  });
  if (current.length) groups.push(current);
  return groups;
};

export const Captions = ({ words, theme, hideUntil = 0 }: { words: CaptionWord[]; theme: Theme; hideUntil?: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const groups = useMemo(() => groupWords(words), [words]);
  // v3.1 (owner, 2026-12-16): no captions under the screen hook (HookText.tsx); they start when it has gone
  if (t < hideUntil) return null;

  let active = words.findIndex((w) => t >= w.start && t < w.end);
  if (active === -1) {
    // Between words: hold the last spoken word's group briefly, then clear.
    let last = -1;
    words.forEach((w, i) => { if (w.end <= t) last = i; });
    if (last === -1 || t - words[last].end > HOLD_SEC) return null;
    const next = words[last + 1];
    if (next && t >= next.start) return null;
    active = last;
  }
  const group = groups.find((g) => g.includes(active)) ?? [active];

  return (
    // Padding in px: CSS % padding is measured against the width, which put captions
    // inside the bottom fifth. 420px keeps them above it (1920 / 5 = 384) with a margin.
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", padding: "0 130px 420px 86px" }}>
      <div
        style={{
          display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18,
          fontSize: 80, fontWeight: 800, textTransform: "uppercase",
          textShadow: "0 3px 8px rgba(0,0,0,0.95), 0 0 28px rgba(0,0,0,0.8)",
        }}
      >
        {group.map((i) => (
          <span key={i} style={{ color: i === active ? theme.captionHighlight ?? theme.accent : theme.text }}>
            {words[i].text}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
