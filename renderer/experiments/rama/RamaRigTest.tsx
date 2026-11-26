// Test of the painted cut-out rig: stand, walk, stop, raise the bow, draw. No voice; test only.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Backdrop, Dust, FPS, ease, lerp } from "./parts";
import { mixRig, Rig, RIG_POSES, walkPose, type RigPose } from "./rig";

export const RIG_TEST_SEC = 10;
const SCALE = 0.86;

/** Keyframed pose blend: [time, pose] pairs, each blending in over `dur` seconds. */
const keyed = (t: number, keys: [number, RigPose][], dur = 0.6): RigPose => {
  let p = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const k = (t - keys[i][0]) / dur;
    if (k <= 0) break;
    p = mixRig(p, keys[i][1], ease(k));
  }
  return p;
};

export const RamaRigTest: React.FC<{ debug?: boolean }> = ({ debug = false }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  const WALK0 = 1.4, WALK1 = 5.4, STEP_SEC = 1.1;
  const walking = ease((t - WALK0) / 0.4) * (1 - ease((t - (WALK1 - 0.4)) / 0.4));
  const phase = Math.max(0, t - WALK0) / STEP_SEC;
  let pose = keyed(t, [[0, RIG_POSES.stand], [WALK1 - 0.2, RIG_POSES.holdBow], [6.4, RIG_POSES.raiseBow], [7.7, RIG_POSES.draw]], 0.7);
  pose = walkPose(pose, phase, walking * 0.75);

  const breath = Math.sin((t / 3.6) * Math.PI * 2) * 3;
  const bob = -Math.abs(Math.sin(phase * Math.PI * 2)) * 14 * walking + breath;
  const travel = lerp(-60, 60, ease((t - WALK0) / (WALK1 - WALK0)));
  const scroll = (t - WALK0) * 70 * walking;

  return (
    <AbsoluteFill style={{ background: "#0d0916", overflow: "hidden" }}>
      <Backdrop t={t} drift={-scroll * 0.25} />
      <Dust t={t} />
      {/* ground shadow */}
      <div style={{ position: "absolute", left: 540 + travel - 260, top: 1770, width: 520, height: 70, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(0,0,0,0.55), transparent)" }} />
      <AbsoluteFill style={{ filter: "drop-shadow(0 0 22px rgba(255,170,90,0.22))" }}>
        <Rig pose={pose} x={500 + travel} y={1015} scale={SCALE} bob={bob} debug={debug} />
      </AbsoluteFill>
      <Dust t={t} front count={10} />
      <AbsoluteFill style={{ background: "#000", opacity: 1 - ease(t / 0.4) }} />
    </AbsoluteFill>
  );
};
