"""Measure generated market contour; never warp/resample the PNG."""
import json, math, shutil, sys
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
art = root / 'Docs/ArtReview/market'
source = art / (sys.argv[1] if len(sys.argv)>1 else 'draft-02.png')
im = Image.open(source).convert('RGBA')
w, h = im.size
bottom = {x: max((y for y in range(h // 2, h) if im.getpixel((x,y))[3] > 220), default=-1) for x in range(w)}
def fit(lo, hi):
    pts = [(x,bottom[x]) for x in range(int(w*lo),int(w*hi)) if bottom[x]>=0]
    mx=sum(x for x,y in pts)/len(pts); my=sum(y for x,y in pts)/len(pts)
    a=sum((x-mx)*(y-my) for x,y in pts)/sum((x-mx)**2 for x,y in pts)
    b=my-a*mx
    return a,b,max(abs(y-a*x-b) for x,y in pts)
a,b,lr=fit(.15,.38); c,d,rr=fit(.55,.85)
cx=(d-b)/(a-c); cy=a*cx+b
lx=min(x for x,y in bottom.items() if x<cx-20 and y>=0 and abs(y-a*x-b)<3)
rx=max(x for x,y in bottom.items() if x>cx+20 and y>=0 and abs(y-c*x-d)<3)
points=[[lx,a*lx+b],[cx,cy],[rx,c*rx+d]]
observed=[lx-cx,points[0][1]-cy,rx-cx,points[2][1]-cy]
q=math.sqrt(.5); expected=[-16*q,-8*q,20*q,-10*q]
scale=sum(o*e for o,e in zip(observed,expected))/sum(o*o for o in observed)
errors=[math.hypot(observed[i]*scale-expected[i],observed[i+1]*scale-expected[i+1]) for i in (0,2)]
passed=abs(a-.5)<=.025 and abs(c+.5)<=.025 and max(errors)<=.12 and max(lr,rr)<=3
report=dict(canvas=[w,h],slopes=[a,c],points=points,worldErrors=errors,maxContourResidual=max(lr,rr),integrated=passed)
(art/(source.stem+'-fit.json')).write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report))
if not passed: raise SystemExit('Market foundation rejected; runtime unchanged')
relative='building-redraws/village_trade_market_r1.png'
dest=root/'Assets/StreamingAssets/Fixcel25D'/relative
shutil.copyfile(source,dest)
manifest=dest.parent.parent/'building-redraws.json'
data=json.loads(manifest.read_text(encoding='utf-8-sig'))
source_map='openworld-art/public-buildings/village_trade_market_r1.png'
data['entries']=[e for e in data['entries'] if e['sourceMap']!=source_map]
data['entries'].append(dict(sourceMap=source_map,map=relative,width=16,depth=20,imageHeight=h*scale,corner=[cx/w,cy/h],left=[points[0][0]/w,points[0][1]/h],right=[points[2][0]/w,points[2][1]/h]))
manifest.write_text(json.dumps(data,indent=2),encoding='utf-8')
