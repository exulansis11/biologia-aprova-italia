import { Html } from "@react-three/drei";
import { Part, palette, type SceneProps } from "../parts";

export default function Transporters({ step, phase }: SceneProps) {
  const pump = step.destaque.includes("bomba");
  const channel = step.id === "aberto" || step.id === "fechado";
  const open = step.id === "aberto";
  const item = pump ? "bomba" : channel ? "canal" : "carrier";
  const color = pump ? palette.violet : channel ? palette.green : palette.blue;
  const alternating = Math.cos(phase * Math.PI * 2);
  const orientation = channel
    ? 0
    : pump
      ? step.id === "captura-na" || step.id === "libera-k"
        ? -1
        : 1
      : alternating;
  const gap = channel ? 0.48 : 0.46;
  const count = step.id === "captura-na" || step.id === "libera-na" ? 3 : 2;
  const sodium = count === 3;
  const binding = step.id === "captura-na" || step.id === "captura-k";
  const start = step.id === "captura-na" || step.id === "libera-k" ? -1 : 1;
  const ionY = start * (binding ? 1.4 - 1.05 * phase : 0.35 + phase * 1.05);
  const antiport = step.id === "antiporte";
  const inwardProgress = antiport ? Math.min(1, phase * 2) : phase;
  const outwardProgress = Math.max(0, phase * 2 - 1);
  const sodiumY = 1.4 - 2.8 * inwardProgress;
  const soluteY = antiport ? -1.4 + 2.8 * outwardProgress : sodiumY;

  return (
    <group>
      <Html center position={[-1.16, 1.34, 0]}>
        <span
          style={{
            color: "#e7f6ff",
            fontSize: 12,
            whiteSpace: "nowrap",
            pointerEvents: "none",
          }}
        >
          Exterior
        </span>
      </Html>
      <Html center position={[-1.16, -0.98, 0]}>
        <span
          style={{
            color: "#e7f6ff",
            fontSize: 12,
            whiteSpace: "nowrap",
            pointerEvents: "none",
          }}
        >
          Citosol
        </span>
      </Html>
      {[-1, 1].map((side) => (
        <group key={side}>
          <Part
            item="membrana"
            at={[side * 1.26, 0, 0]}
            size={[1.36, 0.27, 0.9]}
            shape="box"
            color="#44657f"
          />
          {Array.from({ length: 5 }, (_, index) => (
            <group key={index}>
              <Part
                item="membrana"
                at={[side * (0.69 + index * 0.27), 0.17, 0.43]}
                size={0.083}
                color="#81b4cd"
              />
              <Part
                item="membrana"
                at={[side * (0.69 + index * 0.27), -0.17, 0.43]}
                size={0.083}
                color="#81b4cd"
              />
            </group>
          ))}
          <Part
            item={item}
            at={[side * gap, 0, 0]}
            size={[0.29, 0.65, 0.46]}
            color={color}
          />
          <Part
            item={item}
            at={[side * 0.31, -orientation * 0.44, -0.08]}
            size={[0.29, 0.18, 0.31]}
            color={color}
            label={!channel && side === 1}
          />
        </group>
      ))}
      {channel && (
        <Part
          item="comporta"
          at={[open ? 0.52 : 0, -0.4, 0.12]}
          shape="box"
          size={[open ? 0.18 : 0.69, 0.15, 0.53]}
          color={palette.orange}
          label
        />
      )}
      {channel && (
        <Part
          item="potassio"
          at={[0, open ? -1.28 + 2.56 * phase : -0.81, 0.19]}
          size={0.14}
          color={palette.green}
        />
      )}
      {pump &&
        Array.from({ length: count }, (_, index) => (
          <Part
            key={index}
            item={sodium ? "sodio" : "potassio"}
            at={[(index - (count - 1) / 2) * 0.26, ionY, 0.12]}
            size={0.11}
            color={sodium ? palette.orange : palette.green}
            label={index === 0}
          />
        ))}
      {step.id === "captura-na" && (
        <Part
          item="atp"
          at={[1.16, -0.92, 0.3]}
          size={0.21}
          shape="crystal"
          color={palette.pink}
          label
        />
      )}
      {!pump && !channel && (
        <>
          <Part
            item="soluto"
            at={[step.id === "uniporte" ? 0 : -0.15, soluteY, 0.16]}
            size={0.13}
            shape="crystal"
            color={palette.pink}
            label
          />
          {step.id !== "uniporte" && (
            <Part
              item="sodio"
              at={[0.16, sodiumY, 0.16]}
              size={0.12}
              color={palette.orange}
              label
            />
          )}
        </>
      )}
    </group>
  );
}
