import { Part, Strand, palette, type Point, type SceneProps } from "../parts";

const coatPositions: Point[] = [
  [0, 0.29, 0],
  [0, -0.29, 0],
  [0.29, 0, 0],
  [-0.29, 0, 0],
  [0, 0, 0.29],
  [0, 0, -0.29],
  [0.18, 0.18, 0.14],
  [-0.18, -0.18, 0.14],
  [-0.18, 0.18, -0.14],
  [0.18, -0.18, -0.14],
];

export default function GolgiTraffic({ step, phase }: SceneProps) {
  const stage = step.id;
  const positions: Record<string, Point> = {
    brotamento: [-1.12, 0.14, 0.26],
    ida: [-1.1 + phase * 0.97, 0.05, 0.27],
    fusao: [-0.26, 0.03, 0.29],
    progressao: [0.12 + phase * 0.94, 0.05, 0.52],
    triagem: [1.52 + phase * 0.26, -0.25 - phase * 0.27, 0.23],
    recuperacao: [0.08, -0.47, 0.24],
    retorno: [0.04 - phase * 1.29, -0.55, 0.36],
  };
  const cargo = positions[stage];
  const coat =
    stage === "brotamento"
      ? "copii"
      : stage === "recuperacao"
        ? "copi"
        : stage === "triagem"
          ? "clatrina"
          : undefined;
  const color =
    coat === "copii"
      ? palette.blue
      : coat === "copi"
        ? palette.orange
        : palette.violet;
  return (
    <group>
      {[0, 1, 2, 3].map((index) => (
        <Strand
          key={index}
          item="re"
          points={[
            [-2.02, -0.36 + index * 0.23, 0.02],
            [-1.76, -0.51 + index * 0.23, 0.32],
            [-1.29, -0.39 + index * 0.23, 0.14],
          ]}
          radius={0.085}
          color={palette.green}
        />
      ))}
      {["cis", "medial", "medial", "trans"].map((region, index) => (
        <Part
          key={index}
          item={region}
          at={[0.09 + index * 0.36, 0, 0.02]}
          size={[0.15, 0.63 - index * 0.05, 0.49]}
          rotate={[0, 0, -0.16]}
          color={
            region === "cis"
              ? palette.blue
              : region === "trans"
                ? palette.pink
                : palette.violet
          }
          label={index !== 2}
        />
      ))}
      <Strand
        item="microtubulo"
        points={[
          [-1.93, -0.86, 0.3],
          [-0.83, -0.85, 0.29],
          [0.65, -0.83, 0.22],
          [1.78, -0.79, 0.14],
        ]}
        color={palette.green}
        radius={0.052}
      />
      {stage === "fusao" && (
        <>
          <Strand
            item="snare"
            points={[
              [-0.09, 0.12, 0.3],
              [0.02, 0.19, 0.28],
              [0.11, 0.13, 0.26],
            ]}
            color={palette.red}
          />
          <Strand
            item="snare"
            points={[
              [0.12, 0.22, 0.28],
              [0.02, 0.16, 0.31],
              [-0.11, 0.23, 0.31],
            ]}
            color={palette.orange}
          />
        </>
      )}
      {cargo && (
        <group position={cargo}>
          {stage !== "progressao" && (
            <Part
              item="carga"
              at={[0, 0, 0]}
              shape="shell"
              size={0.24}
              color={palette.green}
              opacity={0.6}
            />
          )}
          <Part
            item="carga"
            at={[0, 0, 0.045]}
            shape="crystal"
            size={0.096}
            color={palette.orange}
          />
          {coat &&
            coatPositions.map((at, index) => (
              <Part
                key={index}
                item={coat}
                at={at}
                shape={coat === "clatrina" ? "crystal" : "sphere"}
                size={0.069}
                color={color}
              />
            ))}
        </group>
      )}
      {stage === "caveola" && (
        <group position={[1.64, 0.7, 0.18]}>
          <Strand
            item="superficie"
            points={[
              [-0.5, 0.15, 0],
              [-0.25, 0.15, 0],
              [-0.15, -0.12, 0],
              [0, -0.23, 0],
              [0.15, -0.12, 0],
              [0.25, 0.15, 0],
              [0.5, 0.15, 0],
            ]}
            color={palette.blue}
            radius={0.056}
          />
          <Part
            item="caveolina"
            at={[0, -0.29, 0.07]}
            size={[0.16, 0.07, 0.13]}
            color={palette.orange}
            label
          />
        </group>
      )}
    </group>
  );
}
