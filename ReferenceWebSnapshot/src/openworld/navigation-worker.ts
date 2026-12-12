/// <reference lib="webworker" />
import {TerrainField} from './terrain.ts';
import {reachableTargets,type ReachTarget} from './reachability.ts';
import type {TerrainPreset} from './presets.ts';
self.onmessage=(e:MessageEvent<{seed:number;preset:TerrainPreset;targets:ReachTarget[];radius:number}>)=>{try{const j=e.data,start=performance.now(),result=reachableTargets(new TerrainField(j.preset,j.seed),j.targets,j.radius);self.postMessage({...result,milliseconds:performance.now()-start});}catch(error){self.postMessage({error:String(error)});}};
