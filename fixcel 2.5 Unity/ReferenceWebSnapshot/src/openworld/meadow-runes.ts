import {DAY_SECONDS} from './survival.ts';

export const MEADOW_RUNE={x:116,z:84};
export const meadowRuneVisible=(hour:number)=>hour>=21&&hour<21+5*24/DAY_SECONDS;
// Each lit cell is a hovering insect. Rows are measured upwards from the grass.
export const MEADOW_SIGNS=[
 ['10101','01110','00100','00100','00100'],
 ['00100','01010','01010','10001','11111'],
 ['01001','10110','00000','01001','10110'],
 ['00100','01010','10001','01010','00100'],
 ['00000','01001','10110','00000','00000'],
 ['10101','10101','01110','00100','01010'],
 ['00100','01010','10101','01010','00100'],
 ['01110','10001','10001','10001','10001']
].map(rows=>rows.flatMap((row,y)=>[...row].flatMap((pixel,x)=>pixel==='1'?[{x:(x-2)*.58,y:(4-y)*.55}]:[])));
