import type { ComponentType } from "react";
import { SceneContext, type SceneProps } from "./parts";

const scenes = import.meta.glob<ComponentType<SceneProps>>("./cenas3d/*.tsx", {
  eager: true,
  import: "default",
});

export function SceneGeometry(props: SceneProps) {
  const Model = scenes[`./cenas3d/${props.id}.tsx`];
  return Model ? (
    <SceneContext.Provider value={props}>
      <Model {...props} />
    </SceneContext.Provider>
  ) : null;
}
