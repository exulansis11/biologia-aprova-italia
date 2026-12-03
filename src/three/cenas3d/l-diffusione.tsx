import { useMemo } from "react";
import { LatheGeometry, Vector2 } from "three";
import { sceneData } from "../data";
import { Part, palette, type SceneProps } from "../parts";

const lipids = Array.from({ length: 24 }, (_, index) => [
  ((index % 8) - 3.5) * 0.39,
  (Math.floor(index / 8) - 1) * 0.43,
]);

function RedCell({ phase, step, onSelect, id, quality, labels }: SceneProps) {
  const geometry = useMemo(() => {
    const profile = [
      [0, -0.19],
      [0.32, -0.21],
      [0.62, -0.33],
      [0.86, -0.34],
      [1.05, -0.24],
      [1.12, 0],
      [1.05, 0.24],
      [0.86, 0.34],
      [0.62, 0.33],
      [0.32, 0.21],
      [0, 0.19],
    ];
    return new LatheGeometry(
      profile.map(([radius, height]) => new Vector2(radius, height)),
      quality === "high" ? 48 : 28,
    );
  }, [quality]);
  const hypo = step.id === "hipotonico";
  const iso = step.id === "isotonico";
  const progress = phase * phase * (3 - 2 * phase);
  const radius = hypo ? 1 + 0.13 * progress : iso ? 1 : 1 - 0.29 * progress;
  const thickness = hypo ? 1 + 1.1 * progress : iso ? 1 : 1 - 0.2 * progress;
  const waterCount = iso ? 8 : 10;
  return (
    <group>
      <mesh
        name="hemacia"
        geometry={geometry}
        rotation={[0.74, 0, 0.12]}
        scale={[radius, thickness, radius]}
        onClick={(event) => {
          event.stopPropagation();
          onSelect(sceneData[id].estruturas.hemacia);
        }}
      >
        <meshStandardMaterial
          color="#e45a68"
          emissive="#a71c43"
          emissiveIntensity={0.28}
        />
      </mesh>
      {labels && (
        <Part
          item="hemacia"
          at={[0, -0.92, 0.5]}
          size={0.03}
          color={palette.red}
          label
        />
      )}
      {Array.from({ length: waterCount }, (_, index) => {
        const theta = (Math.PI * 2 * index) / waterCount;
        const inward = iso ? index % 2 === 0 : hypo ? index < 8 : index >= 8;
        const travel = (phase + (index % 3) / 3) % 1;
        const distance = inward ? 1.93 - 1.48 * travel : 0.46 + 1.48 * travel;
        return (
          <Part
            key={index}
            item="agua"
            at={[
              Math.cos(theta) * distance,
              Math.sin(theta) * distance * 0.82,
              index % 2 ? 0.3 : -0.27,
            ]}
            size={0.105}
            color={palette.blue}
            label={index === 0}
          />
        );
      })}
    </group>
  );
}

export default function Diffusion(props: SceneProps) {
  if (props.step.id !== "difusao") return <RedCell {...props} />;
  return (
    <group>
      <Part
        item="bicamada"
        at={[0, 0, 0]}
        shape="box"
        size={[3.08, 0.3, 1.26]}
        color={palette.violet}
        label
      />
      {lipids.map(([x, z], index) => (
        <group key={index}>
          <Part
            item="bicamada"
            at={[x, 0.2, z]}
            size={0.105}
            color={palette.blue}
          />
          <Part
            item="bicamada"
            at={[x, -0.2, z]}
            size={0.105}
            color={palette.blue}
          />
        </group>
      ))}
      {Array.from({ length: 18 }, (_, index) => {
        const x = ((index % 9) - 4) * 0.33;
        const z = index % 2 ? 0.56 : -0.51;
        const travel = (props.phase + index * 0.137) % 1;
        const y =
          index < 6
            ? 1.23 - 2.46 * travel
            : index < 8
              ? -1.23 + 2.46 * travel
              : index < 16
                ? 0.6 +
                  (index % 3) * 0.27 +
                  0.12 * Math.sin(travel * Math.PI * 2)
                : -0.92 - 0.13 * Math.sin(travel * Math.PI * 2);
        return (
          <Part
            key={index}
            item="oxigenio"
            at={[x + 0.09 * Math.sin(travel * Math.PI * 2), y, z]}
            color={palette.orange}
            size={[0.13, 0.085, 0.085]}
            label={index === 11}
          />
        );
      })}
    </group>
  );
}
