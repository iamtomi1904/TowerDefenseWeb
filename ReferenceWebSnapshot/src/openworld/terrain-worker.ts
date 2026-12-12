/// <reference lib="webworker" />
import {runTerrainJob,type TerrainJob} from './terrain-job.ts';
self.onmessage=(event:MessageEvent<TerrainJob>)=>{try{const result=runTerrainJob(event.data);const transfer:Transferable[]=[];for(const mesh of result.meshes){for(const a of Object.values(mesh.attributes))transfer.push(a.array.buffer);if(mesh.index)transfer.push(mesh.index.buffer);if(mesh.matrices)transfer.push(mesh.matrices.buffer);}self.postMessage(result,{transfer:[...new Set(transfer)]});}catch(error){self.postMessage({key:event.data.key,error:String(error)});}};
