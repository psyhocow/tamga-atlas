'use strict';
const $=s=>document.querySelector(s);
const map=$('#map'), panel=$('#panel'), land=$('#land'), article=$('article');
const pins=$('#pins'), names=$('#place-names'), directory=$('#directory');
const width=66, height=42, west=33, north=64, aspect=92/68;
const clamp=(a,b,c)=>Math.min(c,Math.max(a,b));
let w,h,base,z=1,scale,lon,lat,selected=null,previous=null;
const defaultCenter=()=>w<h*1.10?[68.65,43.1]:[66.65,43.65];
const pinSpacing=()=>sites[0].size+10;
const minimumZoom=()=>Math.max(.7,11.5/base,w/width/base,h/height/aspect/base);
const maximumZoom=()=>Math.max(12,160/base);
const position=(x,y)=>[(x-lon)*scale+w/2,(lat-y)*scale*aspect+h/2];
const geographic=(x,y)=>[lon+(x-w/2)/scale,lat-(y-h/2)/(scale*aspect)];
const overlap=(a,b,pad=0)=>a[0]<b[2]+pad && a[2]+pad>b[0] && a[1]<b[3]+pad && a[3]+pad>b[1];
const box=(x,y,r)=>[x-r,y-r,x+r,y+r];

const list=directory.querySelector('nav');
const trigger=directory.querySelector('summary');
const grouped=[...sites].sort((a,b)=>a.country.localeCompare(b.country)||a.name.localeCompare(b.name));
let lastCountry='';
for(const s of grouped){
  if(s.country!==lastCountry){
    lastCountry=s.country;
    const country=document.createElement('h3');
    country.textContent=s.country;
    list.append(country);
  }
  const item=document.createElement('button');
  item.innerHTML='<svg class="motif" aria-hidden="true" viewBox="0 0 40 40"><use href="#'+s.icon+'"/></svg>'+s.name;
  item.onclick=()=>{
    directory.open=false;
    choose(s,true,true);
  };
  list.append(item);
  s.item=item;
}
directory.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&directory.open){
    e.preventDefault();e.stopPropagation();directory.open=false;trigger.focus();return;
  }
  if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();
  directory.open=true;
  const items=[...list.querySelectorAll('button')];
  const index=items.indexOf(document.activeElement);
  const target=e.key==='Home'?0:e.key==='End'?items.length-1:
    (index+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;
  items[target].focus();
});
document.addEventListener('pointerdown',e=>{
  if(!directory.contains(e.target))directory.open=false;
});
document.addEventListener('focusin',e=>{
  if(!directory.contains(e.target))directory.open=false;
});
directory.addEventListener('toggle',()=>{if(directory.open)list.scrollTop=0});
for(const s of sites) {
  const pin=document.createElement('button');
  pin.className='pin'; pin.id='pin-'+s.id;
  pin.setAttribute('aria-label',s.name+', '+s.country);
  pin.setAttribute('aria-controls','panel');
  pin.setAttribute('aria-expanded','false');
  pin.innerHTML='<span class="medal"><svg class="motif" aria-hidden="true" viewBox="0 0 40 40"><use href="#'+s.icon+'"/></svg></span><span class="name">'+s.name+'</span>';
  pin.onclick=()=>choose(selected===s?null:s);
  pins.append(pin);
  s.pin=pin;
}
const locations=[
  // text, longitude, latitude, size at the reference scale, rotation, type
  ['Kazakhstan',64.7,50.02,29,-3,'major'],
  ['Uzbekistan',63.27,42.85,18,19,'country'],
  ['Kyrgyzstan',77.18,41.57,17,-5,'country'],
  ['Tajikistan',70.32,38.59,17,-5,'country'],
  ['Turkmenistan',58.78,39.16,18,7,'country'],
  ['Caspian Sea',50.99,42.58,23,77,'water sea'],
  ['Lake Balkhash',76.10,46.98,16,-7,'water'],
  ['Aral Sea',59.59,46.99,15,0,'water'],
  ['China',83,39,22,0,'neighbor'],
  ['Iran',55.93,34.68,21,0,'neighbor'],
  ['Afghanistan',66.9,35.46,17,-6,'neighbor'],
  ['Tian Shan',81.35,42.45,15,-10,'range'],
  ['Russia',61.1,54.9,23,-5,'neighbor'],
  ['Syr Darya',64.63,44.94,14,31,'water'],
  ['Amu Darya',62.55,40.72,14,45,'water'],
  ['Altai',85.2,49.99,16,13,'range'],
  ['Pamir',75.7,38.47,15,10,'range'],
  ['Kyzylkum',63.44,41.82,13,17,'desert'],
  ['Karakum',59,38.55,13,9,'desert'],
  ['Ustyurt',55.68,44.61,14,-4,'desert'],
  ['Ural',51.9,49.25,14,-66,'water'],
  ['Issyk-Kul',77.68,42.89,14,-7,'water',48],
  ['Irtysh',78.64,51.85,14,36,'water'],
  ['Saryarka',72.8,48.45,15,-8,'desert',43],
  ['Lake Zaysan',83.87,48.13,14,4,'water',46],
  ['Fergana Range',74.31,40.63,14,46,'range',85],
  ['Chu-Ili Mountains',75.3,44.18,14,-31,'range',98],
  ['Karatau',68.88,43.48,14,39,'range',95],
  ['Wakhan Valley',72,36.76,14,-9,'range',105],
  ['Kopet Dag',57.82,37.73,14,15,'range',50],
  ['Pakistan',73,33.7,19,0,'neighbor'],
  ['India',78.48,31,22,0,'neighbor'],
  ['Mongolia',94,47.5,21,0,'neighbor']
].map(([title,x,y,size,angle,type,min=0])=>{
  const el=document.createElement('span');
  el.className='label '+type; el.textContent=title;
  el.style.setProperty('--tilt',angle+'deg'); names.append(el);
  return {el,x,y,size,angle,type,min};
});

function measure(){
  w=map.clientWidth;h=map.clientHeight;
  const narrow=w<h*1.10;
  base=Math.max(11.5,w/width,h/(height*aspect),Math.min(w/(narrow?25.5:38.6),h/(aspect*17.4)));
  if(!lon) [lon,lat]=defaultCenter();
  if(z===1&&atHome) [lon,lat]=defaultCenter();
  z=clamp(minimumZoom(),z,maximumZoom());
  scale=base*z;
  for(const s of sites){
    s.pin.hidden=false;
    s.pin.className='pin';
  }
  for(const s of sites){
    s.size=s.pin.offsetWidth;
    s.nameWidth=s.pin.lastElementChild.offsetWidth;
    s.nameHeight=s.pin.lastElementChild.offsetHeight;
  }
}
const viewer=$('#gallery'), stage=$('#photo-stage'), large=$('#photo-large');
const strip=$('#thumbnails'), backPhoto=$('#photo-prev'), nextPhoto=$('#photo-next');
const photoCount=photos=>photos.length===1?'1 photo':photos.length+' photos';
const attribution=p=>`<a href="${p.source}" target="_blank" rel="noopener noreferrer">${p.author}</a> · <a href="${p.terms}" target="_blank" rel="noopener noreferrer">${p.publisher || p.license}</a> · ${p.publisher ? "WebP" : "resized, WebP"}`;
let album=[], currentPhoto=0, swipe=null;

function showPhoto(index){
  currentPhoto=(index+album.length)%album.length;
  const p=album[currentPhoto];
  large.alt=p.caption;
  large.src=p.src;
  $('#gallery-count').textContent=(currentPhoto+1)+' / '+album.length;
  $('#photo-info').innerHTML=`<div>${p.caption}</div>${attribution(p)}`;
  for(const [i,button] of Array.from(strip.children).entries()){
    button.setAttribute('aria-current',String(i===currentPhoto));
  }
  const thumb=strip.children[currentPhoto];
  strip.scrollLeft=thumb.offsetLeft-(strip.clientWidth-thumb.offsetWidth)/2;
}
function openPhotos(site,photos){
  album=photos;
  $('#gallery-name').textContent=site.name;
  strip.hidden=backPhoto.hidden=nextPhoto.hidden=album.length===1;
  strip.replaceChildren(...album.map((photo,i)=>{
    const button=document.createElement('button');
    button.setAttribute('aria-label','Photo '+(i+1)+', '+photo.caption);
    const thumb=new Image();
    thumb.alt='';
    thumb.src=photo.src;
    button.append(thumb);
    button.onclick=()=>showPhoto(i);
    return button;
  }));
  viewer.showModal();
  showPhoto(0);
}
$('#gallery-close').onclick=()=>viewer.close();
viewer.addEventListener('close',()=>{swipe=null});
backPhoto.onclick=()=>showPhoto(currentPhoto-1);
nextPhoto.onclick=()=>showPhoto(currentPhoto+1);
viewer.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const destinations={ArrowLeft:currentPhoto-1,ArrowRight:currentPhoto+1,Home:0,End:album.length-1};
  if(Object.hasOwn(destinations,e.key)){
    e.preventDefault();
    showPhoto(destinations[e.key]);
    if(strip.contains(e.target))strip.children[currentPhoto].focus({preventScroll:true});
  }
});
stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary){swipe=null;return}
  if(e.button!==0||e.target.closest('button')||album.length<2)return;
  swipe={id:e.pointerId,x:e.clientX,y:e.clientY};
  stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointercancel',()=>{swipe=null});
stage.addEventListener('pointerup',e=>{
  if(swipe?.id!==e.pointerId)return;
  const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
  swipe=null;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3)showPhoto(currentPhoto+(dx<0?1:-1));
});

function panelContent(s) {
  const photos=galleries[s.id];
  const photo=photos ? `<figure>
    <button class="photo-open" aria-haspopup="dialog" aria-label="Open ${s.name} gallery, ${photoCount(photos)}">
      <img src="${photos[0].src}" alt="${photos[0].caption}" draggable="false">
      <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M4 15v5h5m6 0h5v-5"/></svg>${photoCount(photos)}</span>
    </button>
    <figcaption>${photos[0].caption} · ${attribution(photos[0])}</figcaption>
  </figure>` : '';
  const refs=s.refs.map(k=>{
    const [label,link,note]=sources[k];
    return '<p><a href="'+link+'">'+label+'</a><small>'+note+'</small></p>';
  }).join('');
  const context=s.refs.some(k=>sources[k][1].startsWith(tentative))?
    '<p>National submissions on UNESCO’s Tentative List describe proposed sites. Inclusion on that list does not confer World Heritage status.</p>':'';
  article.innerHTML='<p class="country">'+s.country+'</p><h2 id="site-name" tabindex="-1">'+s.name+'</h2><p class="region">'+s.region+'</p>'+photo+
    '<ul>'+s.facts.map(f=>'<li>'+f+'</li>').join('')+'</ul>'+
    '<h3>Reading the evidence</h3><p>'+s.reading+'</p>'+
    '<h3>Kazakhstan today</h3><p>'+s.relevance+'</p>'+
    '<p class="term">A <strong>petroglyph</strong> is an image made by cutting, pecking or scratching the surface of a rock.</p>'+
    '<details><summary>Sources &amp; interpretation</summary>'+refs+context+
    '<p><a href="https://openu.kz/kz/book/sapiens-adamzattyng-qysqasha-tarihy">Yuval Noah Harari, <i>Sapiens</i></a> (HarperCollins, 2018, assigned pp. 11–167), chapter 3. Harari asks how much surviving objects can tell us about past beliefs. Here we apply that question to later Central Asian carvings.</p>'+
    '<p>Archaeologists compare carving techniques, styles and overlapping lines. Weathering and later additions can obscure the earliest marks.</p>'+
    '<p>Survey chapters appear in Jean Clottes, ed., <i>Rock Art in Central Asia</i> (ICOMOS, 2011).</p>'+
    '<small>Map data from <a href="https://www.naturalearthdata.com/">Natural Earth</a>. Modern borders and approximate locations give geographic context. Mountain drawings and marker symbols are illustrations.</small></details>'+
    '<details><summary>CS-2603 · Group credits</summary><p><b>History of Kazakhstan</b><br>Seminar 1 · Part 2 · Task 1</p><p>Yeskendir Kambar<br>Yegor Shevnin<br>Anatoliy Kaliyev<br>Amina Syrlybayeva</p>'+
    '<p><b>AI disclosure</b><br>We used ChatGPT (Codex) to compare our research notes with published sources, draft and organise the English entries, and design, code and test the interactive map.</p></details>';
  for(const a of article.querySelectorAll('a')){a.target='_blank';a.rel='noopener noreferrer'}
  if(photos) article.querySelector('.photo-open').onclick=()=>openPhotos(s,photos);
  article.scrollTop=0;
}

const clusterPins=new Map();
function clusterButton(members){
  const key=members.map(s=>s.id).sort().join(' ');
  if(clusterPins.has(key))return clusterPins.get(key);
  const pin=document.createElement('button');
  pin.className='pin cluster';
  pin.dataset.sites=key;
  const title=members.map(s=>s.name).join(', ');
  pin.title=title;
  pin.setAttribute('aria-label','Zoom to '+members.length+' sites: '+title);
  const count=document.createElement('span');
  count.className='medal';
  count.textContent=members.length;
  pin.append(count);
  pin.onclick=e=>expandCluster(members,e.detail===0);
  clusterPins.set(key,pin);
  pins.append(pin);
  return pin;
}
function expandCluster(members,keyboard){
  const startScale=scale;
  if(selected)choose(null);
  directory.open=false;
  const xs=members.map(s=>s.x), ys=members.map(s=>s.y);
  const left=Math.min(...xs),right=Math.max(...xs),bottom=Math.min(...ys),top=Math.max(...ys);
  const diameter=sites[0].size;
  const needed=separationScale(members,sites,aspect,pinSpacing()+1);
  const spanX=right-left,spanY=(top-bottom)*aspect;
  const menu=trigger.getBoundingClientRect(),viewport=map.getBoundingClientRect();
  const safeTop=menu.bottom-viewport.top+8;
  const pad=diameter/2+7;
  const inset=spanY*needed+2*pad+safeTop<=h?safeTop:0;
  const fit=Math.min((w-2*pad)/spanX,(h-2*pad-inset)/spanY);
  const target=Math.max(needed,Math.min(fit,Math.max(startScale*1.15,needed*1.33)));
  atHome=false;
  z=clamp(minimumZoom(),target/base,maximumZoom());
  lon=(left+right)/2;
  lat=(bottom+top)/2;
  // The upper-right menu must not cover a newly separated marker.
  const halfY=spanY*base*z/2,halfX=spanX*base*z/2;
  if(h/2-halfY<safeTop+pad && w/2+halfX+pad>menu.left-viewport.left){
    if(inset)lat+=inset/(2*base*z*aspect);
    else lon+=Math.max(0,Math.min(w/2-halfX-pad,w/2+halfX+pad-(menu.left-viewport.left)))/(base*z);
  }
  draw();
  (keyboard?members[0].pin:map).focus({preventScroll:true});
}
let atHome=true;
function draw(){
  scale=base*z;
  const dx=w/2/scale,dy=h/2/scale/aspect;
  lon=clamp(west+dx,lon,west+width-dx);
  lat=clamp(north-height+dy,lat,north-dy);
  const [left,top]=position(west,north);
  land.style.transform='translate('+left+'px,'+top+'px) scale('+scale/68+')';
  $('#plus').disabled=z>=maximumZoom()-.001;
  $('#minus').disabled=z<=minimumZoom()+.001;
  const title=$('h1');
  const origin=map.getBoundingClientRect();
  const rect=el=>{const r=el.getBoundingClientRect();return [r.left-origin.left,r.top-origin.top,r.right-origin.left,r.bottom-origin.top]};
  const occupied=[rect(trigger),rect($('#zoom'))],heading=rect(title);
  let showTitle=z<=1.08&&h>=395&&w>=330&&(!selected||w>610);
  const points=[];
  for(const site of sites){
    const [x,y]=position(site.x,site.y);
    if(x>=0 && y>=0 && x<=w && y<=h)points.push({site,x,y});
  }
  const groups=clusterPoints(points,pinSpacing());
  const active=new Set(),visible=[];
  for(const {x,y,members} of groups){
    const single=members.length===1;
    const site=members[0];
    const pin=single?site.pin:clusterButton(members);
    const r=site.size/2;
    const b=box(x,y,r+3);
    if(overlap(b,heading,7))showTitle=false;
    occupied.push(b);
    active.add(pin);
    pin.style.left=x+'px';pin.style.top=y+'px';
    if(single){
      site.px=x;site.py=y;
      visible.push(site);
    }else{
      pin.classList.toggle('contains-selection',members.includes(selected));
    }
  }
  for(const pin of pins.children)pin.hidden=!active.has(pin);
  visible.sort((a,b)=>Number(b===selected)-Number(a===selected));
  title.style.visibility=showTitle?'visible':'hidden';
  if(showTitle)occupied.push(heading);
  for(const s of visible){
    const x=s.px,y=s.py,r=s.size/2,hw=s.nameWidth/2,hh=s.nameHeight/2;
    const offset=w<500?6:11;
    const pref=w<620?({'tamgaly':'side-l','saimaluu-tash':'side-l','sarmishsay':'side-l','kyrk-deshik':'above','langar':'side-r','terekty-aulie':'above'}[s.id]||''):'';
    let found=false;
    for(const side of new Set([pref,'','side-r','side-l','above'])){
      const a=x+(side==='side-r'?1:side==='side-l'?-1:0)*(r+offset+hw);
      const b=y+(side===''?1:side==='above'?-1:0)*(r+8+hh);
      const bounds=[a-hw,b-hh,a+hw,b+hh];
      if(bounds[0]<10||bounds[2]>w-10||bounds[1]<10||bounds[3]>h-10||occupied.some(o=>overlap(o,bounds,3)))continue;
      s.pin.className='pin '+side; occupied.push(bounds);found=true;break;
    }
    s.pin.lastElementChild.style.visibility=found?'visible':'hidden';
    s.pin.title=found?'':s.name+' · '+s.country;
  }
  renderText(occupied);
}
const pen=document.createElement('canvas').getContext('2d');
function renderText(occupied){
  for(const {el,x,y,size,angle,type,min} of locations) {
    const compact=scale<24;
    const [a,b]=position(compact&&type==='major'?64:x,compact&&type==='major'?51.2:y);
    el.style.visibility='hidden';
    if(scale<min||a<0||a>w||b<0||b>h)continue;
    const country=['major','country','neighbor'].includes(type);
    const em=clamp(type==='major'?17:country?11:10,size*Math.pow(scale/36,.61),size*1.55);
    pen.font=country?'600 '+em+'px "Cormorant Garamond", Georgia':'italic '+em+'px Georgia';
    const spacing=country?(type==='country'?(compact?.095:.21):.29):type==='water'?.09:.23;
    if(type==='country')el.style.letterSpacing=spacing+'em';
    const tw=pen.measureText(country?el.textContent.toUpperCase():el.textContent).width+spacing*em*el.textContent.length;
    const sin=Math.abs(Math.sin(angle*Math.PI/180)),cos=Math.abs(Math.cos(angle*Math.PI/180));
    const sx=(tw*cos+em*sin)/2,sy=(tw*sin+em*cos)/2;
    const shifts=type==='country'?[[0,0],[-.45,.25],[.6,.18],[-1.15,-.15],[1.15,-.12],[-1.5,.45],[.05,-.42]]:[[0,0]];
    for(const [u,v] of shifts){
      const cx=a+u*scale,cy=b-v*scale*aspect;
      const r=[cx-sx,cy-sy,cx+sx,cy+sy];
      if(r[0]<9||r[1]<9||r[2]>w-9||r[3]>h-9||occupied.some(o=>overlap(o,r,3)))continue;
      occupied.push(r);el.style.visibility='visible';
      el.style.left=cx+'px';el.style.top=cy+'px';el.style.setProperty('--size',em+'px');
      break;
    }
  }
}
function bringIntoView(s){
  const [x,y]=position(s.x,s.y);
  const margin=Math.min(w*.32,Math.max(100,s.nameWidth*.62));
  const nx=clamp(margin,x,w-margin),ny=clamp(98,y,h-84);
  lon+=(x-nx)/scale;lat-=(y-ny)/scale/aspect;
}
function choose(site,update=true,center=false){
  const was=selected;
  if(!was&&site)previous={lon,lat,z,atHome};
  selected=site;
  panel.hidden=!site;
  for(const s of sites){
    s.pin.setAttribute('aria-expanded',String(s===site));
    s.item.setAttribute('aria-current',String(s===site));
  }
  if(site){
    panelContent(site);measure();
    if(center){
      atHome=false;lon=site.x;lat=site.y;z=site.detail?Math.max(4,110/base):1.8;
      scale=base*z;
    }else if(atHome){
      [lon,lat]=defaultCenter();
      if(w<560||h<430){lon=site.x;lat=site.y;atHome=false;z=Math.min(3,Math.max(1.4,30/base));scale=base*z}
    }
    // A narrower map or the site directory can put the selected site back
    // inside a cluster. Keep it individually accessible when opening the panel.
    const separated=separationScale([site],sites,aspect,pinSpacing()+6);
    if(scale<separated){
      atHome=false;
      z=Math.min(maximumZoom(),separated/base);
      scale=z*base;lon=site.x;lat=site.y;
    }
    bringIntoView(site);
    draw();
    $('#site-name').focus({preventScroll:true});
  }else{
    if(previous) ({lon,lat,z,atHome}=previous);
    previous=null;measure();draw();
    (was&&!was.pin.hidden?was.pin:map).focus({preventScroll:true});
  }
  if(update){
    const url=new URL(location.href);url.hash=site?site.id:'';
    try{history.replaceState(null,'',url.href)}catch{}
  }
}
function readHash(){
  if(viewer.open)viewer.close();
  const id=location.hash.slice(1).toLowerCase().replace(/^tanbaly$/,'tamgaly');
  const site=sites.find(s=>s.id===id)||null;
  if(site!==selected){
    choose(site,false,!!site);
  }
}
function home(){
  if(selected)choose(null);
  atHome=true;z=1;[lon,lat]=defaultCenter();
  draw();
}
function zoom(next,x=w/2,y=h/2){
  const [a,b]=geographic(x,y);
  z=clamp(minimumZoom(),next,maximumZoom());
  atHome=false;
  lon=a-(x-w/2)/(base*z);
  lat=b+(y-h/2)/(base*z*aspect);
  draw();
}
function step(mult){
  let [x,y]=selected?position(selected.x,selected.y):[w/2,h/2];
  if(x<0||x>w||y<0||y>h){x=w/2;y=h/2}
  zoom(z*mult,x,y);
}
$('#plus').onclick=()=>step(1.45);
$('#minus').onclick=()=>step(1/1.45);
$('#reset').onclick=()=>{
  directory.open=false;
  if(selected)choose(null);
  home();trigger.focus({preventScroll:true});
};
$('#close').onclick=()=>choose(null);
const focusPoint=e=>{const r=map.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
map.addEventListener('wheel',e=>{
  if(e.target.closest('#directory'))return;
  e.preventDefault();
  const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?h:1);
  zoom(z*Math.exp(-clamp(-130,dy,130)*(e.ctrlKey?.012:.0026)),...focusPoint(e));
},{passive:false});
const touches=new Map();
let anchor=null,dragged=false;
function points(){
  const [a,b]=touches.values();
  return !b?[...a,0]:[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(b[0]-a[0],b[1]-a[1])];
}
map.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('#directory,#zoom'))return;
  if(!touches.size)dragged=false;
  if(!e.target.closest('.pin'))map.setPointerCapture(e.pointerId);
  touches.set(e.pointerId,focusPoint(e));
  anchor=points();
});
map.addEventListener('pointermove',e=>{
  if(!touches.has(e.pointerId))return;
  touches.set(e.pointerId,focusPoint(e));
  const [x,y,d]=points(),[a,b,old]=anchor;
  if(!dragged&&!d&&Math.hypot(x-a,y-b)<5)return;
  dragged=true;atHome=false;
  map.classList.add('grab');
  if(!map.hasPointerCapture(e.pointerId))map.setPointerCapture(e.pointerId);
  lon-=(x-a)/scale;lat+=(y-b)/scale/aspect;
  if(d&&old)zoom(z*d/old,x,y);else draw();
  anchor=[x,y,d];
});
function release(e){
  if(!touches.delete(e.pointerId))return;
  if(touches.size)anchor=points();
  else map.classList.remove('grab');
}
window.addEventListener('pointerup',release);
window.addEventListener('pointercancel',release);
map.addEventListener('click',e=>{
  if(dragged&&e.detail>0&&!e.target.closest('#directory,#zoom')){e.stopPropagation();return}
  if(selected&&!e.target.closest('button,#directory'))choose(null);
},true);
map.addEventListener('dblclick',e=>{
  if(!e.target.closest('button,#directory'))zoom(z*1.65,...focusPoint(e));
});
window.addEventListener('keydown',e=>{
  if(viewer.open)return;
  if(e.key==='Escape'&&selected){choose(null);return}
  if(e.metaKey||e.ctrlKey||e.altKey||panel.contains(e.target))return;
  const arrows={ArrowDown:[0,-1],ArrowUp:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
  if(arrows[e.key]){
    const [x,y]=arrows[e.key];atHome=false;
    lon+=x*72/scale;lat+=y*72/scale/aspect;draw();
  }else if(e.key==='+'||e.key==='=')step(1.45);
  else if(e.key==='-')step(1/1.45);
  else if(e.key==='Home'||e.key==='0')home();
  else return;
  e.preventDefault();
});
function resize(){
  measure();
  if(selected)bringIntoView(selected);
  draw();
}
resize();readHash();
new ResizeObserver(resize).observe(map);
document.fonts.ready.then(resize);
window.addEventListener('hashchange',readHash);
