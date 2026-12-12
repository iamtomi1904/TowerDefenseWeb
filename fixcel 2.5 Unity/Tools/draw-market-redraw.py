"""Author a crisp isometric market sprite on the measured 16x20 source footprint."""
from PIL import Image, ImageDraw
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'Docs/ArtReview/market/draft-07.png'
W, H = 1402, 1122
im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(im)

ink = '#39231d'; timber = '#74401f'; timber2 = '#a95f2b'; timber_hi = '#d18a45'
stone = '#777766'; stone_hi = '#aaa58a'; plaster = '#e0c99b'; shade = '#b79a6c'
roof = '#40502e'; roof2 = '#58683a'; roof_hi = '#78884b'; glass = '#ffcd58'
green = '#477142'; cream = '#f1ddad'

def poly(points, fill, outline=ink, width=5):
    d.polygon(points, fill=fill)
    if outline: d.line(points + [points[0]], fill=outline, width=width, joint='curve')

def line(points, fill, width=4): d.line(points, fill=fill, width=width, joint='curve')

def rect(box, fill, outline=ink, width=3): d.rectangle(box, fill=fill, outline=outline, width=width)

def clipped_pattern(points, lines, color, width=3):
    mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).polygon(points, fill=255)
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(layer)
    for p in lines: ld.line(p, fill=color, width=width)
    im.alpha_composite(Image.composite(layer, Image.new('RGBA', (W, H)), mask))

# Exact front ground contact: slope +0.5 left-to-corner, -0.5 corner-to-right.
L=(172,871); C=(650,1110); R=(1250,810)
LT=(172,620); CT=(650,859); RT=(1250,557)
BL=(172,849); BC=(650,1088); BR=(1250,788)

# Deep stone plinth and block courses, terminating at the calibrated ground contour.
poly([L,C,(650,1088),(162,844)], '#615f4c', ink, 6)
poly([C,R,(1250,788),(650,1088)], '#4d5146', ink, 6)
for t in range(1,9):
    x=162+(488*t/9); y=866+(244*t/9)
    line([(x,y),(x,y-22)], stone_hi, 2)
    x=650+(600*t/9); y=1110-(300*t/9)
    line([(x,y),(x,y-22)], '#888572', 2)
line([L,C,R], ink, 7)

# Warm timber-and-plaster market walls.
poly([LT,CT,C,L], plaster, ink, 6)
poly([CT,RT,R,C], shade, ink, 6)
# Lower timber rails and repeating masonry blocks.
line([(162,816),(650,1060)], timber, 16); line([(650,1060),(1250,760)], timber, 16)
for x,y in [(185,852),(250,886),(315,919),(385,954),(455,988),(525,1022),
            (680,1045),(755,1007),(830,970),(905,932),(980,895),(1055,857),(1130,820),(1200,785)]:
    rect((x-18,y-12,x+18,y+8), stone_hi if x<650 else stone, ink, 3)

# Roof underlay: large continuous public-hall roof, broken into three readable bays.
roofA=[LT,(430,358),(882,585),CT]
roofB=[(430,358),(720,320),(1250,557),(882,585)]
poly(roofA, roof, ink, 8); poly(roofB, '#34432b', ink, 8)
# Pixel-cluster roof tiles clipped to each roof plane.
for points, offset in [(roofA,0),(roofB,29)]:
    tile_lines=[]
    for k in range(-500,1800,42):
        tile_lines.append([(k,210+offset),(k+450,435+offset)])
        tile_lines.append([(k-200,300+offset),(k+280,540+offset)])
    clipped_pattern(points,tile_lines,roof2,5)
    hi_lines=[]
    for k in range(-450,1700,84):
        hi_lines.append([(k,235+offset),(k+395,433+offset)])
    clipped_pattern(points,hi_lines,roof_hi,2)
# Rigid seams identify individual slate courses without noisy texture.
for i in range(1,8):
    x=LT[0]+(430-LT[0])*i/8; y=LT[1]+(358-LT[1])*i/8
    x2=CT[0]+(882-CT[0])*i/8; y2=CT[1]+(585-CT[1])*i/8
    line([(x,y),(x2,y2)], '#283524', 4)
for i in range(1,8):
    x=430+(720-430)*i/8; y=358+(320-358)*i/8
    x2=882+(1250-882)*i/8; y2=585+(557-585)*i/8
    line([(x,y),(x2,y2)], '#263322', 4)

# Roof fascia and three timber gables for the connected market wings.
line([LT,CT], timber2, 21); line([CT,RT], timber, 20)
for apex, left, right in [((305,468),(162,615),(430,750)),((560,510),(430,750),(720,900)),((995,430),(720,900),(1250,557))]:
    poly([apex,left,right], '#d4b889', ink, 8)
    line([apex,left], timber2, 13); line([apex,right], timber, 13)
    line([apex,((left[0]+right[0])//2,(left[1]+right[1])//2)], timber, 9)
    line([left,((left[0]+right[0])//2,(left[1]+right[1])//2),right], timber2, 9)
    # small beam ends and upper window
    rect((apex[0]-24,apex[1]-25,apex[0]+24,apex[1]+19), timber_hi, ink, 4)
    rect((apex[0]-40,apex[1]+45,apex[0]+40,apex[1]+119), '#34502e', ink, 5)
    rect((apex[0]-23,apex[1]+57,apex[0]+23,apex[1]+105), glass, timber, 3)
    line([(apex[0],apex[1]+58),(apex[0],apex[1]+105)], '#784722', 4)
    line([(apex[0]-22,apex[1]+81),(apex[0]+22,apex[1]+81)], '#784722', 4)

# Long market arcade: six stalls follow the left facade's exact isometric axis.
for i in range(6):
    t=(i+.55)/6
    x=172+(650-172)*t; y=620+(859-620)*t
    # timber uprights, upper crossbeam and counter
    line([(x-12,y+28),(x-12,y+150)], timber, 11)
    line([(x+35,y+52),(x+35,y+171)], timber2, 10)
    line([(x-18,y+36),(x+39,y+65)], timber_hi, 8)
    # striped canopy panels, pixel-straight edges
    poly([(x-28,y+46),(x+47,y+83),(x+48,y+111),(x-29,y+75)], '#58733d', ink, 4)
    for stripe in range(4):
        sx=x-22+stripe*18; sy=y+49+stripe*9
        line([(sx,sy),(sx,sy+31)], cream if stripe%2==0 else '#82965a', 9)
    # shelf, crates and layered produce clusters
    poly([(x-31,y+142),(x+68,y+190),(x+68,y+216),(x-31,y+169)], timber2, ink, 5)
    for j in range(4):
        xx=int(x-12+j*19); yy=int(y+145+j*9)
        rect((xx,yy,xx+18,yy+22), '#9a632e', ink, 3)
        for dx,dy,c in [(4,5,'#c84f30'),(11,7,'#78a542'),(8,14,'#e7ae35')]:
            rect((xx+dx,yy+dy,xx+dx+7,yy+dy+7),c,None)

# Side arcade, more restrained and slightly darker.
for i in range(6):
    t=(i+.6)/6
    x=650+(1250-650)*t; y=859+(557-859)*t
    line([(x-8,y+15),(x-8,y+144)], timber, 10)
    line([(x+23,y-2),(x+23,y+128)], '#8a4e27', 8)
    rect((x-8,y+47,x+28,y+104), '#374d32', ink, 4)
    rect((x-1,y+54,x+20,y+97),glass,timber,3)
    line([(x+9,y+54),(x+9,y+97)],timber,3)

# Entrance in the right-hand end: carved stone arch, oak doors and gold market mark.
door=[(854,927),(854,774),(893,728),(983,682),(1025,705),(1025,841)]
poly(door, '#dbc79d', ink, 8)
inner=[(872,917),(872,779),(906,741),(976,705),(1007,723),(1007,832)]
poly(inner, '#543821', '#3a251c', 5)
line([(940,711),(940,883)], timber_hi, 8)
rect((950,795,967,811),'#dca94b',ink,3)
# Stone voussoirs.
for i in range(7):
    x=872+i*20; y=777-i*10
    rect((x,y-13,x+18,y+9), stone_hi, ink, 3)
# Signs, lanterns and hanging produce mark.
poly([(1070,653),(1133,622),(1133,724),(1070,756)], '#e7d3a5', ink, 6)
line([(1101,645),(1101,605)], timber, 6)
for y in range(679,721,12): line([(1081,y),(1121,y-20)], timber2, 4)
for x,y in [(845,845),(1044,751),(250,700),(615,758)]:
    rect((x-10,y-14,x+10,y+17),'#49301e',ink,3)
    rect((x-5,y-7,x+5,y+10),'#f5b94b',None)

# Remove any accidental antialias fringe below the intended precise floor contour.
for x in range(W):
    if x <= C[0]:
        limit=round(L[1]+(C[1]-L[1])*(x-L[0])/(C[0]-L[0])) if x>=L[0] else -1
    else:
        limit=round(C[1]+(R[1]-C[1])*(x-C[0])/(R[0]-C[0])) if x<=R[0] else -1
    if limit>=0:
        for y in range(limit+1,H): im.putpixel((x,y),(0,0,0,0))

im.save(OUT)
print(OUT)
