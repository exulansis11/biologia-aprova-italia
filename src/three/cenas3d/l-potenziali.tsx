import { Html } from "@react-three/drei";
import { sceneData } from "../data";
import { Part, palette, type SceneProps } from "../parts";

const nodes = [-1.48, 0, 1.48];
const axonStages = ["repouso", "inicio", "subida", "repolarizacao", "retorno"];
const trace = [
  [0, -70],
  [0.6, -70],
  [1.05, -64],
  [1.38, -55],
  [1.63, -33],
  [1.92, 13],
  [2.12, 30],
  [2.32, 22],
  [2.57, -12],
  [2.94, -54],
  [3.26, -72],
  [3.6, -81],
  [4.04, -78],
  [4.52, -73],
  [5, -70],
];
const ranges = [
  [0, 0.6],
  [0.6, 1.38],
  [1.38, 2.12],
  [2.12, 3.26],
  [3.26, 5],
];
const chartX = (time: number) => 38 + time * 31.8;
const chartY = (voltage: number) => 14 + (35 - voltage) * 0.53;

function VoltageChart({
  stage,
  phase,
  id,
  onSelect,
}: SceneProps & { stage: number }) {
  const [start, end] = ranges[stage];
  const time = start + (end - start) * phase;
  const segment = trace.findIndex(([sampleTime]) => sampleTime >= time);
  const [previousTime, previousVoltage] = trace[Math.max(0, segment - 1)];
  const [nextTime, nextVoltage] = trace[Math.max(1, segment)];
  const voltage =
    previousVoltage +
    (nextVoltage - previousVoltage) *
      ((time - previousTime) / (nextTime - previousTime));
  return (
    <Html center position={[0, -1.22, 0.5]} style={{ pointerEvents: "none" }}>
      <button
        type="button"
        className="label3d"
        aria-label="Explorar a curva de voltagem no trecho central"
        onClick={() => onSelect(sceneData[id].estruturas.curva)}
        style={{
          background: "#112430",
          color: "#e8f5ff",
          borderColor: "#496879",
          pointerEvents: "auto",
          padding: 0,
        }}
      >
        <svg
          viewBox="0 0 208 103"
          width="208"
          height="103"
          aria-hidden="true"
          style={{ display: "block" }}
        >
          <text x="12" y="12" fontSize="10" fill="currentColor">
            Vm (mV) · trecho central
          </text>
          <path
            d="M38 17V78H197"
            stroke="currentColor"
            fill="none"
            opacity=".55"
          />
          {[30, 0, -70].map((value) => (
            <g key={value}>
              <text
                x="32"
                y={chartY(value) + 3}
                fontSize="10"
                fill="currentColor"
                textAnchor="end"
              >
                {value > 0 ? "+30" : value}
              </text>
              <path
                d={`M38 ${chartY(value)}H197`}
                stroke="currentColor"
                opacity=".18"
              />
            </g>
          ))}
          <polyline
            points={trace
              .map(([x, y]) => `${chartX(x)},${chartY(y)}`)
              .join(" ")}
            fill="none"
            stroke="#79dbf6"
            strokeWidth="2"
          />
          <circle cx={chartX(time)} cy={chartY(voltage)} r="4" fill="#ffd280" />
          {[0, 1, 2, 3, 4, 5].map((value) => (
            <text
              key={value}
              x={chartX(value)}
              y={88}
              fontSize="9"
              fill="currentColor"
              textAnchor="middle"
            >
              {value}
            </text>
          ))}
          <text
            x="196"
            y="99"
            fontSize="10"
            fill="currentColor"
            textAnchor="end"
          >
            Tempo (ms)
          </text>
        </svg>
      </button>
    </Html>
  );
}

function Axon(props: SceneProps & { stage: number }) {
  const { stage, phase } = props;
  const pulse =
    stage === 0 ? -3 : stage === 4 ? 2.75 : -2.23 + (stage - 1 + phase) * 1.49;
  return (
    <group>
      <Part
        item="axonio"
        at={[0, 0.66, 0]}
        size={[0.42, 4.1, 0.42]}
        shape="rod"
        rotate={[0, 0, Math.PI / 2]}
        color="#426a87"
      />
      {nodes.map((x, index) => {
        const position = pulse - x;
        const center = index === 1;
        const sodiumOpen = center
          ? stage === 2
          : stage > 0 && stage < 4 && position >= -0.75 && position < 0.72;
        const potassiumOpen = center
          ? stage === 3 || (stage === 4 && phase < 0.62)
          : stage > 0 && position >= 0.72 && position < 2.06;
        const moving = (phase * 1.9 + index * 0.21) % 1;
        return (
          <group key={x} position={[x, 0.67, 0]}>
            <Part
              item="canal-na"
              at={[-0.17, 0.03, 0.41]}
              shape="ring"
              size={0.16}
              color={sodiumOpen ? palette.orange : "#916b45"}
              label={index === 0}
            />
            {!sodiumOpen && (
              <Part
                item="canal-na"
                at={[-0.17, 0.03, 0.46]}
                size={[0.29, 0.09, 0.07]}
                shape="box"
                color={potassiumOpen ? palette.red : "#916b45"}
              />
            )}
            <Part
              item="canal-k"
              at={[0.18, 0.03, 0.41]}
              shape="ring"
              size={0.16}
              color={potassiumOpen ? palette.green : "#4a8172"}
              label={index === 2}
            />
            {!potassiumOpen && (
              <Part
                item="canal-k"
                at={[0.18, 0.03, 0.46]}
                size={[0.29, 0.09, 0.07]}
                shape="box"
                color="#4a8172"
              />
            )}
            {(sodiumOpen || potassiumOpen) && (
              <Part
                item={sodiumOpen ? "canal-na" : "canal-k"}
                at={[
                  sodiumOpen ? -0.17 : 0.18,
                  0.03,
                  sodiumOpen ? 1.02 - moving * 0.76 : 0.27 + moving * 0.75,
                ]}
                size={0.095}
                color={sodiumOpen ? palette.orange : palette.green}
              />
            )}
          </group>
        );
      })}
      {stage > 0 && stage < 4 && (
        <Part
          item="axonio"
          at={[Math.max(-1.94, Math.min(1.94, pulse)), 0.38, 0.46]}
          shape="crystal"
          size={0.13}
          color="#ffd37a"
        />
      )}
      <Part
        item="curva"
        at={[0, 0.06, 0.42]}
        shape="crystal"
        size={0.1}
        color={palette.blue}
      />
      <VoltageChart {...props} />
    </group>
  );
}

const vesicles = [
  [-0.62, 1.0, 0.12],
  [0.52, 1.03, 0.3],
  [-0.28, 0.76, 0.55],
];
const molecules = [-0.27, -0.12, 0.06, 0.21, 0.31];

function Synapse({ step, phase }: SceneProps) {
  const arrives = step.id === "terminal";
  const calcium = step.id === "calcio";
  const released = step.id === "exocitose" || step.id === "receptor";
  const bound = step.id === "receptor";
  const vesicleY = calcium ? 0.83 - 0.51 * phase : 0.83;
  const terminalSegments = released
    ? [
        [-1.5, -1.19],
        [-0.79, 0.02],
        [0.42, 1.5],
      ]
    : [
        [-1.5, -1.19],
        [-0.79, 1.5],
      ];
  return (
    <group>
      <Part
        item="terminal"
        at={[0, 1.04, -0.38]}
        size={[1.43, 0.74, 0.84]}
        color="#426a87"
        opacity={0.5}
      />
      {terminalSegments.map(([left, right]) => (
        <Part
          key={left}
          item="terminal"
          at={[(left + right) / 2, 0.18, 0]}
          shape="box"
          size={[right - left, 0.12, 1.23]}
          color="#507da3"
        />
      ))}
      <Part
        item="terminal"
        at={[0, 0.18, -0.39]}
        shape="box"
        size={[3, 0.12, 0.45]}
        color="#507da3"
      />
      <Part
        item="pos"
        at={[-0.76, -1.04, 0]}
        shape="box"
        size={[1.62, 0.17, 1.35]}
        color="#507d70"
        label
      />
      <Part
        item="pos"
        at={[1.0, -1.04, 0]}
        shape="box"
        size={[1.14, 0.17, 1.35]}
        color="#507d70"
      />
      <Part
        item="pos"
        at={[0, -1.04, -0.37]}
        shape="box"
        size={[3.14, 0.17, 0.61]}
        color="#507d70"
      />
      <Part
        item="canal-ca"
        at={[-0.99, 0.18, 0.4]}
        shape="ring"
        rotate={[Math.PI / 2, 0, 0]}
        size={0.23}
        color={arrives || calcium ? palette.green : "#547b77"}
        label
      />
      {!arrives && !calcium && (
        <Part
          item="canal-ca"
          at={[-0.99, 0.18, 0.4]}
          shape="box"
          size={[0.34, 0.09, 0.33]}
          color="#547b77"
        />
      )}
      {vesicles.map(([x, y, z], index) => (
        <Part
          key={index}
          item="vesicula"
          at={[x, y, z]}
          size={0.22}
          color="#9180d3"
          opacity={0.72}
        />
      ))}
      {released ? (
        <Part
          item="vesicula"
          at={[0.22, 0.12, 0.46]}
          shape="ring"
          rotate={[Math.PI / 2, 0, 0]}
          size={0.25}
          color={palette.violet}
          label
        />
      ) : (
        <Part
          item="vesicula"
          at={[0.22, vesicleY, 0.47]}
          size={0.25}
          color={palette.violet}
          label
        />
      )}
      {calcium &&
        molecules.map((_, index) => (
          <Part
            key={index}
            item="calcio"
            at={[
              -0.99 + (index % 2) * 0.08,
              -0.69 + 1.48 * ((phase + index * 0.15) % 1),
              0.4,
            ]}
            size={0.075}
            color={palette.green}
          />
        ))}
      {released &&
        molecules.map((x, index) => (
          <Part
            key={index}
            item="transmissor"
            at={[
              0.22 + x,
              bound && index < 3
                ? -0.77
                : 0.04 - 0.8 * ((phase + index * 0.17) % 1),
              0.48,
            ]}
            shape="crystal"
            size={0.085}
            color={palette.pink}
          />
        ))}
      <Part
        item="receptor"
        at={[0.24, -0.91, 0.48]}
        shape="ring"
        rotate={[Math.PI / 2, 0, 0]}
        size={0.29}
        color={bound ? palette.orange : "#916b45"}
        label
      />
      {bound ? (
        <Part
          item="receptor"
          at={[0.24, -0.61 - 0.83 * phase, 0.48]}
          size={0.09}
          color={palette.orange}
        />
      ) : (
        <Part
          item="receptor"
          at={[0.24, -0.91, 0.48]}
          shape="box"
          size={[0.37, 0.09, 0.35]}
          color="#916b45"
        />
      )}
    </group>
  );
}

export default function MembranePotentials(props: SceneProps) {
  const stage = axonStages.indexOf(props.step.id);
  return stage < 0 ? <Synapse {...props} /> : <Axon {...props} stage={stage} />;
}
