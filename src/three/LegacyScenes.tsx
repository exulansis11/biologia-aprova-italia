import { useContext, useLayoutEffect, useMemo, useRef } from "react";
import { Html } from "@react-three/drei";
import { Object3D, Vector3, type InstancedMesh } from "three";
import { sceneData } from "./data";
import {
  flat,
  palette,
  Part,
  SceneContext,
  Strand,
  vertical,
  type Point,
} from "./parts";

function Lipid({
  at,
  sign = 1,
  bend = false,
  item = "lipid",
  label = false,
  scale = 1,
  rotate = vertical,
  single = false,
}: {
  at: Point;
  sign?: number;
  bend?: boolean;
  item?: string;
  label?: boolean;
  scale?: number;
  rotate?: Point;
  single?: boolean;
}) {
  return (
    <group position={at} rotation={rotate} scale={scale}>
      <Part
        item={item}
        at={[0, 0, 0]}
        color={sign === 1 ? palette.pink : palette.blue}
        size={0.12}
        label={label}
      />
      {(single ? [0] : [-1, 1]).map((direction) => (
        <Part
          key={direction}
          item={item}
          at={[direction * 0.06, -0.13 * sign, 0]}
          color={palette.violet}
          shape="rod"
          size={[0.025, 0.28, 0.025]}
          rotate={[0, 0, direction * -0.14 * sign]}
        />
      ))}
      {!single && (
        <Part
          item={item}
          at={[0.09 + (bend ? 0.08 : 0), -0.34 * sign, 0]}
          shape="rod"
          size={[0.025, 0.21, 0.025]}
          color={palette.violet}
          rotate={[0, 0, bend ? 0.85 * sign : 0.12 * sign]}
        />
      )}
      {!single && (
        <Part
          item={item}
          at={[-0.09, -0.34 * sign, 0]}
          shape="rod"
          size={[0.025, 0.21, 0.025]}
          color={palette.violet}
        />
      )}
    </group>
  );
}

function Bilayer({
  width = 7,
  depth = 4,
  motion = false,
  packing = false,
}: {
  width?: number;
  depth?: number;
  motion?: boolean;
  packing?: boolean;
}) {
  const { id, phase, options, labels, step, quality, onSelect } =
    useContext(SceneContext);
  const upper = useRef<InstancedMesh>(null);
  const lower = useRef<InstancedMesh>(null);
  const tails = useRef<InstancedMesh>(null);
  const lipid = sceneData[id].estruturas.lipid;
  const count = width * depth;
  const hot = options.temperature >= 50;
  const spread = packing
    ? 1 +
      (options.cis ? 0.13 : 0) +
      (hot ? 0.09 : 0) +
      (options.cholesterol ? (hot ? -0.04 : 0.09) : 0)
    : 1;
  const mobility = motion
    ? 0.15
    : packing && hot
      ? options.cholesterol
        ? 0.035
        : 0.08
      : 0;
  const cis = !packing || options.cis;
  useLayoutEffect(() => {
    if (!upper.current || !lower.current || !tails.current) return;
    const piece = new Object3D();
    function place(
      mesh: InstancedMesh,
      i: number,
      x: number,
      y: number,
      z: number,
      angle = 0,
    ) {
      piece.position.set(x, y, z);
      piece.rotation.z = angle;
      piece.updateMatrix();
      mesh.setMatrixAt(i, piece.matrix);
    }
    for (let i = 0; i < count; i++) {
      const x =
        ((i % width) - (width - 1) / 2) * 0.49 * spread +
        Math.sin(phase * 2 * Math.PI + i) * mobility;
      const z =
        (Math.floor(i / width) - (depth - 1) / 2) * 0.55 * spread +
        Math.cos(phase * 2 * Math.PI + i) * mobility;
      for (const [side, sign] of [1, -1].entries()) {
        const headY = sign * 0.47;
        const tail = (i * 2 + side) * 4;
        const bent = cis && (i + side) % 3 !== 0;
        place(side === 0 ? upper.current : lower.current, i, x, headY, z);
        place(
          tails.current,
          tail,
          x - 0.058,
          headY - sign * 0.125,
          z,
          0.12 * sign,
        );
        place(
          tails.current,
          tail + 1,
          x + 0.058,
          headY - sign * 0.125,
          z,
          -0.12 * sign,
        );
        place(tails.current, tail + 2, x - 0.08, headY - sign * 0.305, z);
        place(
          tails.current,
          tail + 3,
          x + (bent ? 0.14 : 0.08),
          headY - sign * 0.305,
          z,
          (bent ? 0.85 : 0.08) * sign,
        );
      }
    }
    for (const mesh of [upper.current, lower.current, tails.current]) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }, [width, depth, count, phase, spread, mobility, cis]);
  const select = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    onSelect(lipid);
  };
  const emissiveIntensity = step.destaque.includes("lipid") ? 0.27 : 0.02;
  return (
    <group>
      <instancedMesh
        ref={upper}
        args={[undefined, undefined, count]}
        onClick={select}
      >
        <sphereGeometry args={[0.12, quality === "high" ? 22 : 10, 8]} />
        <meshStandardMaterial
          color={palette.pink}
          emissive={palette.pink}
          emissiveIntensity={emissiveIntensity}
        />
      </instancedMesh>
      <instancedMesh
        ref={lower}
        args={[undefined, undefined, count]}
        onClick={select}
      >
        <sphereGeometry args={[0.12, quality === "high" ? 22 : 10, 8]} />
        <meshStandardMaterial
          color={palette.blue}
          emissive={palette.blue}
          emissiveIntensity={emissiveIntensity}
        />
      </instancedMesh>
      <instancedMesh
        ref={tails}
        args={[undefined, undefined, count * 8]}
        onClick={select}
      >
        <cylinderGeometry args={[0.025, 0.025, 0.23, 6]} />
        <meshStandardMaterial
          color={palette.violet}
          emissive={palette.violet}
          emissiveIntensity={emissiveIntensity}
        />
      </instancedMesh>
      {labels && (
        <Html
          center
          position={[(0.49 * (width - 1)) / 2, 0.74, (-0.55 * (depth - 1)) / 2]}
        >
          <button className="label3d" onClick={() => onSelect(lipid)}>
            {lipid.nome}
          </button>
        </Html>
      )}
    </group>
  );
}
function Cholesterol({ at, label = false }: { at: Point; label?: boolean }) {
  return (
    <group position={at}>
      {[0, 1, 2, 3].map((i) => (
        <Part
          key={i}
          item="chol"
          shape="ring"
          at={[i % 2 ? 0.08 : 0, -i * 0.1, 0]}
          size={0.09}
          color={palette.orange}
          label={label && i === 0}
        />
      ))}
    </group>
  );
}
function Sugar({
  item,
  at,
  label = false,
}: {
  item: string;
  at: Point;
  label?: boolean;
}) {
  return (
    <group position={at}>
      {(
        [
          [0, 0.1, 0],
          [0, 0.26, 0],
          [0.15, 0.4, 0],
          [-0.15, 0.4, 0],
        ] as Point[]
      ).map((p, i) => (
        <Part
          key={i}
          item={item}
          at={p}
          size={0.091}
          color={palette.green}
          label={label && i === 3}
        />
      ))}
    </group>
  );
}
function Liposome({
  item = "liposome",
  at = [0, 0, 0],
  size = 1.35,
  cutting = true,
}: {
  item?: string;
  at?: Point;
  size?: number;
  cutting?: boolean;
}) {
  return (
    <group position={at} scale={size}>
      <Part
        item={item}
        at={[0, 0, 0]}
        shape={cutting ? "shell" : "sphere"}
        size={1}
        color={palette.pink}
        opacity={0.84}
        label
      />
      <Part
        item={item}
        at={[0, 0, 0]}
        shape={cutting ? "shell" : "sphere"}
        size={0.82}
        color={palette.violet}
        opacity={0.91}
      />
      <Part
        item={item}
        at={[0, 0, 0]}
        size={0.74}
        color={palette.blue}
        opacity={0.25}
      />
      {cutting && (
        <Part
          item={item}
          at={[0, 0, 0]}
          size={1}
          shape="ring"
          color={palette.pink}
          rotate={[0, Math.PI / 2, 0]}
        />
      )}
    </group>
  );
}
export function Lipidi() {
  const { step, phase } = useContext(SceneContext);
  if (step.id === "amphi")
    return (
      <>
        <Lipid at={[-1.02, 0.65, 0]} bend scale={2.8} label />
        <Lipid at={[0.08, 0.65, -0.23]} scale={2.8} />
        <Lipid at={[1.1, 0.65, 0]} bend scale={2.8} />
      </>
    );
  if (step.id === "shapes")
    return (
      <>
        <group position={[-1.55, 0, 0]}>
          {Array.from({ length: 14 }, (_, i) => {
            const angle = (i * 2 * Math.PI) / 14;
            return (
              <Lipid
                key={i}
                at={[0.92 * Math.sin(-angle), 0.92 * Math.cos(angle), 0]}
                rotate={[0, 0, angle]}
                single
                scale={1.35}
                item="micelle"
                label={i === 0}
              />
            );
          })}
          <Part
            item="micelle"
            at={[0, 0, 0]}
            color={palette.violet}
            size={0.47}
          />
        </group>
        <group position={[1.25, 0, 0]}>
          <Bilayer width={5} depth={3} />
        </group>
      </>
    );
  if (step.id === "closed") return <Liposome />;
  if (step.id === "ratios")
    return (
      <>
        {[-1.45, 1.45].map((x, side) => (
          <group position={[x, 0, 0]} key={x}>
            <Bilayer width={5} depth={3} />
            {Array.from({ length: side ? 6 : 1 }, (_, i) => (
              <Part
                key={i}
                item="trans"
                at={[((i % 3) - 1) * 0.75, 0, i >= 3 ? -0.62 : 0.37]}
                shape="rod"
                size={[0.18, 1.23, 0.18]}
                color={palette.orange}
                label={i === 0}
              />
            ))}
          </group>
        ))}
      </>
    );
  return (
    <>
      <Bilayer />
      {(
        [
          [-0.66, 0.5, 0.6],
          [1.2, 0.5, -0.54],
        ] as Point[]
      ).map((at, index) => (
        <group position={at} key={index}>
          <Lipid item="glyco" at={[0, 0, 0]} />
          <Sugar item="glyco" at={[0, 0.06, 0]} label={index === 0} />
        </group>
      ))}
      {step.id === "fusion" ? (
        <>
          {phase < 0.85 && (
            <Liposome
              item="vesicle"
              at={[0, -1.72 + phase * 0.9, 0.25]}
              size={0.61 - phase * 0.16}
              cutting={false}
            />
          )}
          {phase > 0.42 && (
            <Part
              item="vesicle"
              at={[0, -0.43, 0.25]}
              shape="ring"
              size={0.2 + phase * 0.25}
              rotate={flat}
              color={palette.orange}
              label={phase >= 0.85}
            />
          )}
        </>
      ) : (
        <>
          <Cholesterol at={[0.2, 0.34, 0.49]} label />
          <Part
            item="trans"
            at={[-1, 0, -0.35]}
            color={palette.orange}
            size={[0.26, 0.74, 0.3]}
            label
          />
          <Part
            item="peri"
            at={[0.8, -0.65, 0.25]}
            color={palette.green}
            size={[0.31, 0.21, 0.23]}
            label
          />
        </>
      )}
    </>
  );
}
function Helix({
  item,
  at,
  horizontal = false,
  color = palette.orange,
  label = false,
}: {
  item: string;
  at: Point;
  horizontal?: boolean;
  color?: string;
  label?: boolean;
}) {
  const points = Array.from(
    { length: 26 },
    (_, i): Point => [
      Math.cos(i * 0.73) * 0.12,
      (i - 12.5) * 0.049,
      Math.sin(i * 0.73) * 0.12,
    ],
  );
  return (
    <group position={at} rotation={horizontal ? [0, 0, Math.PI / 2] : vertical}>
      <Strand item={item} points={points} color={color} radius={0.064} />
      <Part
        item={item}
        at={[0, horizontal ? 0 : 0.53, 0]}
        size={0.13}
        color={color}
        label={label}
      />
    </group>
  );
}
export function Mosaico() {
  const { step, phase, options } = useContext(SceneContext);
  const diffusion = step.id === "diffusion";
  const packing = step.id === "packing";
  const anchors = ["anchors", "topology"].includes(step.id);
  const dx = diffusion ? Math.sin(phase * 6.28) * 0.43 : 0;
  return (
    <>
      <Bilayer width={8} motion={diffusion} packing={packing} />
      {packing ? (
        options.cholesterol &&
        [-1.5, -0.7, 0.15, 0.9, 1.55].map((x, i) => (
          <Cholesterol key={x} at={[x, 0.37, 0.33]} label={i === 2} />
        ))
      ) : (
        <>
          <Helix item="single" at={[-1.06 + dx, 0, -0.35 + dx / 2]} label />
          {diffusion ? (
            <>
              <Helix item="single" at={[1.17, 0, 0.39]} color={palette.blue} />
              <Strand
                item="cyto"
                points={[
                  [1.17, -0.55, 0.39],
                  [1.17, -0.9, 0.39],
                  [0.7, -1.13, 0.65],
                ]}
                radius={0.08}
                color={palette.green}
              />
              <Strand
                item="cyto"
                points={[
                  [-1.65, -1.16, 0.8],
                  [-0.4, -1.12, 0.59],
                  [0.7, -1.13, 0.65],
                  [1.7, -1.14, 0.85],
                ]}
                radius={0.08}
                color={palette.green}
              />
              <Part
                item="cyto"
                at={[0.7, -1.13, 0.65]}
                size={0.12}
                color={palette.green}
                label
              />
            </>
          ) : (
            <>
              <group position={[0.12, 0, -0.34]}>
                {[-0.31, 0, 0.31].map((x, i) => (
                  <Helix
                    key={i}
                    item="multi"
                    at={[x, 0, i % 2 ? 0.17 : 0]}
                    color={palette.blue}
                    label={i === 1}
                  />
                ))}
              </group>
              <Part
                item="barrel"
                at={[1.29, 0, -0.31]}
                shape="tube"
                size={[0.31, 1.15, 0.31]}
                color={palette.green}
                label
              />
            </>
          )}
          {anchors && (
            <>
              <Helix
                item="amphi"
                at={[-0.93, -0.46, 0.62]}
                horizontal
                color={palette.blue}
                label
              />
              <Part
                item="anchor"
                at={[0.18, -0.71, 0.66]}
                size={[0.25, 0.16, 0.18]}
                label
              />
              <Strand
                item="anchor"
                points={[
                  [0.18, -0.68, 0.66],
                  [0.18, -0.43, 0.66],
                  [0.26, -0.2, 0.66],
                ]}
                color={palette.pink}
              />
              <Part
                item="gpi"
                at={[1.38, 0.8, 0.62]}
                size={[0.22, 0.17, 0.19]}
                color={palette.orange}
                label
              />
              <Strand
                item="gpi"
                points={[
                  [1.38, 0.84, 0.62],
                  [1.32, 0.52, 0.62],
                  [1.44, 0.25, 0.62],
                ]}
                color={palette.orange}
              />
              <Part
                item="peri"
                at={[-1.05, -0.65, -0.33]}
                size={[0.24, 0.15, 0.18]}
                color={palette.green}
                label
              />
            </>
          )}
          {step.id === "topology" && (
            <>
              {[-1.62, -0.82, -0.08, 0.57, 1.15].map((x, i) => (
                <Sugar
                  key={x}
                  item="coat"
                  at={[x, 0.52, -0.84 + 0.12 * (i % 2)]}
                  label={i === 1}
                />
              ))}
              <Strand
                item="ss"
                points={[
                  [0.17, 0.56, -0.34],
                  [0.28, 0.94, -0.34],
                  [0.52, 0.83, -0.34],
                  [0.42, 0.55, -0.34],
                ]}
                color={palette.orange}
                radius={0.055}
              />
              <Part
                item="ss"
                at={[0.39, 0.9, -0.34]}
                size={0.13}
                color={palette.orange}
                label
              />
            </>
          )}
        </>
      )}
    </>
  );
}

export function Nucleo() {
  const { step, mode, phase } = useContext(SceneContext);
  const importing = mode === "import";
  const crossing = ["cross", "out", "return"].includes(step.id);
  const fromTop = ["out", "return"].includes(step.id);
  const movingY = crossing
    ? (fromTop ? 1 : -1) * (1.25 - phase * 2.5)
    : ["bind", "hydrolysis", "unload"].includes(step.id)
      ? -1.18
      : 1.18;
  const leaveCargo = [
    "release",
    "return",
    "hydrolysis",
    "unload",
    "reuse",
  ].includes(step.id);
  return (
    <>
      {[-0.28, 0.28].map((y) => (
        <group key={y}>
          {[-1, 1].map((sign) => (
            <Part
              key={sign}
              item="envelope"
              shape="box"
              at={[sign * 1.58, y, 0]}
              size={[1.92, 0.12, 2.05]}
              opacity={0.6}
              color={palette.violet}
              label={y > 0 && sign < 0}
            />
          ))}
          <Part
            item="pore"
            shape="ring"
            at={[0, y, 0]}
            rotate={flat}
            size={0.65}
            color={palette.blue}
            label={y > 0}
          />
        </group>
      ))}
      <Part
        item="pore"
        at={[0, 0, 0]}
        shape="tube"
        size={[0.65, 0.55, 0.65]}
        opacity={0.42}
        color={palette.blue}
      />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return (
          <Strand
            key={i}
            item="pore"
            color={palette.green}
            points={[
              [Math.cos(a) * 0.55, -0.27, Math.sin(a) * 0.55],
              [Math.cos(a + 0.8) * 0.19, 0, Math.sin(a + 0.8) * 0.19],
              [Math.cos(a + 0.35) * 0.55, 0.27, Math.sin(a + 0.35) * 0.55],
            ]}
          />
        );
      })}
      <Part
        item="nucleolus"
        at={[-1.54, 1.15, -0.32]}
        size={[0.47, 0.35, 0.42]}
        color={palette.pink}
        label
      />
      {[1, -1].map((sign) => (
        <group key={sign}>
          {[0, 1, 2, 3].map((i) => (
            <Part
              item={sign === 1 ? "gtp" : "gdp"}
              key={i}
              at={[
                1.41 + 0.28 * (i % 2),
                sign * (0.75 + 0.34 * Math.floor(i / 2)),
                -0.46 + 0.24 * i,
              ]}
              size={0.13}
              color={sign === 1 ? palette.green : palette.orange}
              label={i === 2}
            />
          ))}
        </group>
      ))}
      <Part
        item={importing ? "imp" : "exp"}
        at={[-0.14, movingY, 0.05]}
        size={[0.29, 0.19, 0.22]}
        color={palette.blue}
        shape="crystal"
        label
      />
      {["return", "assemble", "out"].includes(step.id) && (
        <Part
          item="gtp"
          at={[-0.13, movingY, -0.2]}
          size={0.115}
          color={palette.green}
        />
      )}
      <Part
        item="cargo"
        at={[
          leaveCargo ? -0.77 : 0.16,
          leaveCargo ? (importing ? 1.22 : -1.22) : movingY,
          0.12,
        ]}
        size={0.19}
        shape="crystal"
        color={palette.orange}
        label
      />
    </>
  );
}

const mitoPorts = {
  tom: [0, 1.31, 0.25],
  tim23: [0, 0.76, 0.25],
  sam: [-1.5, 1.05, 0.3],
  tim22: [0.91, 0.67, 0.25],
  oxa: [-0.94, -0.52, 0.35],
} satisfies Record<string, Point>;
export function Mitocondri() {
  const { step, phase, mode } = useContext(SceneContext);
  const precursor = step.id === "precursor";
  const y =
    (
      {
        precursor: 1.85,
        tom: 1.37,
        tim23: 0.89,
        hsp: 0.53,
        cut: 0.22,
      } as Record<string, number>
    )[step.id] ?? 0.5;
  return (
    <>
      <Part
        item="outer"
        shape="shell"
        at={[0, 0, -0.28]}
        color={palette.pink}
        size={[2.44, 1.36, 1.1]}
        opacity={0.55}
        label
      />
      <Part
        item="space"
        shape="ring"
        at={[0, 0, -0.32]}
        color={palette.blue}
        size={[2.24, 1.22, 0.2]}
        opacity={0.52}
      />
      <Part
        item="inner"
        shape="shell"
        at={[0, -0.04, -0.29]}
        color={palette.violet}
        size={[2.02, 0.86, 0.91]}
        opacity={0.62}
        label
      />
      <Part
        item="matrix"
        at={[0, -0.08, -0.4]}
        color={palette.dark}
        size={[1.88, 0.7, 0.62]}
        opacity={0.58}
      />
      <Strand
        item="inner"
        color={palette.violet}
        radius={0.095}
        points={[
          [-1.83, 0.37, -0.04],
          [-1.55, 0.59, -0.04],
          [-1.2, 0.52, -0.04],
          [-1.26, -0.43, -0.04],
          [-0.99, -0.55, -0.04],
          [-0.78, 0.54, -0.04],
          [-0.39, 0.73, -0.04],
          [0.36, 0.75, -0.04],
          [0.55, -0.49, -0.04],
          [0.89, -0.46, -0.04],
          [0.97, 0.61, -0.04],
          [1.43, 0.55, -0.04],
          [1.85, 0.3, -0.04],
        ]}
      />
      {Object.entries(mitoPorts).map(([item, pos]) => (
        <Part
          key={item}
          item={item}
          at={pos}
          shape="ring"
          size={0.23}
          rotate={flat}
          color={
            item === "tom" || item === "sam" ? palette.orange : palette.green
          }
          label
        />
      ))}
      {mode === "matrix" ? (
        <>
          <Strand
            item="signal"
            color={palette.orange}
            radius={0.06}
            points={[
              [-0.54, y + 0.37, 0.55],
              [-0.25, y + 0.29, 0.42],
              [-0.19, y + 0.07, 0.3],
              [0, y - 0.16 * phase, 0.26],
            ]}
          />
          <Part
            item="signal"
            shape="rod"
            at={[step.id === "cut" ? 0.34 : 0, y - 0.16 * phase, 0.26]}
            size={[0.085, 0.22, 0.085]}
            color={palette.red}
            label={precursor}
          />
          <Part
            item="hsp"
            at={[0.17, 0.39, 0.34]}
            size={[0.19, 0.16, 0.16]}
            shape="crystal"
            color={palette.blue}
            label={step.id === "hsp"}
          />
          <Part
            item="cut"
            at={[-0.26, 0.12, 0.38]}
            size={[0.18, 0.16, 0.18]}
            shape="crystal"
            color={palette.green}
            label={step.id === "cut"}
          />
        </>
      ) : step.id === "oxa" ? (
        <Strand
          item="oxa"
          points={[
            [-0.28, -0.3, 0.43],
            [-0.57, -0.26 - 0.1 * phase, 0.43],
            [-0.82, -0.39, 0.38],
            mitoPorts.oxa,
          ]}
          radius={0.085}
          color={palette.orange}
        />
      ) : (
        <Strand
          item={step.id}
          color={palette.orange}
          radius={0.085}
          points={[
            mitoPorts.tom,
            [-0.12, 1.02, 0.3],
            [step.id === "sam" ? -0.75 : 0.44, 0.89, 0.38],
            mitoPorts[step.id as "sam" | "tim22"],
          ]}
        />
      )}
    </>
  );
}

export function Perossisomi() {
  const { step, mode, phase } = useContext(SceneContext);
  const zell = mode === "zellweger";
  const importing = mode === "import";
  const cargoX =
    step.id === "skl" ? 2 : step.id === "cross" ? 1.72 - phase * 0.7 : 0.69;
  const recycle = step.id === "recycle";
  return (
    <>
      <Part
        item="membrane"
        at={[0, 0, 0]}
        shape="shell"
        size={[1.65, 1.28, 1.12]}
        color={palette.pink}
        opacity={0.61}
        label
      />
      {zell ? (
        Array.from({ length: 16 }, (_, i) => {
          const a = i * 2.4;
          return (
            <Part
              key={i}
              item="substrate"
              at={[
                Math.cos(a) * (1.77 + phase * 0.16),
                Math.sin(a) * 1.54,
                0.15 + (i % 4) * 0.2,
              ]}
              size={0.095}
              color={palette.orange}
              label={i === 2}
            />
          );
        })
      ) : (
        <>
          <Part
            item="crystal"
            at={[-0.48, -0.22, 0.12]}
            shape="crystal"
            size={[0.44, 0.52, 0.39]}
            color={palette.violet}
            label
          />
          {importing && (
            <>
              <Part
                item="pore"
                at={[1.46, 0.26, 0.22]}
                shape="ring"
                rotate={[0, Math.PI / 2, 0]}
                size={0.27}
                color={palette.blue}
                label
              />
              <Part
                item="pex5"
                at={[
                  step.id === "skl"
                    ? 2.18
                    : recycle
                      ? 1.55 + phase * 0.8
                      : 1.52,
                  0.57,
                  0.3,
                ]}
                shape="crystal"
                size={0.22}
                color={palette.blue}
                label
              />
              {[0, 1, 2].map((i) => (
                <Part
                  key={i}
                  item="cargo"
                  at={[cargoX, 0.15 + (i === 1 ? 0.22 : 0), 0.18 + i * 0.15]}
                  shape="sphere"
                  size={0.145}
                  color={palette.orange}
                  label={i === 2}
                />
              ))}
              {["ub", "recycle"].includes(step.id) && (
                <Part
                  item="ub"
                  at={[recycle ? 1.55 + phase * 0.8 : 1.52, 0.81, 0.32]}
                  size={0.105}
                  color={palette.red}
                  shape="crystal"
                  label
                />
              )}
              {recycle && (
                <Part
                  item="atp"
                  at={[1.98, 1.06, 0.29]}
                  shape="ring"
                  size={0.22}
                  color={palette.green}
                  label
                />
              )}
            </>
          )}
          {step.id === "oxid" && (
            <>
              <Part
                item="oxid"
                at={[0.32, 0.4, 0.3]}
                shape="crystal"
                size={0.25}
                color={palette.green}
                label
              />
              <Part
                item="oxid"
                at={[0.89, -0.37, 0.28]}
                shape="crystal"
                size={0.23}
                color={palette.blue}
              />
            </>
          )}
          {step.id === "er" && (
            <>
              <Strand
                item="er"
                points={[
                  [-2.55, 0.83, 0.06],
                  [-2.19, 0.87, 0.06],
                  [-2.02, 0.67, 0.06],
                  [-2.18, 0.42, 0.06],
                  [-2.52, 0.41, 0.06],
                ]}
                color={palette.green}
                radius={0.105}
              />
              <Part
                item="er"
                at={[-2 + phase * 0.57, 0.12, 0.26]}
                size={0.28}
                opacity={0.69}
                color={palette.green}
                label
              />
            </>
          )}
          {step.id === "fission" && (
            <>
              <Part
                item="fission"
                at={[1.1 + phase * 1.17, -0.2, 0.2]}
                shape="shell"
                size={[0.75, 0.68, 0.56]}
                color={palette.pink}
                opacity={0.63}
                label
              />
              {phase < 0.55 && (
                <Part
                  item="fission"
                  at={[1.37, -0.2, 0.19]}
                  size={[0.49, 0.33, 0.35]}
                  color={palette.pink}
                  opacity={0.6}
                />
              )}
            </>
          )}
        </>
      )}
    </>
  );
}
