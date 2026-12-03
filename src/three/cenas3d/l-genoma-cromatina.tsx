import {
  Part,
  Strand,
  palette,
  flat,
  type Point,
  type SceneProps,
} from "../parts";

const histones = [
  ["h2a", palette.blue],
  ["h2b", palette.green],
  ["h3", palette.pink],
  ["h4", palette.orange],
] as const;

const wrappedDNA: Point[] = Array.from({ length: 49 }, (_, i) => {
  const angle = (i / 48) * 3.4 * Math.PI;
  return [1.2 * Math.cos(angle), i / 30 - 0.8, 1.2 * Math.sin(angle)];
});

function Beads({ coiled, spread = 1 }: { coiled: boolean; spread?: number }) {
  const positions: Point[] = Array.from({ length: 8 }, (_, i) => [
    coiled ? 0.85 * Math.cos(i * 1.65) : (i - 3.5) * spread,
    coiled ? (i - 3.5) * 0.5 : 0.23 * Math.sin(i * 1.7),
    coiled ? 0.85 * Math.sin(i * 1.65) : 0.23 * Math.cos(i * 1.7),
  ]);
  const item = coiled ? "fibra" : "cadeia";
  return (
    <>
      <Strand item={item} points={positions} color={palette.blue} />
      {positions.map((at, i) => (
        <Part key={i} item={item} at={at} size={0.29} color={palette.violet} />
      ))}
    </>
  );
}

export default function Chromatin({ step, phase }: SceneProps) {
  if (step.id === "nucleossomo")
    return (
      <>
        {[-0.37, 0.37].flatMap((y, layer) =>
          histones.map(([item, color], i) => {
            const angle = (i * Math.PI) / 2 + (layer * Math.PI) / 4;
            return (
              <Part
                key={item + layer}
                item={item}
                at={[0.62 * Math.cos(angle), y, 0.62 * Math.sin(angle)]}
                size={0.47}
                color={color}
                label={layer === 1}
              />
            );
          }),
        )}
        <Strand
          item="dna"
          points={wrappedDNA}
          radius={0.095}
          color={palette.violet}
        />
        <Strand
          item="dna"
          points={[[-2, -1, 0.3], wrappedDNA[0], wrappedDNA[2]]}
        />
        <Part
          item="h1"
          at={[1.37, -0.65, -0.34]}
          shape="crystal"
          size={0.42}
          color={palette.red}
          label
        />
      </>
    );

  if (step.id === "metafase")
    return (
      <>
        {[-1, 1].map((direction) => (
          <Strand
            key={direction}
            item="cromossomo"
            radius={0.31}
            points={[
              [-direction * 1.07, -1.65, 0],
              [-direction * 0.52, -0.75, 0],
              [0, 0, direction * 0.16],
              [direction * 0.6, 0.75, 0],
              [direction * 1, 1.6, 0],
            ]}
          />
        ))}
        {[-1, 1].map((side) => (
          <Part
            key={side}
            item="alcas"
            at={[side * 1.53, side * 0.9, 0.2]}
            shape="ring"
            rotate={flat}
            size={[0.56, 0.32, 0.55]}
            color={palette.blue}
            label={side === 1}
          />
        ))}
        <Part
          item="cromossomo"
          at={[0, 0, 0]}
          size={0.33}
          color={palette.pink}
          label
        />
      </>
    );

  const acetylated = step.id === "acetilacao";
  return (
    <>
      <Beads
        coiled={step.id === "fibra"}
        spread={acetylated ? 0.68 + phase * 0.26 : 0.76}
      />
      {step.id === "fibra" && (
        <Part
          item="alcas"
          at={[1.55, 0, 0]}
          shape="ring"
          size={[0.59, 1.1, 0.65]}
          color={palette.blue}
          label
        />
      )}
      {acetylated &&
        [-2, -1, 0, 1, 2].map((i) => (
          <Part
            key={i}
            item="acetila"
            at={[i * (0.68 + phase * 0.26), 0.34, 0.2]}
            shape="crystal"
            size={0.14}
            color={palette.orange}
            label={i === 1}
          />
        ))}
    </>
  );
}
