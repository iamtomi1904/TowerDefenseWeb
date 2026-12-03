import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {pickTerrainSurface} from '../src/openworld/terrain-picking.ts';

const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
const field=(heightAt,waterLevelAt=()=>-20)=>({preset:{tileSize:2},heightAt,waterLevelAt});
const ray=(origin,toward)=>new THREE.Ray(origin,toward.clone().sub(origin).normalize());
const expected=(actual,target,tolerance=.025)=>assert.ok(actual.distanceTo(target)<tolerance,`${actual.toArray()} ≉ ${target.toArray()}`);

test('perspective and isometric center rays agree with the actual height of a raised terrace',()=>{
 const surface=field((x,z)=>x>=-4&&x<0&&z>=2&&z<6?4:0),point=vec(-2.8,4,3.5);
 for(const camera of [new THREE.OrthographicCamera(-5,5,5,-5,.1,100),new THREE.PerspectiveCamera(56,1,.1,100)]){
  camera.position.copy(point).add(vec(5,9,9));
  camera.lookAt(point);
  camera.updateMatrixWorld();
  const cast=new THREE.Raycaster();
  cast.setFromCamera(new THREE.Vector2(),camera);
  const result=new THREE.Vector3();
  assert.ok(pickTerrainSurface(cast.ray,surface,true,result));
  expected(result,point);
 }
});

test('a view crossing a vertical cliff selects its front tile without jumping past the cliff',()=>{
 const result=new THREE.Vector3();
 const surface=field(x=>x<0?0:5);
 assert.ok(pickTerrainSurface(ray(vec(-6,4,.25),vec(6,3,.25)),surface,false,result));
 assert.ok(result.x>=0&&result.x<.001);
 assert.equal(result.y,5);
});

test('a ramp and a local water level intersect at their own visible surface',()=>{
 const result=new THREE.Vector3();
 const slope=field(x=>x<0?0:x<2?x*.5:1);
 assert.ok(pickTerrainSurface(ray(vec(-3,8,0),vec(1,0.5,0)),slope,false,result));
 expected(result,vec(1,.5,0));
 const pond=field(()=>-4,x=>x<0?-.75:.25);
 const cast=ray(vec(-3,8,-2),vec(-3,0,-2));
 assert.ok(pickTerrainSurface(cast,pond,true,result));
 expected(result,vec(-3,-.75,-2));
 assert.ok(pickTerrainSurface(cast,pond,false,result));
 expected(result,vec(-3,-4,-2));
});

test('an upward ray over level ground stops at the range limit',()=>{
 let queries=0;
 const surface=field(()=>{queries++;return 0;});
 assert.equal(pickTerrainSurface(ray(vec(-2,8,0),vec(20,9,-3)),surface,false,new THREE.Vector3(),35),false);
 assert.ok(queries<80);
});
