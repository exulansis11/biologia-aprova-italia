import { createContext, useContext, useMemo } from "react";
import { Html } from "@react-three/drei";
import { CatmullRomCurve3, Vector3 } from "three";
import { sceneData, type Step, type Structure } from "./data";

export type Point = [number, number, number];
type Shape = "sphere" | "box" | "ring" | "tube" | "shell" | "crystal" | "rod";
export type ViewOptions = {
  temperature: number;
  cis: boolean;
  cholesterol: boolean;
};
export type SceneProps = {
  id: string;
  mode: string;
  step: Step;
  phase: number;
  labels: boolean;
  quality: "low" | "high";
  options: ViewOptions;
  onSelect: (info: Structure) => void;
};
export const palette = {
  pink: "#ee87ae",
  violet: "#a698ed",
  blue: "#83c9ef",
  orange: "#f7c278",
  green: "#83d4be",
  dark: "#397f91",
  red: "#ff726f",
};
export const SceneContext = createContext<SceneProps>(null!);
export const flat: Point = [Math.PI / 2, 0, 0];
export const vertical: Point = [0, 0, 0];

export function Part({
  item,
  at,
  size = 1,
  shape = "sphere",
  color = palette.pink,
  rotate = vertical,
  opacity = 1,
  label = false,
}: {
  item: string;
  at: Point;
  size?: number | Point;
  shape?: Shape;
  color?: string;
  rotate?: Point;
  opacity?: number;
  label?: boolean;
}) {
  const { id, labels, quality, onSelect, step } = useContext(SceneContext);
  const info = sceneData[id].estruturas[item];
  const active = step.destaque.includes(item);
  const resolution = quality === "high" ? 30 : 14;
  return (
    <group position={at}>
      <mesh
        name={item}
        rotation={rotate}
        scale={size}
        onClick={(event) => {
          event.stopPropagation();
          onSelect(info);
        }}
      >
        {shape === "sphere" && <sphereGeometry args={[1, resolution, 10]} />}
        {shape === "box" && <boxGeometry />}
        {shape === "ring" && (
          <torusGeometry args={[1, 0.15, 8, resolution + 8]} />
        )}
        {shape === "tube" && (
          <cylinderGeometry args={[1, 1, 1, resolution, 1, true]} />
        )}
        {shape === "rod" && <cylinderGeometry args={[1, 1, 1, 8]} />}
        {shape === "shell" && (
          <sphereGeometry
            args={[1, resolution + 10, 16, Math.PI * 0.46, Math.PI * 1.54]}
          />
        )}
        {shape === "crystal" && <octahedronGeometry />}
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={active ? 0.37 : 0.02}
          transparent={opacity < 1}
          opacity={opacity}
          depthWrite={opacity === 1}
          side={2}
        />
      </mesh>
      {labels && label && (
        <Html center position={[0, 0.3, 0]}>
          <button className="label3d" onClick={() => onSelect(info)}>
            {info.nome}
          </button>
        </Html>
      )}
    </group>
  );
}
export function Strand({
  item,
  points,
  color = palette.violet,
  radius = 0.045,
}: {
  item: string;
  points: Point[];
  color?: string;
  radius?: number;
}) {
  const { id, step, onSelect } = useContext(SceneContext);
  const curve = useMemo(
    () => new CatmullRomCurve3(points.map((point) => new Vector3(...point))),
    [points],
  );
  return (
    <mesh
      name={item}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(sceneData[id].estruturas[item]);
      }}
    >
      <tubeGeometry args={[curve, points.length * 3, radius, 5, false]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={step.destaque.includes(item) ? 0.4 : 0.06}
      />
    </mesh>
  );
}
