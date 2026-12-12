import test from 'node:test';
import assert from 'node:assert/strict';
import {FITTING_PRESETS,FITTING_ACTION_NAMES,fittingWeaponAction} from '../src/openworld/hero-fitting-state.ts';
import {WEARABLE_VISUALS} from '../src/openworld/hero-doll.ts';
import {HERO_ACTIONS} from '../src/openworld/hero-poses.ts';
test('fitting presets map to real modular clothes and expose every live action',()=>{
 for(const p of Object.values(FITTING_PRESETS))for(const [slot,id]of Object.entries(p.outfit))assert.equal(WEARABLE_VISUALS[id].slot,slot);
 for(const action of HERO_ACTIONS)assert.ok(FITTING_ACTION_NAMES[action]);
 assert.equal(FITTING_PRESETS.moon_skirt.outfit.legs,'moonweave_skirt');assert.equal(FITTING_PRESETS.moon_pants.outfit.legs,'moonweave_pants');
});
test('weapon testing chooses the correct bow, rod, axe, pick and sickle action',()=>{
 for(const [id,action]of [['wood_bow','bow'],['fishing_rod','fish_cast'],['rough_axe','chop'],['iron_pick','mine'],['moon_sickle','pick'],['wood_sword','attack']])assert.equal(fittingWeaponAction(id),action);
});
