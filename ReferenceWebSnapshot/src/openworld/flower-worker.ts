/// <reference lib="webworker" />
import {FlowerJobs,type FlowerJob} from './flower-job.ts';
const jobs=new FlowerJobs();
self.onmessage=(event:MessageEvent<FlowerJob>)=>{const job=event.data;
 try{const result=jobs.run(job);self.postMessage(result,{transfer:[result.data.buffer,result.meta.buffer]});}
 catch(error){self.postMessage({id:job.id,epoch:job.epoch,code:job.code,error:String(error)});}
};
