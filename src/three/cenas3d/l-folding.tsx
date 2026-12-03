import {
  Part,
  Strand,
  flat,
  palette,
  type Point,
  type SceneProps,
} from "../parts";

const mature: Point[] = [
  [-0.58, -0.17, 0.22],
  [-0.55, -0.5, 0.28],
  [-0.22, -0.69, 0.35],
  [0.15, -0.55, 0.18],
  [0.24, -0.88, 0.27],
  [0.01, -1.05, 0.39],
];
const retained: Point[] = [
  [-0.55, -0.19, 0.19],
  [-0.4, -0.53, 0.28],
  [-0.03, -0.65, 0.31],
  [0.33, -0.61, 0.32],
  [0.45, -0.94, 0.22],
  [0.68, -0.95, 0.32],
];

export default function Folding({ step, phase }: SceneProps) {
  const stage = step.id;
  const ribosomeX = stage === "alvo" ? -1.63 + phase * 0.55 : -0.62;
  const branch = ["calnexina", "nova-tentativa"].includes(stage);
  const inLumen = ["glicosilacao", "calnexina", "nova-tentativa"].includes(
    stage,
  );
  let chain: Point[] = mature;
  if (stage === "alvo")
    chain = [
      [ribosomeX, 0.55, 0.19],
      [ribosomeX + 0.1, 0.39, 0.24],
      [ribosomeX + 0.34, 0.34, 0.2],
    ];
  if (stage === "entrada")
    chain = [
      [-0.62, 0.6, 0.12],
      [-0.62, 0.05, 0.12],
      [-0.52, -0.31, 0.21],
      [-0.28, -0.37 - phase * 0.43, 0.3],
    ];
  if (stage === "lateral")
    chain = [
      [-0.46, -0.49, 0.31],
      [-0.65, -0.24, 0.2],
      [-0.28, -0.05, 0.15],
      [-0.13, 0.22, 0.19],
      [-0.61, 0.59, 0.14],
    ];
  if (branch || stage === "estresse") chain = retained;
  if (stage === "exportacao")
    chain = [
      [0.8, -0.87, 0.21],
      [1.06, -0.69, 0.33],
      [1.3, -0.92, 0.26],
      [1.46, -0.68, 0.2],
    ];
  if (stage === "descarte")
    chain = [
      [1.1, -0.65, 0.21],
      [1.31, -0.25, 0.2],
      [1.28, 0.13, 0.22],
      [1.41, 0.43, 0.26],
      [1.67, 0.6, 0.31],
    ];
  return (
    <group>
      {[-0.075, 0.075].map((y) => (
        <Part
          key={y}
          item="re"
          at={[0, y, 0]}
          shape="box"
          size={[3.85, 0.075, 1.32]}
          color={palette.blue}
          opacity={0.35}
        />
      ))}
      <Part
        item="canal"
        at={[-0.62, 0, 0.13]}
        shape="tube"
        size={[0.2, 0.31, 0.2]}
        color={palette.green}
      />
      <Part
        item="ribossomo"
        at={[ribosomeX, 0.56, 0.11]}
        size={[0.31, 0.18, 0.23]}
        color={palette.violet}
      />
      <Part
        item="ribossomo"
        at={[ribosomeX, 0.79, 0.11]}
        size={[0.22, 0.13, 0.17]}
        color={palette.violet}
        label
      />
      <Strand
        item="cadeia"
        points={chain}
        color={palette.orange}
        radius={0.064}
      />
      {stage === "alvo" && (
        <Part
          item="srp"
          at={[ribosomeX + 0.36, 0.38, 0.19]}
          size={[0.19, 0.14, 0.12]}
          color={palette.green}
          label
        />
      )}
      <Part
        item="bip"
        at={[-1.02, -0.71, 0.21]}
        size={[0.22, 0.13, 0.18]}
        color={palette.violet}
        label={stage === "glicosilacao"}
      />
      {inLumen && (
        <>
          <Strand
            item="glicano"
            points={[
              [0.03, -0.64, 0.25],
              [0.06, -0.66, 0.5],
              [0.22, -0.57, 0.57],
              [0.34, -0.58, 0.62],
            ]}
            color={palette.green}
          />
          <Part
            item="glicano"
            at={[0.23, -0.77, 0.55]}
            shape="crystal"
            size={0.09}
            color={palette.green}
          />
          {stage !== "nova-tentativa" || phase > 0.4 ? (
            <Part
              item="glicano"
              at={[0.37, -0.58, 0.64]}
              size={0.075}
              color={palette.pink}
            />
          ) : null}
        </>
      )}
      {branch && (
        <Part
          item="calnexina"
          at={[0.42, -0.35, 0.28]}
          size={[0.31, 0.19, 0.16]}
          color={palette.pink}
          label
        />
      )}
      {stage === "exportacao" && (
        <Part
          item="golgi"
          at={[1.25, -0.8, 0.19]}
          shape="shell"
          size={0.43}
          color={palette.green}
          opacity={0.55}
          label
        />
      )}
      {stage === "descarte" && (
        <>
          <Part
            item="erad"
            at={[1.28, 0.04, 0.13]}
            shape="ring"
            rotate={flat}
            size={0.24}
            color={palette.red}
          />
          <Part
            item="erad"
            at={[1.44, 0.31, 0.35]}
            shape="crystal"
            size={0.12}
            color={palette.red}
          />
          <Part
            item="proteassoma"
            at={[1.68, 0.66, 0.24]}
            shape="tube"
            rotate={[0, 0, Math.PI / 3]}
            size={[0.25, 0.58, 0.25]}
            color={palette.violet}
            label
          />
        </>
      )}
      {stage === "estresse" &&
        [0.56, 1.05, 1.54].map((x, i) => (
          <Part
            key={x}
            item="sensores"
            at={[x, 0.02, -0.11]}
            size={[0.15, 0.38 + 0.07 * i, 0.15]}
            color={palette.red}
            label={i === 1}
          />
        ))}
    </group>
  );
}
