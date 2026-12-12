import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {previewMoveInput} from '../src/openworld/preview-explorer-controls.ts';
import {PreviewTerrainGrid} from '../src/openworld/preview-terrain-grid.ts';
import {paintedMapleRelief,pixelTreeOutline} from '../src/openworld/pixel-tree-model.ts';
import sharp from 'sharp';

test('preview keyboard input matches screen directions with no diagonal speed boost',()=>{
 const camera=new THREE.PerspectiveCamera(50,1,.1,200);camera.position.set(65,53,65);camera.lookAt(0,0,0);camera.updateMatrixWorld();const origin=new THREE.Vector3().project(camera),yaw=Math.atan2(-65,-65);
 for(const [key,axis,sign]of [['KeyW','y',1],['ArrowDown','y',-1],['KeyA','x',-1],['ArrowRight','x',1]]){const input=previewMoveInput(new Set([key])),angle=yaw+Math.atan2(input.x,input.y),p=new THREE.Vector3(Math.sin(angle),0,Math.cos(angle)).project(camera);assert.ok((p[axis]-origin[axis])*sign>0,key);}
 const diagonal=previewMoveInput(new Set(['KeyW','KeyD','ShiftLeft']));assert.ok(Math.abs(Math.hypot(diagonal.x,diagonal.y)-1)<1e-12);assert.equal(diagonal.sprint,true);assert.deepEqual(previewMoveInput(new Set(['KeyW','KeyS'])),{x:0,y:0,sprint:false});
});
test('bold terrain grid follows terrain heights and stays one cached draw when toggled',()=>{
 const grid=new PreviewTerrainGrid(),terrain={preset:{tileSize:2},heightAt:(x)=>x<0?0:2};grid.update(terrain,{x:0,z:0},12);assert.equal(grid.root.children.length,0);
 grid.root.visible=true;grid.update(terrain,{x:0,z:0},12);assert.equal(grid.root.children.length,1);const geometry=grid.root.children[0].geometry,positions=geometry.attributes.position;
 for(let i=0;i<positions.count;i++)assert.ok(Math.abs(positions.getY(i)-.14)<1e-5||Math.abs(positions.getY(i)-2.14)<1e-5);
 grid.update(terrain,{x:1,z:1},12);assert.equal(grid.root.children[0].geometry,geometry);grid.root.visible=false;grid.update(terrain,{x:30,z:30},12);assert.equal(grid.root.children[0].geometry,geometry);
});

test('preview grid excludes cave collision sentinel and clips to real one-unit interior cells',()=>{
 const grid=new PreviewTerrainGrid();grid.root.visible=true;const terrain={preset:{tileSize:2},heightAt:(x,z)=>x>=0&&x<2&&z>=0&&z<2?0:20};grid.update(terrain,{x:0,z:0},12,{maxHeight:20});const cavePositions=grid.root.children[0].geometry.attributes.position;assert.equal(cavePositions.count,8);for(let i=0;i<cavePositions.count;i++)assert.ok(Math.abs(cavePositions.getY(i)-.14)<1e-5);
 const room={preset:{tileSize:2},heightAt:()=>0};grid.update(room,{x:0,z:0},12,{cellSize:1,bounds:{minX:-2,maxX:2,minZ:-1,maxZ:1}});const roomPositions=grid.root.children[0].geometry.attributes.position;assert.equal(roomPositions.count,8*8);let oneUnitEdge=false;for(let i=0;i<roomPositions.count;i+=2){const a=new THREE.Vector3().fromBufferAttribute(roomPositions,i),b=new THREE.Vector3().fromBufferAttribute(roomPositions,i+1);assert.ok(a.x>=-2&&a.x<=2&&a.z>=-1&&a.z<=1);if(Math.abs(a.distanceTo(b)-1)<1e-9)oneUnitEdge=true;}assert.ok(oneUnitEdge);
});
test('maple relief preserves its authored broad silhouette without a round revolved crown',async()=>{
 const {data,info}=await sharp('public/openworld-art/origin-life/world/nature_maple.png').ensureAlpha().raw().toBuffer({resolveWithObject:true}),rows=pixelTreeOutline(data,info.width,info.height),g=paintedMapleRelief(rows,5.2,6.5,.91);g.computeBoundingBox();
 const box=g.boundingBox,front=new THREE.Vector3(Math.SQRT1_2,0,Math.SQRT1_2);let min=Infinity,max=-Infinity;for(let i=0;i<g.attributes.position.count;i++){const p=new THREE.Vector3().fromBufferAttribute(g.attributes.position,i);const d=p.dot(front);min=Math.min(min,d);max=Math.max(max,d);assert.ok(Number.isFinite(p.y));}
 assert.ok(max-min<1,'relief remains shallow instead of egg-shaped');assert.ok(box.max.x-box.min.x>3);assert.equal(info.width,256);assert.equal(info.height,320);g.dispose();
});
