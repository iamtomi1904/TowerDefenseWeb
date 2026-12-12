/** Twilight fades shared by lake water, sacred plants, insects and deer. */
export function silverLakeNightStrength(hour:number){const h=((hour%24)+24)%24;return h>=18?Math.min(1,(h-17.5)/1.5):h<6?1:h<7.5?1-(h-6)/1.5:0;}
