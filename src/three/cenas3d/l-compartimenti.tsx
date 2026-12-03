import {
  Part,
  Strand,
  flat,
  palette,
  type Point,
  type SceneProps,
} from "../parts";

const ribosome: Point = [-1.7, 0, 0.2];
const nucleus: Point = [-1.08, 1.1, -0.16];
const pore: Point = [-1.43, 0.64, 0.18];
const mitochondrion: Point = [-0.98, -1.12, -0.16];
const peroxisome: Point = [0.4, 1.32, -0.25];
const reticulum: Point = [-0.55, -0.18, 0.15];
const golgi: Point = [0.72, -0.18, 0.15];
const surface: Point = [1.7, 0.31, 0.1];
const outside: Point = [2.03, 0.73, 0.12];
const lysosome: Point = [1.33, -1.12, 0.05];

const routes: Record<string, Point[]> = {
  nuclear: [ribosome, pore, nucleus],
  mitocondrial: [ribosome, [-1.61, -0.57, 0.18], mitochondrion],
  peroxissomal: [ribosome, [-0.49, 0.7, 0.28], peroxisome],
  entrada: [ribosome, [-1.03, 0.09, 0.2], reticulum],
  golgi: [reticulum, [0.05, 0.05, 0.26], golgi],
  membrana: [golgi, [1.14, -0.01, 0.31], surface],
  secrecao: [golgi, surface, outside],
  digestivo: [golgi, [1.12, -0.72, 0.2], lysosome],
};

export default function Compartments({ step, phase }: SceneProps) {
  const route = routes[step.id];
  let cargo: Point = [-1.59, -0.25, 0.37];
  if (route) {
    const progress = phase * (route.length - 1);
    const segment = Math.min(Math.floor(progress), route.length - 2);
    const from = route[segment];
    const to = route[segment + 1];
    cargo = [
      from[0] + (to[0] - from[0]) * (progress - segment),
      from[1] + (to[1] - from[1]) * (progress - segment),
      from[2] + (to[2] - from[2]) * (progress - segment) + 0.15,
    ];
  }
  return (
    <group scale={0.91}>
      <Part
        item="ribossomo"
        at={ribosome}
        size={[0.28, 0.18, 0.21]}
        color={palette.orange}
        label
      />
      <Part
        item="ribossomo"
        at={[-1.7, 0.18, 0.2]}
        size={[0.21, 0.12, 0.16]}
        color={palette.orange}
      />
      <Part
        item="nucleo"
        at={nucleus}
        shape="shell"
        size={[0.62, 0.6, 0.49]}
        color={palette.violet}
        opacity={0.7}
        label
      />
      <Part
        item="poro"
        at={pore}
        shape="ring"
        size={0.13}
        color={palette.blue}
      />
      <Part
        item="mito"
        at={mitochondrion}
        shape="shell"
        size={[0.59, 0.27, 0.33]}
        color={palette.pink}
        label
      />
      <Strand
        item="mito"
        points={[
          [-1.37, -1.14, 0.02],
          [-1.25, -0.97, 0.03],
          [-1.12, -1.25, 0.03],
          [-0.96, -0.98, 0.03],
          [-0.84, -1.24, 0.03],
          [-0.68, -1.04, 0.03],
        ]}
        color={palette.pink}
      />
      <Part
        item="peroxi"
        at={peroxisome}
        size={[0.34, 0.32, 0.25]}
        color={palette.green}
        label
      />
      {[0, 1, 2].map((index) => (
        <Strand
          key={index}
          item="re"
          points={[
            [-0.96, -0.34 + index * 0.14, 0.12],
            [-0.62, -0.27 + index * 0.14, 0.33],
            [-0.32, -0.34 + index * 0.14, 0.08],
          ]}
          color={palette.blue}
          radius={0.075}
        />
      ))}
      {[0, 1, 2].map((index) => (
        <Part
          key={index}
          item="golgi"
          at={[0.68 + index * 0.05, -0.32 + index * 0.13, 0.09]}
          size={[0.35, 0.055, 0.23]}
          color={palette.pink}
          label={index === 2}
        />
      ))}
      <Part
        item="superficie"
        at={surface}
        shape="box"
        size={[0.1, 1.3, 0.58]}
        rotate={[0, 0, -0.18]}
        color={palette.blue}
      />
      <Part item="exterior" at={outside} size={0.11} color={palette.orange} />
      <Part
        item="lisossomo"
        at={lysosome}
        shape="shell"
        size={0.33}
        color={palette.red}
        label
      />
      {route && (
        <Strand
          item="carga"
          points={route}
          color={palette.orange}
          radius={0.028}
        />
      )}
      {["golgi", "membrana", "digestivo"].includes(step.id) && (
        <Part
          item="carga"
          at={cargo}
          shape="ring"
          size={0.22}
          rotate={flat}
          color={palette.blue}
        />
      )}
      <Part
        item="carga"
        at={cargo}
        shape="crystal"
        size={0.16}
        color={palette.orange}
      />
    </group>
  );
}
