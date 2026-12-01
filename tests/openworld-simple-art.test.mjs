import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import {FOREST} from '../src/openworld/forest-data.ts';
import {SIMPLE_NATURE_ART,natureArtDirectory} from '../src/openworld/art-style.ts';

test('every natural resource has a distinct repaint in the game and encyclopedia',async()=>{
  assert.deepEqual([...SIMPLE_NATURE_ART].sort(),Object.keys(FOREST).sort());
  const hashes=new Set();
  for(const id of SIMPLE_NATURE_ART){
    const root=`public${natureArtDirectory(id).replace(/world\/$/,'')}`;
    assert.match(natureArtDirectory(id),/^\/openworld-art\/v(7|13)\/world\/$/);
    const icon=await sharp(`${root}${id}.png`).metadata();
    assert.equal(icon.width,320);assert.equal(icon.height,320);
    const {data,info}=await sharp(`${root}world/${id}.png`).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    const normal=await sharp(`${root}world/${id}-normal.png`).ensureAlpha().raw().toBuffer();
    assert.equal(info.width,192);assert.equal(info.height,192);
    let visible=0,bottom=-1;
    for(let i=3;i<data.length;i+=4){
      assert.ok(data[i]===0||data[i]===255,`${id}: crisp alpha`);
      assert.equal(normal[i],data[i],`${id}: aligned normal silhouette`);
      if(data[i]){visible++;bottom=Math.floor((i/4)/192);}
    }
    assert.ok(visible>100,`${id}: nonempty artwork`);
    assert.ok(bottom>=186,`${id}: grounded sprite`);
    hashes.add(createHash('sha256').update(data).digest('hex'));
  }
  assert.equal(hashes.size,SIMPLE_NATURE_ART.length,'no shared resource pictures');
  assert.equal(natureArtDirectory('unknown'),'/openworld-art/v6/world/');
});
