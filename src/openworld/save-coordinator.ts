interface StoragePort{getItem(key:string):string|null;setItem(key:string,value:string):void}
/** Compare-and-swap protects the shared save; a losing tab retains its own recovery copy. */
export class SaveCoordinator {
 private baseline:string|null;conflict=false;error=false;readonly recoveryKey:string;
 private storage:StoragePort;private key:string;
 constructor(storage:StoragePort,key:string,instance:string,baseline?:string|null){this.storage=storage;this.key=key;this.recoveryKey=key+':recovery:'+instance;try{this.baseline=baseline===undefined?storage.getItem(key):baseline;}catch{this.baseline=null;this.error=true;}}
 isCurrent(){try{return !this.error&&!this.conflict&&this.storage.getItem(this.key)===this.baseline;}catch{this.error=true;return false;}}
 write(value:string):'saved'|'conflict'|'error'{if(this.error)return 'error';try{if(this.conflict||this.storage.getItem(this.key)!==this.baseline){this.conflict=true;this.storage.setItem(this.recoveryKey,value);return 'conflict';}this.storage.setItem(this.key,value);this.baseline=value;return 'saved';}catch{this.error=true;return 'error';}}
}
