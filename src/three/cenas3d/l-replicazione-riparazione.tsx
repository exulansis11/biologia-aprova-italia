import { Part, Strand, palette, type SceneProps } from "../parts";

export default function ReplicationFork({ step, phase }: SceneProps) {
  const opening = step.id === "abertura";
  const primer = step.id === "iniciadores";
  const joined = step.id === "ligacao";
  const elongating = step.id === "okazaki";
  const laggingX = 0.25 - (elongating ? phase * 0.9 : 0);
  return (
    <>
      {[-1, 1].map((side) => (
        <Strand
          key={side}
          item="molde"
          radius={0.09}
          color={palette.violet}
          points={[
            [-3.15, side * 1.24, 0],
            [-0.6, side * 1.24, 0],
            [0.15, side * 0.93, 0],
            [0.9, side * 0.21, 0],
            [3.0, side * 0.19, 0],
          ]}
        />
      ))}
      <Part
        item="topo"
        at={[2.35, 0, 0]}
        shape="ring"
        rotate={[0, Math.PI / 2, 0]}
        size={0.45}
        color={palette.orange}
        label={opening}
      />
      <Part
        item="helicase"
        at={[0.72, 0, 0.04]}
        shape="ring"
        rotate={[0, Math.PI / 2, 0]}
        size={0.5}
        color={palette.green}
        label={opening}
      />
      {[-2.7, -2.08, -1.46, -0.84].map((x) => (
        <Part
          key={x}
          item="ssb"
          at={[x, -1.42, 0]}
          size={0.15}
          color={palette.blue}
          label={x === -2.7}
        />
      ))}
      {!opening && (
        <>
          <Strand
            item="lider"
            points={[
              [-3.1, 0.96, 0.02],
              [-1.5, 0.96, 0.02],
              [-0.1, 0.79, 0.04],
            ]}
            color={palette.pink}
            radius={0.08}
          />
          <Part
            item="pol-lider"
            at={[-0.12, 0.93, 0.08]}
            size={[0.42, 0.32, 0.39]}
            color={palette.red}
            label
          />
        </>
      )}
      {primer && (
        <>
          <Part
            item="primase"
            at={[0.53, -0.57, 0.15]}
            size={0.25}
            color={palette.orange}
            label={primer}
          />
          <Strand
            item="primer"
            points={[
              [0.43, -0.54, 0.03],
              [0.24, -0.6, 0.03],
              [0.05, -0.7, 0.03],
            ]}
            color={palette.orange}
            radius={0.09}
          />
        </>
      )}
      {elongating && (
        <Part
          item="pol-retardada"
          at={[laggingX - 0.64, -0.97, 0.08]}
          size={[0.41, 0.31, 0.38]}
          color={palette.red}
          label
        />
      )}
      {(elongating || joined) &&
        [
          [-2.98, joined ? -1.79 : -1.98],
          [-1.79, -1.05],
          ...(elongating ? [[laggingX - 0.61, 0.07]] : []),
        ].map(([from, to]) => (
          <Strand
            key={to}
            item="okazaki"
            points={[
              [from, -0.98, 0.02],
              [(from + to) / 2, -0.98, 0.02],
              [to, to > 0 ? -0.73 : -0.98, 0.02],
            ]}
            color={palette.pink}
            radius={0.08}
          />
        ))}
      {joined && (
        <Part
          item="ligase"
          at={[-1.8, -0.79, 0.14]}
          shape="crystal"
          size={0.24}
          color={palette.green}
          label
        />
      )}
    </>
  );
}
