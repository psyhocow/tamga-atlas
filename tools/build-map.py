"""Render the engraved base for TAMĞA. Python 3 + Pillow + NumPy.
Download and unzip the three Natural Earth 1:50m shapefiles noted in README.
Positions and waters are geographic. Hatching and hill symbols are illustrative.
"""
import sys, struct, math, random
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps, ImageChops
root = Path(__file__).resolve().parents[1]
data = Path(sys.argv[1])
rnd = random.Random(6317)
rng = np.random.default_rng(1863)
U, G = rnd.uniform, rnd.gauss
WEST, NORTH, X, Y = 33, 64, 68, 92
W, H = X * 66, Y * 42
def xy(p):
    return round((p[0] - WEST)*X), round((NORTH - p[1])*Y)
def shapes(key):
    """Read each intersecting polygon or polyline part in an ESRI shapefile."""
    with (data / ('ne_50m_' + key + '.shp')).open('rb') as f:
        f.seek(100)
        while header := f.read(8):
            rec, length = struct.unpack('>ii', header)
            payload = f.read(length * 2)
            if len(payload)<44: continue
            kind, left, bottom, right, top, n, size = struct.unpack_from('<i4d2i',payload)
            if left > 99 or right < WEST or top < 22 or bottom > NORTH: continue
            starts = [*struct.unpack_from('<%di'%n,payload,44),size]
            for a,b in zip(starts,starts[1:]):
                part = list(struct.iter_unpack('<dd', payload[44+4*n+16*a:44+4*n+16*b]))
                xx,yy = zip(*part)
                if min(xx) < 99 and max(xx) > WEST and min(yy) < NORTH and max(yy) > 22:
                    yield rec-1, [xy(p) for p in part]

# Colours gently bleed from the inked edges of the five modern countries.
countries=list(shapes('admin_0_countries'))
lakes=list(shapes('lakes'))
colors={133:'#f4e4aa',7:'#ecd48d',35:'#e8ce87',44:'#edda96',128:'#dfd79d'}
image=Image.new('RGB',(W,H),'#e4d6a3')
water=Image.new('L',(W,H),255)
ink=ImageDraw.Draw(image,'RGBA')
sea=ImageDraw.Draw(water)
for i,p in countries:
    sea.polygon(p,0)
    if i in colors: ink.polygon(p,colors[i])
for i,p in lakes: sea.polygon(p,255)

def wash(part, color, opacity, radius, width):
    m=Image.new('L',(W,H))
    d=ImageDraw.Draw(m)
    for i,p in part: d.line(p,opacity,width,'curve')
    image.paste(color,(0,0,W,H),m.filter(ImageFilter.GaussianBlur(radius)))

def strokes(p, arr, scale=1):
    j=0
    remain=arr[0]*scale
    for (x1,y1),(x2,y2) in zip(p,p[1:]):
        distance=math.hypot(x2-x1,y2-y1)
        if distance==0: continue
        dx,dy=(x2-x1)/distance,(y2-y1)/distance
        while distance>0:
            length=min(remain,distance)
            x,y=x1+dx*length,y1+dy*length
            if j%2==0: yield (x1,y1,x,y)
            x1,y1=x,y
            distance-=length
            remain-=length
            if remain<.0001:
                j=(j+1)%len(arr)
                remain=arr[j]*scale

main=[(i,p) for i,p in countries if i in colors]
wash(main,'#b78523',96,28,48)
wash(main,'#906424',80,6,12)
for i,p in countries:
    if i not in colors:
        ink.line(p,(110,76,45,74),2)
for i,p in main:
    ink.line(p,(120,92,27,100),2,'curve')
    for l in strokes(p,[10,5,2,5]): ink.line(l,(85,63,19,180),2)

# Illustrated chains of small folded ridges. Each peak has two broken silhouettes,
# a shaded face, and its own split pen strokes. Draw from north to south.
peaks=[]
def chain(coords,h,rows=2,scatter=.5):
    for j in range(rows):
        for x,y,_,__ in strokes(list(map(xy,coords)),[.1,1],h*.81):
            hh=h*U(.49,1.3)
            peaks.append((x+G(0,h*.37),y+G(0,h*scatter)+j*h*.71,hh))
chain([(77,43.3),(81,42.2),(85,42.6),(91,43.7),(98,44)],50,3)
chain([(83,43.5),(87,43.4),(92,44.8)],31,2)
chain([(69,40.4),(72,42),(75,42.6),(78,42)],37,2)
chain([(69,39.6),(74,39.4),(78,41.4),(81,42)],39,2)
chain([(67.2,38),(69,39.2),(72,39),(75,37.7),(77,36),(79,34.4),(84,33)],51,4,.65)
chain([(64,34.2),(68,35.5),(71,36.6),(75,37.3)],47,3)
chain([(71,34.4),(77,33.3),(80,31.3),(89,28)],55,4)
chain([(75,39),(76.7,38),(78.7,36),(81,35.3),(88,36),(95,36.3)],39,2)
chain([(79,45.4),(82,45.1),(85,46.5)],32,2)
chain([(82,47.3),(86,47.2),(89,46.5)],33)
chain([(81.6,50.5),(85,49),(87,49.6),(92,47.8),(95,46)],48,3)
chain([(84,52),(90,51),(93,49)],32,2)
chain([(55,38.3),(57,38.4),(60,36.8),(61,36.4)],32)
chain([(47,37),(51,36.4),(54,36.5),(56,36.7)],36)
chain([(41,44.2),(45,43.2),(48,41.4)],37,2)
chain([(56,60),(58,56),(59,53),(58.4,49)],24,2)
chain([(66.5,45.1),(69.6,43),(70,42.3)],19,1)
chain([(72,50),(74,49),(76,49.6)],17,2)
chain([(46.5,50.6),(48,50.8),(50.5,50.1)],12,1)
chain([(66.2,48.2),(67,48.7),(66.7,49.4)],18,2)
chain([(60.3,51.3),(61.6,51.1),(61.2,50.3)],12,1)
chain([(75,50.4),(76.4,50.1),(78.1,49.2),(80.6,49.7)],17,1)
chain([(70.8,47.4),(72,47.7),(73,47.1)],15,1)
chain([(54.2,44.5),(53,44.1),(52.4,44)],13,1)
chain([(62,34.9),(65,34.6),(67,34)],27)
chain([(52.5,36.4),(56,35.6),(58,35.5)],23)
chain([(65.4,40.8),(68,40.2)],16,1)

def peak(cx,cy,h):
    # Vary ridge angles, horizon breaks, and the ink with each mountain.
    w=h*U(.88,1.64)
    x=cx+U(-.24,.24)*w
    y=cy-h
    fold=cx+U(-.46,.08)*w
    def flank(end, rough):
        mid=U(.35,.73)
        return [(x,y), (x+(end-x)*.26+G(0,rough),y+.3*h),
                (x+(end-x)*.42+G(0,rough),y+.43*h),
                (x+(end-x)*mid+G(0,rough),y+mid*h),
                (x+(end-x)*.8+G(0,rough),y+.87*h), (end,cy)]
    a,b,c=flank(cx-w,.06*h),flank(cx+w,.074*h),flank(fold,.048*h)
    alpha=165 if h>=25 else 118
    ink.polygon(a+c[::-1],(244,228,167,164))
    ink.polygon(b+c[::-1],(143,109,52,85))
    ink.line(a[:5],(91,58,32,alpha),2)
    ink.line(b,(81,59,25,alpha),2)
    ink.line(c[:5],(98,65,32,alpha-27),1)
    def at(edge,t):
        r=t*4.99; i=int(r)
        return [u+(v-u)*(r-i) for u,v in zip(edge[i],edge[i+1])]
    for side in [a,b]:
        for j in range(int(h/3)):
            t=j*3/h
            u,v=at(side,t)
            q,r=at(c,t+(1-t)*U(.27,.98))
            r+=U(.03,.18)*h
            end=U(.17,.61) if side is a else U(.57,.98)
            if t<.25 and side is a:continue
            ink.line([(u,v),(u+(q-u)*end*.46+G(0,.026*h),v+(r-v)*end*.6),(u+(q-u)*end,v+(r-v)*end)],(78,49,29,int(alpha*U(.35,.89))),1)
    for j in range(int(w/3)):
        xx=cx+U(-1.1,1.1)*w
        yy=cy+G(0,h*.09)
        ink.line((xx,yy,xx+U(.06,.32)*h,yy+U(-1,1)),(113,73,34,88),1)

# Low marks for the steppe, contrasting dunescapes and the foothills.
for _ in range(4900):
    x,y=U(0,W),U(0,H)
    for i in range(rnd.randint(2,10)):
        a,b=G(x,16),G(y,5)
        ink.line((a,b,a+U(3,13),b+U(-1,1)),(132,85,45,rnd.randint(18,72)),1)
for lo,la,w,h in [(61.7,44.1,2.4,1.1),(56,45,1.7,1.3),(60,39.6,2.9,.9),(64,41.9,1.4,.7),(83,40,3,.85),(71,46,1.9,.6),(63.4,36.5,1.3,.45),(54,47,1.4,.47),(78,47,1,.55)]:
    for i in range(int(28*w*h)):
        x,y=xy((G(lo,w*.73),G(la,h*.7)))
        if water.getpixel((x,y)) or not 0<x<W:continue
        s=U(4,19)
        ink.line([(x-s,y),(x-.25*s,y-s*.21),(x,y-s*.28),(x+s*.8,y)],(123,80,32,63),1)
        for j in range(6):
            u=x+G(0,s*.74); v=y+G(0,4)
            ink.ellipse((u,v,u+1,v+1),(115,76,38,72))
for x,y,h in sorted(peaks,key=lambda p:p[1]):
    if 0<x<W and 0<y<H and not water.getpixel((int(x),int(y))): peak(x,y,h)
for i,p in shapes('rivers_lake_centerlines'):
    ink.line(p,(57,113,113,65),6,'curve')
    ink.line(p,(45,102,108,193),2 if i not in [79,112,221,87,384,422] else 3,'curve')
# Tinted water and contours following the coasts.
waves=Image.new('RGB',(W,H),'#84b2ac')
wd=ImageDraw.Draw(waves,'RGBA')
for y in range(0,H,7):
    for i in range(110):
        x=U(0,W)
        wd.line((x,y,x+U(7,59),y+U(-.7,.7)),(32,88,89,rnd.randint(14,64)),1)
image.paste(waves,(0,0),water)
del waves,wd
for radius in (29,19,10,5,2):
    blur=water.filter(ImageFilter.GaussianBlur(radius))
    rim=blur.point(lambda v: 100 if 197<v<197+250/radius else 0)
    image.paste('#295e5b',(0,0,W,H),rim)
    if radius==29:
        image.paste('#f2e0ac',(0,0,W,H),ImageChops.multiply(water,ImageOps.invert(blur)))
outer=ImageChops.subtract(water,water.filter(ImageFilter.MinFilter(5)))
image.paste('#376463',(0,0,W,H),outer)
for i,p in lakes: ink.line(p,(38,77,79,167),2)
for x in range(35,99,5): ink.line([xy((x,64)),xy((x,22))],(104,74,44,43),1)
for y in range(25,64,5): ink.line([xy((33,y)),xy((99,y))],(104,74,44,43),1)
# Multiscale paper fibre, sugar-sized inclusions and faded patches.
for i in range(21000):
    x,y=U(0,W),U(0,H)
    r=rnd.expovariate(1/1.4)
    ink.ellipse((x,y,x+r,y+r*.84),(101,60,27,rnd.randint(11,67)))
tone=np.zeros((H,W),np.float32)
for radius,strength in [(480,7),(175,5),(76,3.1),(24,3.2),(8,2.3),(3,2.2),(1,1.6)]:
    noise=rng.standard_normal((H//radius,W//radius),dtype=np.float32)
    tone+=np.asarray(Image.fromarray(noise).resize((W,H),Image.Resampling.BICUBIC))*strength
for i,ch in enumerate(image.split()):
    image.im.putband(Image.fromarray(np.clip(np.asarray(ch)+tone*[.60,.84,1][i],0,255).astype(np.uint8)).im,i)
image.save(root/'assets'/'central-asia.webp',quality=77,method=5)
