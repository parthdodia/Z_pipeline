// Separate Remotion entry for the Ramayan experiments. Keeps src/Root.tsx untouched.
// Render from renderer/:  npx remotion still experiments/rama/index.tsx RamaLiving <out.png> --frame=N
import React from "react";
import { Composition, registerRoot } from "remotion";
import { RamaLiving, RamaTurnaround } from "./RamaExperiments";
import { RamaVoicedDepth, VOICED_SEC } from "./RamaVoicedDepth";
import { RamaRigTest, RIG_TEST_SEC } from "./RamaRigTest";
import { ModelCompare } from "./ModelCompare";
import { FPS, H, W } from "./parts";

const Root: React.FC = () => (
  <>
    <Composition id="RamaLiving" component={RamaLiving} durationInFrames={5 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="RamaTurnaround" component={RamaTurnaround} durationInFrames={Math.round(6.5 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="RamaVoicedDepth" component={RamaVoicedDepth} durationInFrames={Math.ceil(VOICED_SEC * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="RamaRigTest" component={RamaRigTest} durationInFrames={RIG_TEST_SEC * FPS} fps={FPS} width={W} height={H} />
    <Composition id="RamaRigDebug" component={RamaRigTest} defaultProps={{ debug: true }} durationInFrames={RIG_TEST_SEC * FPS} fps={FPS} width={W} height={H} />
    <Composition id="ModelCompare" component={ModelCompare} durationInFrames={5 * FPS} fps={FPS} width={1080} height={1920} />
  </>
);

registerRoot(Root);
