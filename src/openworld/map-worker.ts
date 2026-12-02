/// <reference lib="webworker" />
import {MapRasterJobs,type MapRasterJob} from './map-job.ts';
const jobs=new MapRasterJobs();
self.onmessage=(event:MessageEvent<MapRasterJob>)=>{
 const job=event.data;try{const result=jobs.run(job);self.postMessage(result,{transfer:[result.rgba.buffer]});}catch(error){self.postMessage({key:job.key,revision:job.revision,epoch:job.epoch,error:String(error)});}
};
