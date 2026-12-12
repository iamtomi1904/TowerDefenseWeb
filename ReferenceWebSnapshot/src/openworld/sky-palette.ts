import * as THREE from 'three';
const keys=[
 {h:0,top:'#070d1c',bottom:'#101921',fog:'#253747',sun:'#6f86c8',sunI:.24,hemiI:.38},
 {h:5.5,top:'#2a3558',bottom:'#c97d5a',fog:'#b88a76',sun:'#ff9d5c',sunI:.7,hemiI:.45},
 {h:8,top:'#5aa6e0',bottom:'#bce6fa',fog:'#bfe6f5',sun:'#fff8e8',sunI:1.95,hemiI:1.22},
 {h:17,top:'#5aa6e0',bottom:'#bce6fa',fog:'#bfe6f5',sun:'#ffe2b0',sunI:1.7,hemiI:1.1},
 {h:18.7,top:'#3a3c70',bottom:'#e0805a',fog:'#c58a78',sun:'#ff8a4a',sunI:.6,hemiI:.4},
 {h:21,top:'#0c1226',bottom:'#101921',fog:'#253747',sun:'#6f86c8',sunI:.24,hemiI:.38}];
export function skyAt(hour:number){
 const h=((hour%24)+24)%24;let i=keys.findIndex(k=>k.h>h);if(i<0)i=keys.length;
 const a=keys[i-1]??keys[0],b=keys[i%keys.length],t=(h-a.h)/((i===keys.length?24:b.h)-a.h);
 const color=(key:'top'|'bottom'|'fog'|'sun')=>new THREE.Color(a[key]).lerp(new THREE.Color(b[key]),t);
 return {top:color('top'),bottom:color('bottom'),fog:color('fog'),sun:color('sun'),sunI:a.sunI+(b.sunI-a.sunI)*t,hemiI:a.hemiI+(b.hemiI-a.hemiI)*t};
}
