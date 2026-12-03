import { Part, Strand, palette, type Point, type SceneProps } from "../parts";

const edge: Point[] = [
  [-1.86, 0.95, 0],
  [-0.78, 0.95, 0],
  [0.56, 0.95, 0],
  [1.83, 0.95, 0],
];
const pit: Point[] = [
  [-1.86, 0.95, 0],
  [-1.14, 0.95, 0],
  [-0.86, 0.86, 0],
  [-0.6, 0.58, 0],
  [-0.34, 0.86, 0],
  [-0.06, 0.95, 0],
  [1.83, 0.95, 0],
];
const leftPseudopod: Point[] = [
  [-0.76, 0.93, 0],
  [-0.48, 1.02, 0],
  [-0.36, 1.38, 0],
  [-0.13, 1.58, 0],
];
const rightPseudopod: Point[] = [
  [0.76, 0.93, 0],
  [0.48, 1.02, 0],
  [0.36, 1.38, 0],
  [0.13, 1.58, 0],
];

export default function MembraneTraffic({ step, phase }: SceneProps) {
  const stage = step.id;
  const endosomal = ["separacao", "escolha", "convergencia"].includes(stage);
  const autophagy = ["isolamento", "fechamento", "convergencia"].includes(
    stage,
  );
  const recycling = stage === "escolha";
  const capture = stage === "captura";
  const late = recycling || stage === "convergencia";
  const receptor: Point = capture
    ? [-0.6, 0.7, 0.15]
    : recycling
      ? [-0.97 - phase * 0.31, -0.11 + phase * 0.92, 0.22]
      : [-0.62, -0.12, 0.36];
  const ldl: Point = capture
    ? [-0.6, 1.17 - phase * 0.34, 0.16]
    : recycling
      ? [-0.35 + phase * 0.98, -0.35 - phase * 0.31, 0.31]
      : [-0.45 + phase * 0.23, -0.25 - phase * 0.19, 0.32];
  const fusion = phase > 0.58;
  return (
    <group scale={0.95}>
      <Strand
        item="membrana"
        points={capture ? pit : edge}
        color={palette.blue}
        radius={0.098}
      />
      {capture && (
        <Strand
          item="clatrina"
          points={[
            [-0.9, 0.67, 0.04],
            [-0.72, 0.49, 0.06],
            [-0.48, 0.49, 0.06],
            [-0.3, 0.67, 0.04],
          ]}
          color={palette.pink}
          radius={0.048}
        />
      )}
      {stage === "liberacao" && (
        <>
          <Part
            item="granulo"
            at={[0.28, 0.26 + Math.min(phase, 0.61) * 0.9, 0.16]}
            shape="shell"
            size={[0.36, 0.31, 0.33]}
            rotate={fusion ? [0, 0, Math.PI / 2] : [0, 0, 0]}
            color={palette.violet}
            opacity={0.8}
            label
          />
          {[-0.13, 0, 0.13].map((x, i) => (
            <Part
              key={x}
              item="granulo"
              at={[
                0.28 + x,
                fusion
                  ? 0.97 + (phase - 0.58) * 1.12 + i * 0.08
                  : 0.27 + phase * 0.86,
                0.2,
              ]}
              shape="crystal"
              size={0.07}
              color={palette.orange}
            />
          ))}
        </>
      )}
      {endosomal && (
        <Part
          item="endossomo"
          at={[-0.55, -0.43, 0.08]}
          shape="shell"
          size={[0.6, 0.37, 0.41]}
          color={palette.violet}
          opacity={0.72}
          label
        />
      )}
      {recycling && (
        <Strand
          item="reciclagem"
          points={[
            [-0.91, -0.4, 0.12],
            [-1.23, -0.13, 0.23],
            [-1.32, 0.38, 0.2],
            [-1.29, 0.9, 0.12],
          ]}
          color={palette.green}
          radius={0.074}
        />
      )}
      {(capture || stage === "separacao" || recycling) && (
        <>
          <Part
            item="receptor"
            at={receptor}
            shape="box"
            size={[0.1, 0.28, 0.11]}
            rotate={[0, 0, -0.22]}
            color={palette.green}
          />
          <Part item="ldl" at={ldl} size={0.132} color={palette.orange} />
        </>
      )}
      {late && (
        <group position={[0.75, -0.71, -0.02]}>
          <Part
            item="tardio"
            at={[0, 0, 0]}
            shape="shell"
            size={[0.53, 0.4, 0.39]}
            color={palette.pink}
            opacity={0.69}
            label
          />
          {[
            [-0.23, -0.09, 0.21],
            [0.09, 0.12, 0.15],
            [0.26, -0.07, 0.18],
          ].map(([x, y, z]) => (
            <Part
              key={x}
              item="tardio"
              at={[x, y, z]}
              size={0.092}
              color={palette.pink}
            />
          ))}
        </group>
      )}
      {stage === "particula" && (
        <>
          <Strand
            item="pseudopode"
            points={leftPseudopod}
            color={palette.green}
            radius={0.082}
          />
          <Strand
            item="pseudopode"
            points={rightPseudopod}
            color={palette.green}
            radius={0.082}
          />
          <Part
            item="particula"
            at={[0, 1.22, 0.23]}
            shape="crystal"
            size={[0.23, 0.18, 0.2]}
            color={palette.orange}
            label
          />
        </>
      )}
      {autophagy && (
        <group
          position={
            stage === "convergencia"
              ? [-0.65 + phase * 0.62, -0.98 - phase * 0.12, 0.33]
              : [-0.55, -0.3, 0.25]
          }
        >
          <Part
            item={stage === "isolamento" ? "fagoforo" : "autofagossomo"}
            at={[0, 0, 0.22]}
            shape="crystal"
            size={[0.26, 0.17, 0.19]}
            color={palette.orange}
          />
          {stage === "isolamento" ? (
            <Strand
              item="fagoforo"
              points={[
                [-0.55, 0.13, 0],
                [-0.43, -0.22, 0],
                [-0.12, -0.37, 0],
                [0.25, -0.3, 0],
                [0.5, -0.02, 0],
                [0.5, 0.2, 0],
              ]}
              color={palette.green}
              radius={0.089}
            />
          ) : (
            <>
              <Part
                item="autofagossomo"
                at={[0, 0, 0]}
                shape="shell"
                size={[0.54, 0.37, 0.34]}
                color={palette.green}
                opacity={0.75}
                label
              />
              <Part
                item="autofagossomo"
                at={[0, 0, 0]}
                shape="shell"
                size={[0.43, 0.29, 0.27]}
                color={palette.blue}
                opacity={0.68}
              />
            </>
          )}
        </group>
      )}
      {stage === "convergencia" && (
        <Part
          item="lisossomo"
          at={[0.42, -1.32, 0.22]}
          shape="shell"
          size={[0.39, 0.28, 0.29]}
          color={palette.red}
          label
        />
      )}
    </group>
  );
}
