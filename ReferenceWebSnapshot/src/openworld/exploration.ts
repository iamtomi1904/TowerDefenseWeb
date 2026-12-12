export interface MapPin {id:string;x:number;z:number;label:string;kind:'pin'|'town'|'cave'|'ruin'|'camp'|'waystone'|'well'|'landmark'}
export interface ExplorationSave {version:2;chunks:Record<string,string>;pins:MapPin[];poi:MapPin[]}
const validKey=(k:unknown):k is string=>typeof k==='string'&&/^-?\d{1,6},-?\d{1,6}$/.test(k);
const validPin=(p:MapPin)=>p&&typeof p.id==='string'&&p.id.length<100&&typeof p.label==='string'&&p.label.length<=80&&[p.x,p.z].every(n=>Number.isFinite(n)&&Math.abs(n)<1e6)&&['pin','town','cave','ruin','camp','waystone','well','landmark'].includes(p.kind);
/** 64×64 discovery bits per region. Old arrays migrate without losing visited cells. */
export class Exploration {
  readonly cellSize=8;private bits=new Map<string,Uint8Array>();private versions=new Map<string,number>();private count=0;revision=0;
  readonly pins:MapPin[]=[];readonly poi=new Map<string,MapPin>();
  get cells(){return {size:this.count};}
  private locate(gx:number,gz:number){const rx=Math.floor(gx/64),rz=Math.floor(gz/64);return {key:rx+','+rz,i:(gz-rz*64)*64+(gx-rx*64)};}
  private add(gx:number,gz:number){const {key,i}=this.locate(gx,gz);let b=this.bits.get(key);if(!b){b=new Uint8Array(512);this.bits.set(key,b);}const mask=1<<(i&7);if(!(b[i>>3]&mask)){b[i>>3]|=mask;this.count++;this.revision++;this.versions.set(key,(this.versions.get(key)??0)+1);}}
  region(rx:number,rz:number){const key=rx+','+rz,bits=this.bits.get(key);return bits?{bits,revision:this.versions.get(key)??1}:null;}
  reveal(x:number,z:number,radius=36){
    if(![x,z,radius].every(Number.isFinite)||Math.abs(x)>=1e6||Math.abs(z)>=1e6||radius<=0)return;
    radius=Math.min(512,radius);const gx=Math.floor(x/8),gz=Math.floor(z/8),r=Math.ceil(radius/8);
    for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(Math.hypot(a,b)*8<=radius)this.add(gx+a,gz+b);
  }
  seen(x:number,z:number){if(!Number.isFinite(x)||!Number.isFinite(z))return false;const {key,i}=this.locate(Math.floor(x/8),Math.floor(z/8)),b=this.bits.get(key);return !!b&&!!(b[i>>3]&(1<<(i&7)));}
  discover(pin:MapPin){if(!validPin(pin)||this.poi.has(pin.id))return false;this.poi.set(pin.id,{...pin});this.revision++;return true;}
  addPin(x:number,z:number,label='Địa điểm đã ghim'){
    if(this.pins.length>=32||!this.seen(x,z))return false;
    this.pins.push({id:'pin:'+this.revision+':'+this.pins.length,x,z,kind:'pin',label:label.slice(0,80)});this.revision++;return true;
  }
  removePin(id:string){const i=this.pins.findIndex(p=>p.id===id);if(i<0)return false;this.pins.splice(i,1);this.revision++;return true;}
  snapshot():ExplorationSave {const chunks:Record<string,string>={};for(const [key,bytes]of this.bits)chunks[key]=btoa(String.fromCharCode(...bytes));return {version:2,chunks,pins:this.pins.map(p=>({...p})),poi:[...this.poi.values()].map(p=>({...p}))};}
  restore(value:unknown){
    this.bits.clear();this.versions.clear();this.count=0;this.pins.length=0;this.poi.clear();this.revision++;
    if(Array.isArray(value)){for(const k of value.slice(0,1000000))if(validKey(k)){const [x,z]=k.split(',').map(Number);this.add(x,z);}return;}
    const v=value as ExplorationSave;if(!v||v.version!==2||!v.chunks||typeof v.chunks!=='object')return;
    for(const [key,data]of Object.entries(v.chunks).slice(0,8192)){
      if(!validKey(key)||typeof data!=='string'||! /^[A-Za-z0-9+/]{683}=$/.test(data))continue;
      let decoded:string;try{decoded=atob(data);}catch{continue;}if(decoded.length!==512)continue;
      const bytes=Uint8Array.from(decoded,c=>c.charCodeAt(0));this.bits.set(key,bytes);this.versions.set(key,1);
      for(const byte of bytes)for(let i=0;i<8;i++)this.count+=(byte>>i)&1;
    }
    if(Array.isArray(v.pins))for(const p of v.pins.slice(0,32))if(validPin(p))this.pins.push({...p});
    if(Array.isArray(v.poi))for(const p of v.poi.slice(0,50000))if(validPin(p))this.poi.set(p.id,{...p});
  }
}
