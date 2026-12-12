import {FOREST, type NatureKind} from './forest-data.ts';
import type {PropRule} from './presets';

/** Broad stands of trees, a low understory and separate mineral fields. */
export function originForestRules(): PropRule[] {
  return (Object.keys(FOREST) as NatureKind[]).map(kind => {
    const resource=FOREST[kind];
    const common=['nature_pine','nature_oak','nature_birch','nature_grass','nature_boulder'].includes(kind);
    return {kind,density:!resource.ecology.enabled?0:resource.tree?(common?0.055:0.01):resource.mineral?(common?0.024:0.008):0.015,
      minHeight:resource.ecology.elevation[0],maxHeight:resource.ecology.elevation[1],maxSlope:resource.ecology.maxSlope,
      minSpacing:resource.tree?3.0:resource.mineral?1.8:0.9,scaleRange:[0.8,1.2],
      colliderRadius:resource.tree?0.45:resource.mineral?0.55:0} satisfies PropRule;
  });
}
