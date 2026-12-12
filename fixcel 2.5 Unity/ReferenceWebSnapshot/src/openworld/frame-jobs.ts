/** Cooperatively install prepared scenery; cancelled jobs cannot resurrect unloaded chunks. */
export class FrameJobs {
 private jobs=new Map<string,Generator<void,void>>();
 get size(){return this.jobs.size;}has(key:string){return this.jobs.has(key);}
 add(key:string,job:Generator<void,void>){if(!this.jobs.has(key))this.jobs.set(key,job);}
 cancel(key:string){this.jobs.get(key)?.return();this.jobs.delete(key);}
 retain(keys:ReadonlySet<string>){for(const key of this.jobs.keys())if(!keys.has(key))this.cancel(key);}
 clear(){for(const key of this.jobs.keys())this.cancel(key);}
 run(budget=2,now:()=>number=()=>performance.now()){
  const start=now();let steps=0;for(const [key,job]of this.jobs){while(!steps||now()-start<budget){const result=job.next();steps++;if(result.done){this.jobs.delete(key);break;}}if(now()-start>=budget)break;}return steps;
 }
}
