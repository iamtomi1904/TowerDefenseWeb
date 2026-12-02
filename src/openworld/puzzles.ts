export const BELL_MELODIES=[[0,2,1],[0,2,1,3],[3,1,0,2,3]] as const;
export const MENHIR_RUNES=['mam','thach','mon','thuy','re','mam','phong'] as const;
export const MENHIR_ORDER=[0,4,1,3,5,6,2] as const;
export const ARMILLARY_TARGET=[5,5,5] as const; // southwest, toward the Sunken Temple (§6 L07)
export const CRYSTAL_MIRRORS=[{x:1,z:2},{x:1,z:0},{x:3,z:0},{x:3,z:4}] as const;
export type PuzzleId='bells'|'circle'|'armillary'|'mirror'|'crystal'|'purify'|'floating'|'roots'|'mural';
const IDS:PuzzleId[]=['bells','circle','armillary','mirror','crystal','purify','floating','roots','mural'];
export interface PuzzleSave {version:1;solved:PuzzleId[];guide:number;bellRound:number;bellCursor:number;bellFailures:number;circleCursor:number;circleReset:number;armillary:number[];mirrors:number[];crystalClean:boolean;mirrorSeen:number;mirrorStep:number;purifyBurned:boolean[];purifyLit:boolean[];rootLit:boolean[];muralLit:boolean[];floatingStep:number;resonanceLeft?:number}
export interface PuzzleResult {accepted:boolean;solved?:PuzzleId;wrong?:boolean;ambush?:number;message:string}
const ok=(message:string):PuzzleResult=>({accepted:true,message});
const count=(n:unknown,max:number,fallback=0)=>Number.isInteger(n)&&Number(n)>=0&&Number(n)<=max?Number(n):fallback;
/** Logical positions and integer rotations are authoritative. Sprites never decide puzzle state. */
export class Puzzles {
  readonly solved=new Set<PuzzleId>();guide=0;bellRound=0;bellCursor=0;bellFailures=0;circleCursor=0;circleReset=0;
  armillary=[3,6,5];mirrors=[1,2,3,0];crystalClean=false;mirrorSeen=0;mirrorStep=0;
  purifyBurned=[false,false,false];purifyLit=[false,false,false];rootLit=[false,false,false];muralLit=[false,false,false];floatingStep=0;
  resonanceLeft=0;
  private finish(id:PuzzleId,message:string):PuzzleResult{if(this.solved.has(id))return {accepted:false,message:'Dấu ấn này đã thức dậy.'};this.solved.add(id);return {accepted:true,solved:id,message};}
  followWisp(index:number){if(index!==this.guide||this.guide>=3)return false;this.guide++;return true;}
  bell(index:number):PuzzleResult{
    if(this.solved.has('bells'))return {accepted:false,message:'Mộc Linh rung chuông chào bạn.'};if(this.guide<3)return {accepted:false,message:'Theo ba đốm ma trơi trước khi đáp lại tiếng chuông.'};
    if(index!==BELL_MELODIES[this.bellRound][this.bellCursor]){this.bellCursor=0;this.bellFailures++;return {accepted:true,wrong:true,message:this.bellFailures>=3?'Các chuông sáng chậm hơn. Hãy nhìn màu từng nốt.':'Tiếng chuông lạc nhịp. Nghe và nhìn lại giai điệu.'};}
    this.bellCursor++;if(this.bellCursor<BELL_MELODIES[this.bellRound].length)return ok('Nốt chuông hòa vào rừng.');this.bellCursor=0;this.bellRound++;
    return this.bellRound===3?this.finish('bells','Bốn chuông ngân vang. Ấn Mầm hiện trên phiến lá.'):ok('Mộc Linh đổi sang giai điệu tiếp theo.');
  }
  menhir(index:number):PuzzleResult{
    if(this.solved.has('circle'))return {accepted:false,message:'Bàn đá đã thức dậy.'};if(this.circleReset>0)return {accepted:false,message:'Chờ vòng đá lắng xuống: '+Math.ceil(this.circleReset)+' giây.'};
    if(index!==MENHIR_ORDER[this.circleCursor]){this.circleCursor=0;this.circleReset=3;return {accepted:true,wrong:true,ambush:2,message:'Vòng đá tắt. Hai slime trồi lên ở rìa sân.'};}
    this.circleCursor++;return this.circleCursor===7?this.finish('circle','Bàn đá mở ba hốc lớn. Ấn Môn hiện ra.'):ok('Rune sáng lam · '+this.circleCursor+'/7.');
  }
  rotateRing(index:number):PuzzleResult{if(this.solved.has('armillary')||index<0||index>2)return {accepted:false,message:'Thiên Cầu đã thẳng hàng.'};this.armillary[index]=(this.armillary[index]+1)%8;return this.armillary.every((n,i)=>n===ARMILLARY_TARGET[i])?this.finish('armillary','Ba ký hiệu hướng về đầm lầy. Mảnh Ấn thứ nhất hiện ra.'):ok('Vòng đồng xoay 45°.');}
  lookMirror(night:boolean,revealed:boolean):PuzzleResult{if(!night&&!revealed)return {accepted:false,message:'Mặt gương chỉ hiện đá bước vào ban đêm hoặc dưới Mắt Mạch.'};this.mirrorSeen=60;return ok('Bốn đá bước hiện trong 60 giây. Hãy đi theo ánh phản chiếu.');}
  stepMirror(index:number):PuzzleResult{if(this.solved.has('mirror')||this.mirrorSeen<=0)return {accepted:false,message:'Cần nhìn mặt gương trước.'};if(index!==this.mirrorStep)return {accepted:false,message:'Đá bước tiếp theo vẫn nằm dưới mặt gương.'};this.mirrorStep++;return this.mirrorStep===4?this.finish('mirror','Bọt nước dâng lên. Lươn Chúa đang trồi khỏi đáy hồ.'):ok('Ánh phản chiếu giữ bước chân · '+this.mirrorStep+'/4.');}
  cleanCrystal(light:boolean):PuzzleResult{
    if(this.crystalClean)return {accepted:false,message:'Mặt gương đã sạch.'};
    if(!light)return {accepted:false,message:'Gương bị Mục bám. Cần Ánh Lam.'};
    this.crystalClean=true;
    return this.checkCrystal('Lớp Mục bong khỏi mặt pha lê.');
  }
  rotateMirror(index:number):PuzzleResult{if(this.solved.has('crystal')||index<0||index>3)return {accepted:false,message:'Cửa rune đã mở.'};this.mirrors[index]=(this.mirrors[index]+1)%4;return this.checkCrystal('Gương xoay 90°.');}
  private checkCrystal(message:string):PuzzleResult{
    return this.crystalClean&&this.crystalBeam().reached?
      this.finish('crystal','Tia sáng xuyên bốn gương. Cửa rune mở, lộ Mảnh Ấn thứ ba.'):ok(message);
  }
  crystalBeam(){
    const directions=[[1,0],[0,-1],[-1,0],[0,1]],turns=[{from:0,to:1},{from:1,to:0},{from:0,to:3},{from:3,to:0}];
    let x=0,z=2,dir=0;const points=[{x,z}];let passed=0;
    for(let n=0;n<30;n++){x+=directions[dir][0];z+=directions[dir][1];if(x<0||z<0||x>4||z>4)break;points.push({x,z});if(x===4&&z===4)return {points,reached:passed===4};const i=CRYSTAL_MIRRORS.findIndex(m=>m.x===x&&m.z===z);if(i>=0){if(i===2&&!this.crystalClean)break;const turn=turns[this.mirrors[i]];if(turn.from!==dir)break;dir=turn.to;passed++;}}
    return {points,reached:false};
  }
  burnPillar(i:number,hasFire:boolean):PuzzleResult{if(i<0||i>2)return {accepted:false,message:'Không có cột này.'};if(this.purifyBurned[i])return {accepted:false,message:'Rễ trên cột này đã cháy.'};if(!hasFire)return {accepted:false,message:'Đốt rễ bằng đuốc đang cháy hoặc Ánh Lam.'};this.purifyBurned[i]=true;return ok('Rễ đen co lại, lộ chén thanh tẩy.');}
  offerPillar(i:number,pay:()=>boolean):PuzzleResult{if(i<0||i>2||!this.purifyBurned[i])return {accepted:false,message:'Cần đốt rễ đen trước.'};if(this.purifyLit[i])return {accepted:false,message:'Cột đã được thanh tẩy.'};if(!pay())return {accepted:false,message:'Cần 1 Nhựa Lam.'};this.purifyLit[i]=true;const r=this.purifyLit.every(Boolean)?this.finish('purify','Ba cột sáng. Hồ nhựa rút xuống, Vua Slime Mục thức dậy.'):ok('Cột thanh tẩy sáng lam. Hai slime bùn xuất hiện.');return {...r,ambush:2};}
  lightRoot(i:number,light:boolean):PuzzleResult{if(i<0||i>2||this.rootLit[i])return {accepted:false,message:'Đèn Rễ đã sáng.'};if(!light)return {accepted:false,message:'Mang Ánh Lam tới chiếc chén đá.'};this.rootLit[i]=true;return this.rootLit.every(Boolean)?this.finish('roots','Ba Đèn Rễ xé tấm khiên lá. Thủ Hộ Rễ run lên.'):ok('Đèn Rễ sáng · '+this.rootLit.filter(Boolean).length+'/3.');}
  lightMural(i:number,ember:boolean):PuzzleResult{if(i<0||i>2||this.muralLit[i])return {accepted:false,message:'Nấm đã sáng.'};if(!ember)return {accepted:false,message:'Cần mang Tàn Lửa.'};this.muralLit[i]=true;return this.muralLit.every(Boolean)?this.finish('mural','Bích họa hiện rõ: Mầm → Rễ → Thạch → Thủy → Mầm → Phong → Môn.'):ok('Nút rễ sáng lên.');}
  stepFloating(index:number):PuzzleResult{if(this.solved.has('floating')||index!==this.floatingStep)return {accepted:false,message:'Hãy bước lên đá tiếp theo.'};this.floatingStep++;return this.floatingStep===7?this.finish('floating','Gió ngân quanh bảy hòn đá. Bạn hiểu ấn Phong.'):ok('Nhịp gió · '+this.floatingStep+'/7.');}
  resetCrystalAngles(){if(this.solved.has('crystal'))return false;this.mirrors=[1,2,3,0];return true;}
  tick(dt:number){if(!Number.isFinite(dt)||dt<=0)return;this.resonanceLeft=Math.max(0,this.resonanceLeft-dt);this.circleReset=Math.max(0,this.circleReset-dt);this.mirrorSeen=Math.max(0,this.mirrorSeen-dt);if(this.mirrorSeen===0&&!this.solved.has('mirror'))this.mirrorStep=0;}
  reset(id:PuzzleId){if(this.solved.has(id))return false;if(id==='bells'){this.bellRound=0;this.bellCursor=0;}if(id==='circle'){this.circleCursor=0;this.circleReset=0;}if(id==='armillary')this.armillary=[3,6,5];if(id==='mirror'){this.mirrorSeen=0;this.mirrorStep=0;}if(id==='crystal'){this.mirrors=[1,2,3,0];this.crystalClean=false;}if(id==='purify'){this.purifyBurned.fill(false);this.purifyLit.fill(false);}if(id==='roots')this.rootLit.fill(false);if(id==='mural')this.muralLit.fill(false);if(id==='floating'){this.floatingStep=0;this.resonanceLeft=0;}return true;}
  snapshot():PuzzleSave{return {version:1,solved:[...this.solved],guide:this.guide,bellRound:this.bellRound,bellCursor:this.bellCursor,bellFailures:this.bellFailures,circleCursor:this.circleCursor,circleReset:this.circleReset,armillary:[...this.armillary],mirrors:[...this.mirrors],crystalClean:this.crystalClean,mirrorSeen:this.mirrorSeen,mirrorStep:this.mirrorStep,purifyBurned:[...this.purifyBurned],purifyLit:[...this.purifyLit],rootLit:[...this.rootLit],muralLit:[...this.muralLit],floatingStep:this.floatingStep,resonanceLeft:this.resonanceLeft};}
  restore(v:unknown){const s=v as PuzzleSave;if(s?.version!==1)return;this.solved.clear();if(Array.isArray(s.solved))for(const id of s.solved)if(IDS.includes(id))this.solved.add(id);this.guide=count(s.guide,3);this.bellRound=count(s.bellRound,2);this.bellCursor=count(s.bellCursor,4);if(this.bellCursor>=BELL_MELODIES[this.bellRound].length)this.bellCursor=0;this.bellFailures=count(s.bellFailures,100000);this.circleCursor=count(s.circleCursor,6);this.circleReset=Number.isFinite(s.circleReset)?Math.max(0,Math.min(3,s.circleReset)):0;
    if(Array.isArray(s.armillary)&&s.armillary.length===3)this.armillary=s.armillary.map(n=>count(n,7));if(Array.isArray(s.mirrors)&&s.mirrors.length===4)this.mirrors=s.mirrors.map(n=>count(n,3));this.crystalClean=s.crystalClean===true;this.mirrorSeen=Number.isFinite(s.mirrorSeen)?Math.max(0,Math.min(60,s.mirrorSeen)):0;this.mirrorStep=count(s.mirrorStep,4);this.floatingStep=count(s.floatingStep,7);this.resonanceLeft=Number.isFinite(s.resonanceLeft)?Math.max(0,Math.min(10,s.resonanceLeft!)):0;
    for(const key of ['purifyBurned','purifyLit','rootLit','muralLit'] as const)if(Array.isArray(s[key])&&s[key].length===3)this[key]=s[key].map(n=>n===true);
    if(this.solved.has('bells')){this.guide=3;this.bellRound=3;this.bellCursor=0;}if(this.solved.has('circle'))this.circleCursor=7;if(this.solved.has('purify')){this.purifyBurned.fill(true);this.purifyLit.fill(true);}if(this.solved.has('roots'))this.rootLit.fill(true);if(this.solved.has('mural'))this.muralLit.fill(true);
  }
}
export function floatingStoneActive(index:number,seconds:number){return ((seconds+index*.7)%5+5)%5<3;}
