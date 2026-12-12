#!/usr/bin/env python3
"""Build the TAMGA reference map from public-domain Natural Earth data.

Map geometry uses a simple lon/lat projection. Mountains are decorative symbols,
not elevation data. Modern boundaries are geographic context, not ancient borders.
"""
import json, math, random, urllib.request, tempfile
from pathlib import Path
from html import escape
ROOT = Path(__file__).resolve().parents[1]
ASSETS = (ROOT/'dist' if (ROOT/'dist'/'index.html').is_file() else ROOT)/'assets'
CACHE = Path(tempfile.gettempdir())/'tamga-cartography'
BOUNDS=(43.0,38.0,91.0,57.0)
WIDTH,HEIGHT=1440,860
NAMES=['ne_50m_admin_0_countries','ne_50m_lakes','ne_50m_rivers_lake_centerlines']
BASE='https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/'
CACHE.mkdir(parents=True,exist_ok=True)
ASSETS.mkdir(parents=True,exist_ok=True)
def load(name):
 p=CACHE/(name+'.json')
 if not p.exists():p.write_bytes(urllib.request.urlopen(BASE+name+'.geojson',timeout=45).read())
 return json.loads(p.read_text())['features']
def project(p):return ((p[0]-43)/48*WIDTH,(57-p[1])/19*HEIGHT)
def binter(points):
 if not points:return False
 xs=[p[0] for p in points];ys=[p[1] for p in points]
 return max(xs)>=43 and min(xs)<=91 and max(ys)>=38 and min(ys)<=57

def simplify(points,epsilon=.017):
 if len(points)<3:return points
 x1,y1=points[0];x2,y2=points[-1];dx=x2-x1;dy=y2-y1
 denom=dx*dx+dy*dy
 maximum,index=0,0
 for i,(x,y) in enumerate(points[1:-1],1):
  t=max(0,min(1,((x-x1)*dx+(y-y1)*dy)/denom)) if denom else 0
  d=math.hypot(x-x1-t*dx,y-y1-t*dy)
  if d>maximum:maximum,index=d,i
 if maximum>epsilon:return simplify(points[:index+1],epsilon)[:-1]+simplify(points[index:],epsilon)
 return [points[0],points[-1]]

def clip(poly):
 # Sutherland–Hodgman clipping to the map's geographic rectangle.
 if not poly:return []
 if poly[0]==poly[-1]:poly=poly[:-1]
 for axis,value,lower in [(0,43,True),(0,91,False),(1,38,True),(1,57,False)]:
  out=[]
  for a,b in zip(poly[-1:]+poly[:-1],poly):
   ain=a[axis]>=value if lower else a[axis]<=value
   bin=b[axis]>=value if lower else b[axis]<=value
   if ain!=bin:
    t=(value-a[axis])/(b[axis]-a[axis]);p=[a[j]+t*(b[j]-a[j]) for j in [0,1]];p[axis]=value;out.append(p)
   if bin:out.append(b)
  poly=out
  if not poly:break
 return poly

def pathline(points,closed=False):
 if not points:return ''
 ps=[project(p) for p in points]
 d='M'+ 'L'.join(f'{x:.2f},{y:.2f}' for x,y in ps)
 return d+('Z' if closed else '')

def polygon_path(geometry):
 polys=geometry['coordinates'] if geometry['type']=='MultiPolygon' else [geometry['coordinates']]
 out=[]
 for poly in polys:
  for ring in poly:
   if not binter(ring):continue
   clipped=clip(simplify(ring))
   if len(clipped)>2:out.append(pathline(clipped,True))
 return ''.join(out)

countries=load(NAMES[0]);lakes=load(NAMES[1]);rivers=load(NAMES[2])
kaz=next(f for f in countries if f['properties']['ADMIN']=='Kazakhstan')
kpath=polygon_path(kaz['geometry'])
parts=['''<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="860" viewBox="0 0 1440 860" role="img" aria-labelledby="title desc">
<title id="title">Kazakhstan heritage atlas base map</title>
<desc id="desc">Modern Kazakhstan and neighboring countries with lakes and major rivers. Natural Earth public-domain geography. Decorative mountain symbols do not represent measured elevation. Geographic reference only.</desc>
<defs>
 <linearGradient id="steppe" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#e9e7cd"/><stop offset=".45" stop-color="#eee5c9"/><stop offset="1" stop-color="#e8dabb"/></linearGradient>
 <linearGradient id="water" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#92bbb8"/><stop offset="1" stop-color="#76a3a6"/></linearGradient>
 <radialGradient id="sands"><stop stop-color="#c4a779" stop-opacity=".28"/><stop offset="1" stop-color="#c4a779" stop-opacity="0"/></radialGradient>
 <radialGradient id="highland"><stop stop-color="#95a081" stop-opacity=".3"/><stop offset="1" stop-color="#95a081" stop-opacity="0"/></radialGradient>
 <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" stitchTiles="stitch" result="noise"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".075"/></feComponentTransfer><feBlend in="SourceGraphic" mode="multiply"/></filter>
 <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><path d="M0 0V9" stroke="#8c9176" stroke-width=".45" opacity=".1"/></pattern>
 <clipPath id="view"><rect width="1440" height="860"/></clipPath>
 <clipPath id="kazakhstan">'''+f'<path d="{kpath}"/>'+'''</clipPath>
 <g id="mountain" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-15 10L-2 -13 14 10" stroke="#7a8067" stroke-width="1"/><path d="M-2 -13L0 -2 5 4M-2 -13L-6 -1 -1 -4" stroke="#7a8067" stroke-width=".65"/><path d="M0 -2L4 10M3 2L8 10M6 6L10 10" stroke="#7a8067" stroke-width=".5"/></g>
 <g id="lowhill" fill="none" stroke="#929375" stroke-width=".7" stroke-linecap="round"><path d="M-16 5Q-7 -6 0 -6Q7 -6 16 5M-10 8Q-4 2 0 2Q4 2 10 8"/></g>
</defs>
<g clip-path="url(#view)">
<rect width="1440" height="860" fill="url(#water)"/>
''']
# Neighboring landmass, lightly engraved with contemporary borders.
for f in countries:
 if f['properties']['ADMIN']=='Kazakhstan':continue
 d=polygon_path(f['geometry'])
 if not d:continue
 parts.append(f'<path d="{d}" fill="#cdd1b8" stroke="#a1aa91" stroke-width=".85" stroke-dasharray="3 3" fill-rule="evenodd"/>')
parts.append(f'<path d="{kpath}" fill="url(#steppe)" stroke="#8e9475" stroke-width="1.7" fill-rule="evenodd"/>')
parts.append('<g clip-path="url(#kazakhstan)">')
# A few broad pigments imply steppe and dry terrain without claiming a terrain model.
for lon,lat,rx,ry,kind in [(55,44.8,180,170,'sands'),(63.5,45.5,260,125,'sands'),(71,46.4,255,110,'sands'),(76.5,49,210,160,'highland'),(83.8,49.8,145,100,'highland'),(78.8,43.2,270,100,'highland')]:
 x,y=project((lon,lat));parts.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx}" ry="{ry}" fill="url(#{kind})"/>')
parts.append('<rect width="1440" height="860" fill="url(#hatch)"/>')
parts.append('</g>')
# Major waterways from Natural Earth. Lake centerlines are excluded.
river_names=[]
for f in rivers:
 p=f['properties'];g=f['geometry'];lines=g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]
 if p.get('featurecla')=='Lake Centerline':continue
 d=''.join(pathline(simplify(line,.015)) for line in lines if binter(line))
 if not d:continue
 river_names.append(p.get('name'))
 parts.append(f'<path d="{d}" fill="none" stroke="#7ca6a7" stroke-width="1.45" opacity=".78" stroke-linecap="round"/>')
lake_names=[]
for f in lakes:
 d=polygon_path(f['geometry'])
 if not d:continue
 lake_names.append(f['properties'].get('name'))
 parts.append(f'<path d="{d}" fill="url(#water)" stroke="#7b9e99" stroke-width=".8" fill-rule="evenodd"/>')
# Decorative engraved mountain chains at broadly correct range locations.
rng=random.Random(11)
ranges=[('altai',[(83.2,49.6),(84.4,49.7),(85.6,49.5),(86.7,49.2),(87.6,48.8),(88.4,48.2),(89.2,47.8)]),('tian-shan',[(69.7,41.7),(70.9,41.8),(72.2,41.6),(73.3,41.4),(74.5,41.5),(75.6,41.7),(76.8,41.8),(78.1,42.1),(79.4,42.1),(80.6,42.2),(81.8,42.3),(83.1,42.4),(84.3,42.5),(85.5,42.3),(86.8,42.1)]),('zhongar',[(78.8,44.5),(79.6,44.7),(80.4,44.8),(81.3,44.9),(82.1,45.1)]),('mugodzhar',[(58.7,50.3),(58.5,49.7),(58.5,49),(58.7,48.4)])]
parts.append('<g opacity=".38" aria-label="Decorative mountain symbols">')
for name,chain in ranges:
 for i,(lon,lat) in enumerate(chain):
  x,y=project((lon,lat));scale=rng.uniform(.8,1.35) if name!='mugodzhar' else .72
  parts.append(f'<use href="#mountain" transform="translate({x:.1f} {y:.1f}) scale({scale:.2f})"/>')
  if name in ['altai','tian-shan']:
   parts.append(f'<use href="#mountain" transform="translate({x+15:.1f} {y+20:.1f}) scale({scale*.67:.2f})" opacity=".8"/>')
parts.append('</g>')
parts.append('<g clip-path="url(#kazakhstan)" opacity=".26">')
for lon,lat in [(70.8,50),(71.5,49.5),(72.4,49.8),(73.3,49.4),(74.3,49.6),(75.1,48.8),(76,49.3),(76.5,48.3),(67.5,48.9),(68,49.6),(69,48.4)]:
 x,y=project((lon,lat));parts.append(f'<use href="#lowhill" transform="translate({x:.1f} {y:.1f}) scale(1.2)"/>')
parts.append('</g>')
# Fine geographic graticule; no coordinate labels to compete with interface.
parts.append('<g stroke="#757f6c" stroke-width=".5" opacity=".11" fill="none">')
for lon in range(45,91,5):
 x,_=project((lon,57));parts.append(f'<path d="M{x:.1f} 0V860"/>')
for lat in range(40,58,5):
 _,y=project((43,lat));parts.append(f'<path d="M0 {y:.1f}H1440"/>')
parts.append('</g>')
# Very subtle paper texture.
parts.append('<rect width="1440" height="860" fill="#e6ddc1" opacity=".24" filter="url(#grain)" style="mix-blend-mode:multiply"/>')
# Labels use installed browser serif stacks and remain in SVG at any zoom.
def label(text,lon,lat,size=12,fill='#6f795f',spacing=3,opacity=.65,italic=False,rotation=0):
 x,y=project((lon,lat)); trans=f' transform="rotate({rotation} {x:.1f} {y:.1f})"' if rotation else ''
 parts.append(f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="middle" font-family="Georgia, Times New Roman, serif" font-size="{size}" letter-spacing="{spacing}" fill="{fill}" opacity="{opacity}"'+(' font-style="italic"' if italic else '')+trans+'>'+escape(text)+'</text>')
label('K A Z A K H S T A N',67.5,48.1,29,'#777c60',2,.35)
label('S A R Y A R Q A',72.9,49.8,13,'#7a7e60',2,.62)
label('B E T P A Q   D A L A',70.5,45.65,11,'#947f5e',1,.65)
label('Ü S T I R T',55.9,43.8,12,'#8b7d5e',1,.65)
label('J E T I S U',79.3,46.35,12,'#647d67',1,.65)
label('R U S S I A',71,55.8,16,'#65735e',3,.5)
label('C H I N A',86.1,43.8,14,'#65735e',2,.55)
label('K Y R G Y Z S T A N',75.2,40.7,11,'#65735e',1,.65)
label('U Z B E K I S T A N',63.4,41.2,12,'#65735e',1,.65)
label('T U R K M E N I S T A N',56.4,39.9,10,'#65735e',1,.6)
label('Caspian Sea',49.8,43.5,15,'#486e72',1,.65,True,-74)
label('Aral Sea',59.4,44.6,12,'#486e72',.3,.75,True)
label('Lake Balkhash',74.8,47.1,12,'#486e72',.3,.8,True)
label('Alaköl',81.5,46.4,11,'#486e72',.3,.75,True)
label('Lake Zaysan',83.7,48.7,10,'#486e72',.3,.75,True)
label('Altai Mountains',86,50.8,11,'#65735e',.5,.7,True,17)
label('Tian Shan',77,40.9,12,'#65735e',1,.6,True)
for name,lon,lat,dx,dy in [('Astana',71.4491,51.1694,10,4),('Almaty',76.8897,43.2389,10,4),('Shymkent',69.5901,42.3417,-10,-9),('Aqtau',51.1975,43.6532,-10,-8),('Aqtöbe',57.167,50.283,9,-4)]:
 x,y=project((lon,lat));anchor='start' if dx>0 else 'end'
 parts.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="2.6" fill="#666f59" stroke="#eee6cc" stroke-width="1.1"/><text x="{x+dx:.2f}" y="{y+dy:.2f}" text-anchor="{anchor}" font-family="Arial, sans-serif" font-size="11" letter-spacing=".6" fill="#65705c">{name}</text>')
parts.append('</g></svg>')
(ASSETS/'kazakhstan-map.svg').write_text('\n'.join(parts))
metadata={
 'title':'TAMGA Kazakhstan geographic reference base',
 'viewBox':[0,0,WIDTH,HEIGHT],
 'geographicBounds':{'west':43,'south':38,'east':91,'north':57},
 'projection':{'type':'Plate carree with aspect ratio adjusted for regional readability','x':'(longitude - 43) / 48 * 1440','y':'(57 - latitude) / 19 * 860'},
 'sources':[{'title':n,'url':BASE+n+'.geojson','license':'Public domain, Natural Earth'} for n in NAMES],
 'licenseUrl':'https://www.naturalearthdata.com/about/terms-of-use/',
 'notes':['Modern national borders are geographic context, not historical political boundaries.','Lake outlines reflect the Natural Earth reference dataset and are not live measurements.','Mountain symbols and surface washes are decorative; they are not measured elevation or vegetation.','This map is an educational overview, not suitable for navigation or locating vulnerable archaeological surfaces.'],
 'rivers':sorted(set(x for x in river_names if x)),
 'lakes':sorted(set(x for x in lake_names if x))
}
(ASSETS/'map-metadata.json').write_text(json.dumps(metadata,indent=2,ensure_ascii=False)+'\n')
print('Created',ASSETS/'kazakhstan-map.svg',(ASSETS/'kazakhstan-map.svg').stat().st_size,'bytes')
print('Lakes:',metadata['lakes'])
print('Rivers:',metadata['rivers'])
