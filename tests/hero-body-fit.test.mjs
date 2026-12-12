import test from 'node:test';
import assert from 'node:assert/strict';
import {paintBase,paintHero,paintGarment,DOLL} from '../src/openworld/hero-doll.ts';
import {heroPose,HERO_ACTIONS} from '../src/openworld/hero-poses.ts';
const alpha=(p,x,y)=>p[(Math.round(y)*DOLL+Math.round(x))*4+3];

test('the unclothed rig has a continuous neutral torso and pelvis under all garment layers',()=>{
 for(const hero of ['lam','phong'])for(let direction=0;direction<4;direction++)for(const action of HERO_ACTIONS)for(let frame=0;frame<4;frame++){
  const pose=heroPose(direction,frame,action),pixels=paintBase(hero,direction,frame,action);
  for(let y=pose.neck[1]+3;y<=pose.waist[1]+4;y++)assert.equal(alpha(pixels,pose.waist[0],y),255,`${hero}/${direction}/${action} torso gap`);
 }
});

test('profile elbows rest behind the shoulders and wrists stay within the shortened arm reach',()=>{
 for(const action of ['idle','walk'])for(const direction of [1,3])for(let c=0;c<4;c++){
  const p=heroPose(direction,c,action);assert.ok((p.elbowR[0]-p.shoulderR[0])*p.facing<1.5,'near elbow protrudes ahead of chest');
 }
 for(const action of HERO_ACTIONS)for(let direction=0;direction<4;direction++)for(let c=0;c<4;c++){
  const p=heroPose(direction,c,action);for(const side of ['L','R'])assert.ok(Math.hypot(p['hand'+side][0]-p['shoulder'+side][0],p['hand'+side][1]-p['shoulder'+side][1])<=22.81);
 }
});

test('tapered trousers leave the boot shaft visible and crown hats leave the face visible',()=>{
 for(const hero of ['lam','phong'])for(let d=0;d<4;d++){
  const p=heroPose(d,0,'idle'),outfit={body:'basic_shirt',legs:'basic_trousers',feet:'basic_boots'},full=paintHero(hero,d,0,'idle',outfit),boots=paintGarment('basic_boots',d,0,'idle');
  for(const side of ['L','R']){const [x,y]=p['foot'+side],i=(Math.round(y-4)*DOLL+Math.round(x))*4;assert.equal(full[i+3],255);assert.deepEqual([...full.slice(i,i+3)],[...boots.slice(i,i+3)]);}
  const hat=paintGarment('padded_hat',d,0,'idle');for(let y=43;y<=51;y++)for(let x=59;x<=69;x++)assert.equal(alpha(hat,x,y),0,'hat covers lower face');
 }
});
