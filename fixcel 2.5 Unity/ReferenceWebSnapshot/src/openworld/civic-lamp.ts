import type {MeshStandardMaterial,Texture} from 'three';
/** A glass-only emissive mask shares the existing lamp light pool. */
export function setupCivicLamp(material:MeshStandardMaterial,glow:Texture){material.userData.civicLamp=true;material.emissiveMap=glow;material.emissive.set('#9fe7ed');material.needsUpdate=true;updateCivicLamp(material,12);}
export function updateCivicLamp(material:MeshStandardMaterial,hour:number){material.emissiveIntensity=hour<6||hour>=18?2.4:.08;}
