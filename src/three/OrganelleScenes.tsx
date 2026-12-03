import { useContext } from "react";
import {
  flat,
  palette,
  Part,
  SceneContext,
  Strand,
  vertical,
  type Point,
} from "./parts";

function Ribosome({
  item,
  at,
  label = false,
}: {
  item: string;
  at: Point;
  label?: boolean;
}) {
  const [x, y, z] = at;
  return (
    <>
      <Part
        item={item}
        at={[x, y, z]}
        size={[0.15, 0.105, 0.12]}
        color={palette.violet}
        label={label}
      />
      <Part
        item={item}
        at={[x + 0.035, y - 0.105, z]}
        size={[0.11, 0.065, 0.09]}
        color={palette.orange}
      />
    </>
  );
}

export function ReticoloRibosomi() {
  const { step, phase } = useContext(SceneContext);
  const inLumen = step.id === "lumen" || step.id === "glyco";
  const departing = step.id === "departure";
  const inVesicle = step.id === "bud" || departing;
  const cargoX = departing ? 1.5 + phase * 0.7 : 1.23 + phase * 0.3;
  return (
    <>
      <Part
        item="envelope"
        at={[-1.86, 0.3, 0]}
        size={[0.88, 1.07, 0.82]}
        shape="shell"
        color={palette.blue}
        opacity={0.62}
        label
      />
      <Part
        item="envelope"
        at={[-1.86, 0.3, 0]}
        size={[0.68, 0.88, 0.62]}
        shape="shell"
        color={palette.violet}
        opacity={0.5}
      />
      <Strand
        item="envelope"
        points={[
          [-2.07, 1.31, -0.22],
          [-1.15, 1.04, -0.2],
          [-0.87, 0.61, -0.17],
          [-0.43, 0.54, -0.12],
        ]}
        color={palette.blue}
        radius={0.15}
      />
      {[0.49, -0.06, -0.61].map((y, i) => (
        <group key={y}>
          <Part
            item="rer"
            at={[-0.22, y, 0]}
            size={[1.07, 0.15, 0.67]}
            color={palette.blue}
            opacity={0.48}
            label={i === 1}
          />
          {[-0.67, -0.23, 0.22, 0.52].map((x, j) => (
            <Ribosome
              key={x}
              item="bound"
              at={[x, y + 0.24, 0.25]}
              label={i === 0 && j === 2}
            />
          ))}
        </group>
      ))}
      <Strand
        item="rer"
        points={[
          [-0.95, 0.46, -0.27],
          [-1.1, 0.15, -0.31],
          [-0.95, -0.11, -0.28],
          [-1.11, -0.48, -0.25],
          [-0.88, -0.65, -0.23],
        ]}
        color={palette.blue}
        radius={0.13}
      />
      {[-0.45, 0.06, 0.52].map((offset) => (
        <Strand
          key={offset}
          item="rel"
          points={[
            [0.46, -0.62, 0],
            [1.03, -0.65, 0.05],
            [1.42, -0.53 + offset, -0.22],
            [1.87, -0.6 + offset, 0.05],
            [2.2, -0.61 + offset, -0.13],
          ]}
          color={palette.green}
          radius={0.085}
        />
      ))}
      <Part
        item="rel"
        at={[1.84, -0.53, 0.04]}
        size={0.095}
        color={palette.green}
        label
      />
      <Ribosome item="free" at={[1.71, 1.06, 0.36]} label />
      <Ribosome item="free" at={[2.23, 0.73, -0.14]} />
      {(inLumen || step.id === "synthesis") && (
        <Strand
          item="cargo"
          points={[
            [0.24, 0.65, 0.25],
            [0.28, 0.52, 0.32],
            [0.42, 0.47, 0.39],
            [0.55, 0.51, 0.33],
          ]}
          color={palette.orange}
        />
      )}
      {step.id === "glyco" &&
        [0, 1, 2].map((i) => (
          <Part
            key={i}
            item="sugar"
            at={[0.42 + i * 0.06, 0.48, 0.42 + i * 0.105]}
            size={0.07}
            shape="crystal"
            color={palette.pink}
            label={i === 2}
          />
        ))}
      {inVesicle && (
        <>
          <Part
            item="ves"
            at={[cargoX, 0.22, 0.33]}
            size={0.247}
            shape="shell"
            color={palette.green}
            opacity={0.72}
            label
          />
          <Part
            item="cargo"
            at={[cargoX, 0.22, 0.39]}
            size={0.095}
            color={palette.orange}
          />
        </>
      )}
      {departing &&
        [0.7, 0.86, 1.02, 1.18].map((y, i) => (
          <Part
            key={y}
            item="golgi"
            at={[2.12, y, -0.14]}
            size={[0.43, 0.058, 0.26]}
            color={palette.orange}
            opacity={0.78}
            label={i === 3}
          />
        ))}
    </>
  );
}

export function GolgiStack() {
  const { step, phase } = useContext(SceneContext);
  const cargoY =
    step.id === "process" ? 0.62 - phase * 1.17 : 1.07 - phase * 0.3;
  const colors = [
    palette.blue,
    palette.violet,
    palette.pink,
    palette.red,
    palette.orange,
  ];
  return (
    <>
      {colors.map((color, i) => {
        const y = 0.66 - 0.36 * i;
        const item =
          i === 0 ? "cis" : i === colors.length - 1 ? "trans" : "stack";
        return (
          <group key={color}>
            <Part
              item={item}
              at={[0, y, -0.15]}
              size={[1.28, 0.125, 0.67]}
              color={color}
              opacity={0.85}
              label={i === 0 || i === 4}
            />
            <Strand
              item={item}
              points={[
                [-1.29, y + 0.16, 0.05],
                [-0.75, y, 0.41],
                [0.05, y - 0.055, 0.51],
                [0.8, y + 0.02, 0.41],
                [1.27, y + 0.16, 0.05],
              ]}
              radius={0.104}
              color={color}
            />
          </group>
        );
      })}
      <Part
        item="arr"
        at={[-1.64 + phase * 0.59, 1.38 - phase * 0.22, 0.15]}
        size={0.25}
        shape="shell"
        color={palette.blue}
        opacity={0.65}
        label={step.id === "arrival"}
      />
      <Part
        item="glyco"
        at={[-0.29, cargoY, 0.61]}
        size={[0.18, 0.12, 0.12]}
        color={palette.orange}
        label={step.id === "process"}
      />
      {step.id === "process" &&
        Array.from({ length: 1 + Math.floor(phase * 3) }, (_, i) => (
          <Part
            key={i}
            item="glyco"
            at={[-0.2 + i * 0.11, cargoY + 0.09 + i * 0.062, 0.72]}
            size={0.071}
            shape="crystal"
            color={palette.green}
          />
        ))}
      {(["secret", "lyso", "mem"] as const).map((item, i) => (
        <Part
          key={item}
          item={item}
          at={[
            (i - 1) * (0.95 + phase * 0.28),
            -1.25 - phase * 0.26,
            0.2 + i * 0.22,
          ]}
          size={0.23}
          shape="shell"
          color={[palette.blue, palette.violet, palette.green][i]}
          opacity={0.76}
          label={step.id === "sort"}
        />
      ))}
      {step.id === "acrosome" && (
        <>
          <Part
            item="acro"
            at={[1.94, -0.13, 0.22]}
            size={[0.39, 0.67, 0.31]}
            color={palette.blue}
            opacity={0.47}
          />
          <Part
            item="acro"
            at={[1.94, 0.13, 0.26]}
            size={[0.39, 0.43, 0.31]}
            shape="shell"
            color={palette.orange}
            opacity={0.85}
            label
          />
        </>
      )}
    </>
  );
}

export function LisosomiPerossisomi() {
  const { step, phase } = useContext(SceneContext);
  const compare = step.id === "oxid";
  const fusion = step.id === "fusion";
  const auto = step.id === "autophagy" || fusion;
  const item = auto ? "auto" : step.id;
  const x = fusion ? 0.15 + phase * 0.97 : -1.16 + phase * 0.28;
  return (
    <>
      <Part
        item="lyso"
        at={[1.12, 0, 0]}
        size={0.93}
        shape="shell"
        color={palette.pink}
        opacity={0.7}
        label
      />
      {[-0.43, -0.25, -0.05, 0.18, 0.41, 0.55].map((offset, i) => (
        <Part
          key={offset}
          item="hydro"
          at={[1.12 + offset, Math.sin(i * 2) * 0.37, 0.32 + (i % 2) * 0.13]}
          size={0.1}
          shape="crystal"
          color={palette.orange}
          label={i === 1}
        />
      ))}
      {compare ? (
        <>
          <Part
            item="perox"
            at={[-1.17, 0, 0]}
            size={0.86}
            shape="shell"
            color={palette.green}
            opacity={0.72}
            label
          />
          {[-0.28, 0, 0.31].map((y, i) => (
            <Part
              key={y}
              item="cat"
              at={[-1.26 + i * 0.16, y, 0.34]}
              size={i === 1 ? 0.21 : 0.09}
              shape={i === 1 ? "crystal" : "sphere"}
              color={i === 1 ? palette.green : palette.blue}
              label={i === 1}
            />
          ))}
        </>
      ) : (
        <group position={[x, 0, 0]}>
          <Part
            item={item}
            at={[0, 0, 0]}
            size={auto ? 0.77 : 0.69}
            shape="shell"
            color={palette.blue}
            opacity={fusion ? 0.6 - phase * 0.44 : 0.67}
            label
          />
          {auto && (
            <Part
              item="auto"
              at={[0, 0, 0]}
              size={0.63}
              shape="shell"
              color={palette.violet}
              opacity={fusion ? 0.62 - phase * 0.48 : 0.6}
            />
          )}
          {step.id === "phago" || auto ? (
            <Part
              item={item}
              at={[0, 0, 0.24]}
              size={[0.25 - (fusion ? phase * 0.16 : 0), 0.39, 0.23]}
              color={auto ? palette.orange : palette.green}
              rotate={[0, 0, -0.61]}
            />
          ) : (
            Array.from({ length: step.id === "macro" ? 8 : 3 }, (_, i) => (
              <Part
                key={i}
                item={item}
                at={[Math.cos(i * 1.7) * 0.4, Math.sin(i * 1.7) * 0.43, 0.28]}
                size={0.071}
                color={step.id === "macro" ? palette.blue : palette.orange}
              />
            ))
          )}
        </group>
      )}
    </>
  );
}

export function MitoStructure() {
  const { step, phase } = useContext(SceneContext);
  if (step.id === "capture")
    return (
      <>
        <Part
          item="host"
          at={[-0.35, 0, 0]}
          size={[1.18, 1.31, 0.85]}
          shape="shell"
          color={palette.violet}
          opacity={0.55}
          label
        />
        <Part
          item="bact"
          at={[1.43 - phase * 1.34, 0.32, 0.55]}
          size={[0.46, 0.24, 0.23]}
          color={palette.orange}
          label
        />
      </>
    );
  const scale = step.id === "scale";
  return (
    <>
      <group
        position={scale ? [-1.88, 0, 0] : [0, 0, 0]}
        scale={scale ? 0.37 : 1}
      >
        <Part
          item="outer"
          at={[0, 0, 0]}
          size={[1.92, 0.97, 0.83]}
          shape="shell"
          color={palette.pink}
          opacity={0.67}
          label
        />
        <Part
          item="inter"
          at={[0, 0, 0]}
          size={[1.8, 0.87, 0.74]}
          shape="shell"
          color={palette.blue}
          opacity={0.29}
        />
        <Part
          item="inner"
          at={[0, 0, 0]}
          size={[1.63, 0.74, 0.64]}
          shape="shell"
          color={palette.orange}
          opacity={0.62}
        />
        <Part
          item="mat"
          at={[0, 0, -0.18]}
          size={[1.45, 0.58, 0.38]}
          color={palette.violet}
          opacity={0.38}
          label={step.id === "matrix"}
        />
        {[-1, -0.56, -0.12, 0.31, 0.71, 1.09].map((x, i) => (
          <Strand
            key={x}
            item="inner"
            points={[
              [x - 0.16, 0.57, -0.04],
              [x - 0.14, 0.19, 0.36],
              [x - 0.03, i % 2 ? -0.08 : -0.26, 0.59],
              [x + 0.13, 0.2, 0.37],
              [x + 0.16, 0.57, -0.04],
            ]}
            color={palette.orange}
            radius={0.072}
          />
        ))}
        {[-0.93, -0.39, 0.22, 0.81].map((x, i) => (
          <Part
            key={x}
            item="por"
            at={[x, 0.77 + (1 - Math.abs(x)) * 0.13, 0.26]}
            size={0.13}
            shape="ring"
            color={palette.blue}
            label={i === 2 && !scale}
          />
        ))}
        <Part
          item="dna"
          at={[-0.64, -0.27, 0.26]}
          size={[0.25, 0.17, 0.14]}
          shape="ring"
          color={palette.red}
          label={step.id === "matrix" || step.id === "integration"}
        />
        {[0.15, 0.45, 0.72].map((x, i) => (
          <Part
            key={x}
            item="ribo"
            at={[x, -0.36 + (i % 2) * 0.15, 0.38]}
            size={0.083}
            color={palette.green}
            label={step.id === "matrix" && i === 1}
          />
        ))}
      </group>
      {scale && (
        <>
          <Part
            item="chl"
            at={[0.55, 0, 0]}
            size={[1.75, 0.91, 0.79]}
            color={palette.green}
            shape="shell"
            opacity={0.68}
            label
          />
          {[-0.15, 0.5, 1.13].flatMap((x) =>
            [0, 1, 2].map((i) => (
              <Part
                key={x + ":" + i}
                item="chl"
                at={[x, -0.22 + i * 0.14, 0.24]}
                size={[0.31, 0.055, 0.27]}
                color={palette.dark}
              />
            )),
          )}
        </>
      )}
    </>
  );
}

export function Plastidi() {
  const { step, phase } = useContext(SceneContext);
  if (
    step.id === "precursor" ||
    step.id === "branches" ||
    step.id === "senescence"
  ) {
    const branches = step.id === "branches";
    return (
      <>
        <Part
          item="pro"
          at={[branches ? -1.92 : 0, 0, 0]}
          size={0.4}
          shape="shell"
          color={palette.violet}
          opacity={0.7}
          label={step.id !== "senescence"}
        />
        {(branches || step.id === "senescence") && (
          <>
            <Part
              item="grana"
              at={[branches ? 0.07 : -1.27, branches ? 0.95 : 0, 0]}
              size={[0.7, 0.38, 0.37]}
              shape="shell"
              color={palette.green}
              opacity={0.7}
              label
            />
            {[0, 1, 2].map((i) => (
              <Part
                key={i}
                item="grana"
                at={[
                  branches ? 0.07 : -1.27,
                  (branches ? 0.95 : 0) - 0.12 + i * 0.095,
                  0.22,
                ]}
                shape="rod"
                size={[0.23, 0.06, 0.23]}
                color={palette.dark}
              />
            ))}
          </>
        )}
        {branches && (
          <>
            <Part
              item="chrom"
              at={[0, -0.05, 0]}
              size={[0.62, 0.35, 0.37]}
              shape="shell"
              color={palette.orange}
              opacity={0.68}
              label
            />
            <Part
              item="chrom"
              at={[0, -0.05, 0.25]}
              size={0.2}
              shape="crystal"
              color={palette.red}
            />
            {[0, 1, 2].map((i) => (
              <group key={i}>
                <Part
                  item="leu"
                  at={[0.02 + i * 0.87, -1, 0]}
                  size={0.35}
                  shape="shell"
                  color={palette.blue}
                  opacity={0.63}
                  label={i === 1}
                />
                <Part
                  item="leu"
                  at={[0.02 + i * 0.87, -1, 0.22]}
                  size={[0.14, 0.16 + i * 0.035, 0.14]}
                  shape={i === 1 ? "crystal" : "sphere"}
                  color={[palette.violet, palette.pink, palette.orange][i]}
                />
              </group>
            ))}
            {[0.95, -0.05, -1].map((y) => (
              <Strand
                key={y}
                item="pro"
                points={[
                  [-1.55, 0, 0],
                  [-0.96, y * 0.63, 0],
                  [-0.59, y, 0],
                ]}
                color={palette.violet}
              />
            ))}
          </>
        )}
        {step.id === "senescence" && (
          <>
            <Strand
              item="ger"
              points={[
                [-0.61, 0, 0],
                [-0.1, 0.13, 0],
                [0.65, 0, 0],
              ]}
              color={palette.orange}
            />
            <Part
              item="ger"
              at={[1.25, 0, 0]}
              size={[0.67, 0.42, 0.42]}
              shape="shell"
              color={palette.orange}
              opacity={0.69}
              label
            />
            <Part
              item="ger"
              at={[1.25, 0, 0.27]}
              size={[0.22, 0.047, 0.16]}
              color={palette.dark}
            />
          </>
        )}
      </>
    );
  }
  const capture = step.id === "capture";
  return (
    <>
      {capture && (
        <Part
          item="host"
          at={[-0.71, 0, 0]}
          size={[1.65, 1.28, 0.94]}
          shape="shell"
          color={palette.blue}
          opacity={0.48}
          label
        />
      )}
      <group
        scale={capture ? 0.51 : 1}
        position={[capture ? 1.96 - phase * 2.15 : 0, 0, 0]}
      >
        {capture && (
          <Part
            item="alga"
            at={[0, 0, -0.1]}
            size={[2.34, 1.26, 1.06]}
            shape="shell"
            color={palette.violet}
            opacity={0.44}
            label
          />
        )}
        {(step.id === "layers" || step.id === "euglena") && (
          <Part
            item="extra"
            at={[0, 0, 0]}
            size={[1.94, 1.08, 0.92]}
            shape="shell"
            color={palette.blue}
            opacity={0.57}
            label
          />
        )}
        {step.id === "layers" && (
          <Part
            item="extra"
            at={[0, 0, 0]}
            size={[2.14, 1.27, 1.11]}
            shape="shell"
            color={palette.violet}
            opacity={0.43}
          />
        )}
        <Part
          item="out"
          at={[0, 0, 0]}
          size={[1.74, 0.91, 0.77]}
          shape="shell"
          color={palette.green}
          opacity={0.61}
          label={step.id === "anatomy"}
        />
        <Part
          item="in"
          at={[0, 0, 0]}
          size={[1.57, 0.76, 0.61]}
          shape="shell"
          color={palette.dark}
          opacity={0.63}
        />
        <Part
          item="stroma"
          at={[0, 0, -0.16]}
          size={[1.41, 0.61, 0.36]}
          color={palette.green}
          opacity={0.34}
        />
        {[-0.87, -0.29, 0.32, 0.89].flatMap((x, j) =>
          [0, 1, 2, 3].map((i) => (
            <Part
              key={x + ":" + i}
              item="grana"
              at={[x, -0.29 + i * 0.16 + (j % 2) * 0.14, 0.31 - (j % 2) * 0.23]}
              size={[0.25, 0.085, 0.24]}
              shape="rod"
              color={i % 2 ? palette.green : palette.dark}
              label={j === 2 && i === 3 && step.id === "anatomy"}
            />
          )),
        )}
      </group>
    </>
  );
}

export function Cytoskeleton() {
  const { step } = useContext(SceneContext);
  const centrioles = step.id === "centrioles";
  return (
    <>
      {!centrioles && (
        <>
          <Part
            item="cell"
            at={[0, 0, 0]}
            size={[2.3, 1.32, 0.82]}
            shape="shell"
            color={palette.blue}
            opacity={0.29}
          />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * 2 * Math.PI;
            const x = Math.cos(a) * 1.87;
            const y = Math.sin(a) * 1.06;
            return (
              <group key={i}>
                <Strand
                  item="act"
                  points={[
                    [x, y, 0.34],
                    [Math.cos(a + 0.29) * 1.8, Math.sin(a + 0.29) * 0.94, 0.52],
                    [
                      Math.cos(a + 0.61) * 1.89,
                      Math.sin(a + 0.61) * 1.06,
                      0.39,
                    ],
                  ]}
                  color={palette.red}
                  radius={0.026}
                />
                <Strand
                  item="mt"
                  points={[
                    [0.28, -0.11, 0.15],
                    [x * 0.57, y * 0.51, -0.05 + (i % 3) * 0.12],
                    [x, y, 0.12],
                  ]}
                  color={palette.green}
                  radius={0.048}
                />
                {i % 2 === 0 && (
                  <Strand
                    item="if"
                    points={[
                      [x * 0.81, y * 0.7, 0.26],
                      [y * 0.6, -x * 0.4, 0.49],
                      [-x * 0.77, -y * 0.88, 0.28],
                    ]}
                    color={palette.violet}
                    radius={0.032}
                  />
                )}
              </group>
            );
          })}
          {[-1.08, -0.94, -0.8, -0.66, 0.38, 0.91, 1.09].map((x, i) => (
            <Strand
              key={x}
              item="projections"
              points={[
                [x, 0.99, 0.3],
                [x + (i > 4 ? 0.17 : -0.055), 1.24, 0.34],
                [x + (i > 4 ? 0.25 : -0.075), i === 4 ? 1.65 : 1.43, 0.32],
              ]}
              color={palette.red}
              radius={0.038}
            />
          ))}
          <Part
            item="projections"
            at={[1.48, 0.94, 0.24]}
            size={[0.47, 0.12, 0.32]}
            color={palette.pink}
            opacity={0.6}
            rotate={[0, 0, 0.32]}
            label={step.id === "actin"}
          />
        </>
      )}
      <group
        position={centrioles ? [0, 0, 0] : [0.28, -0.11, 0.16]}
        scale={centrioles ? 1.42 : 0.43}
      >
        {[false, true].map((crossed) => (
          <group
            key={String(crossed)}
            position={crossed ? [0.61, -0.48, 0.021] : [-0.29, 0.38, 0]}
            rotation={crossed ? [0, 0, Math.PI / 2] : vertical}
          >
            {Array.from({ length: 9 }, (_, i) => (
              <group key={i} rotation={[0, i * ((2 * Math.PI) / 9), 0]}>
                {[0, 1, 2].map((n) => (
                  <Part
                    key={n}
                    item="cent"
                    at={[0.2 + n * 0.042, 0, n * 0.045]}
                    size={[0.041, 0.94, 0.041]}
                    shape="tube"
                    color={n === 0 ? palette.orange : palette.blue}
                    label={crossed && i === 0 && n === 0}
                  />
                ))}
              </group>
            ))}
          </group>
        ))}
      </group>
    </>
  );
}

export function NucleoInvolucro() {
  const { step } = useContext(SceneContext);
  return (
    <>
      <Part
        item="out"
        at={[-0.66, 0, 0]}
        size={[1.47, 1.28, 0.99]}
        shape="shell"
        color={palette.blue}
        opacity={0.66}
        label={step.id === "envelope"}
      />
      <Part
        item="space"
        at={[-0.66, 0, 0]}
        size={[1.37, 1.18, 0.89]}
        shape="shell"
        color={palette.green}
        opacity={0.32}
      />
      <Part
        item="in"
        at={[-0.66, 0, 0]}
        size={[1.28, 1.1, 0.81]}
        shape="shell"
        color={palette.violet}
        opacity={0.64}
      />
      <Part
        item="lam"
        at={[-0.66, 0, 0]}
        size={[1.19, 1.02, 0.72]}
        shape="shell"
        color={palette.pink}
        opacity={0.33}
      />
      <Part
        item="nucl"
        at={[-0.66, -0.03, 0.36]}
        size={[0.43, 0.36, 0.36]}
        color={palette.pink}
        label
      />
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i * Math.PI * 2) / 7;
        return (
          <Strand
            key={i}
            item="chrom"
            points={[
              [-0.66 + Math.cos(a) * 0.58, Math.sin(a) * 0.59, 0.32],
              [
                -0.66 + Math.cos(a + 0.29) * 0.87,
                Math.sin(a + 0.29) * 0.72,
                0.48,
              ],
              [
                -0.66 + Math.cos(a + 0.52) * 0.75,
                Math.sin(a + 0.52) * 0.69,
                0.15,
              ],
              [
                -0.66 + Math.cos(a + 0.9) * 0.94,
                Math.sin(a + 0.9) * 0.71,
                0.22,
              ],
            ]}
            color={palette.orange}
            radius={0.037}
          />
        );
      })}
      {[0.76, 0.27, -0.25].map((y, i) => (
        <group key={y}>
          <Part
            item="er"
            at={[1.46, y, -0.17]}
            size={[0.88, 0.12, 0.42]}
            color={palette.blue}
            opacity={0.66}
            label={step.id === "continuity" && i === 0}
          />
          <Strand
            item="er"
            points={[
              [0.26, y + 0.2, -0.25],
              [0.7, y + 0.09, -0.16],
              [1.25, y, -0.16],
              [2.1, y + 0.012, -0.22],
            ]}
            color={palette.blue}
            radius={0.09}
          />
          {[0.95, 1.4, 1.87].map((x) => (
            <Part
              key={x}
              item="er"
              at={[x, y + 0.14, 0.07]}
              size={0.09}
              color={palette.orange}
            />
          ))}
        </group>
      ))}
      {(
        [
          [-1.56, 0.76, 0.37],
          [-0.63, 1.1, 0.4],
          [-1.65, -0.66, 0.36],
        ] as Point[]
      ).map(([x, y, z], i) => (
        <group
          key={x}
          position={[x, y, z]}
          rotation={[i === 2 ? -0.47 : 0.47, 0, i === 1 ? 0 : -0.54]}
        >
          <Part
            item="pore"
            at={[0, 0.12, 0]}
            size={0.21}
            shape="ring"
            rotate={flat}
            color={palette.orange}
            label={step.id === "pores" && i === 1}
          />
          <Part
            item="pore"
            at={[0, -0.12, 0]}
            size={0.17}
            shape="ring"
            rotate={flat}
            color={palette.orange}
          />
          {[0, 1, 2, 3].map((j) => {
            const theta = (j * Math.PI) / 2;
            const px = Math.cos(theta) * 0.17;
            const pz = Math.sin(theta) * 0.17;
            return (
              <Strand
                key={j}
                item="pore"
                points={[
                  [px * 1.25, 0.29, pz * 1.25],
                  [px, 0.11, pz],
                  [px, -0.11, pz],
                  [px * 0.41, -0.27, pz * 0.41],
                ]}
                color={palette.orange}
                radius={0.026}
              />
            );
          })}
        </group>
      ))}
    </>
  );
}
