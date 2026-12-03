import { Part, Strand, palette, type SceneProps } from "../parts";

const sites = [
  { item: "e", x: -1.2, color: palette.blue },
  { item: "p", x: 0, color: palette.pink },
  { item: "a", x: 1.2, color: palette.green },
];

export default function Translation({ step, phase }: SceneProps) {
  const initiation = step.id === "inicio";
  const elongation = step.id === "entrada" || step.id === "transferencia";
  const translocation = step.id === "translocacao";
  const stop = step.id === "terminacao";
  const peptidylX =
    step.id === "transferencia" ? 1.2 : translocation ? 1.2 * (1 - phase) : 0;
  const dischargedX = translocation ? -1.2 * phase : 0;
  return (
    <>
      <Part
        item="grande"
        at={[0, 0.72, -0.62]}
        size={[2.46, 1.31, 0.7]}
        color={palette.violet}
        opacity={0.66}
      />
      <Part
        item="pequena"
        at={[0, -0.82, -0.35]}
        size={[2.4, 0.63, 0.61]}
        color={palette.blue}
        opacity={0.8}
      />
      <Strand
        item="mrna"
        points={[
          [-3.15, -0.55, 0.35],
          [0, -0.48, 0.5],
          [3.15, -0.55, 0.35],
        ]}
        color={palette.orange}
        radius={0.075}
      />
      {sites.map(({ item, x, color }) => (
        <Part
          key={item}
          item={item}
          at={[x, -0.66, 0.72]}
          shape="box"
          size={[0.66, 0.16, 0.2]}
          color={color}
          label
        />
      ))}
      {!stop && (
        <Strand
          item="iniciador"
          points={[
            [dischargedX, -0.44, 0.54],
            [dischargedX - 0.23, 0.16, 0.56],
            [dischargedX, 0.64, 0.54],
          ]}
          color={palette.pink}
          radius={0.12}
        />
      )}
      {(elongation || translocation) && (
        <Strand
          item="trna"
          points={[
            [translocation ? peptidylX : 1.2, -0.44, 0.54],
            [(translocation ? peptidylX : 1.2) + 0.22, 0.18, 0.55],
            [translocation ? peptidylX : 1.2, 0.64, 0.54],
          ]}
          color={palette.green}
          radius={0.12}
        />
      )}
      {!initiation && (
        <Strand
          item="peptideo"
          points={[
            [peptidylX, 0.62 + (stop ? 0.5 * phase : 0), 0.55],
            [peptidylX - 0.24, 1.08, 0.75],
            [peptidylX + 0.03, 1.37, 0.82],
            [peptidylX - 0.2, 1.65 + (stop ? 0.3 * phase : 0), 0.88],
          ]}
          color={palette.orange}
          radius={0.1}
        />
      )}
      {stop && (
        <>
          <Part
            item="stop"
            at={[1.2, -0.46, 0.54]}
            shape="box"
            size={[0.35, 0.15, 0.16]}
            color={palette.red}
          />
          <Part
            item="fator"
            at={[1.2, 0.28, 0.57]}
            shape="crystal"
            size={[0.34, 0.7, 0.31]}
            color={palette.green}
            label
          />
          <Strand
            item="trna"
            points={[
              [0, -0.44, 0.54],
              [-0.23, 0.16, 0.56],
              [0, 0.57, 0.54],
            ]}
            color={palette.pink}
            radius={0.12}
          />
        </>
      )}
    </>
  );
}
