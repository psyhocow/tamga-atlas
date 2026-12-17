import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const read = p=>readFileSync(p,'utf8');
const html = read('index.html');
for (const [,path] of html.matchAll(/(?:href|src)="(?!#)([^"?]+)/g)) {
  assert(existsSync(path),path);
}
const {sites,sources,galleries}=vm.runInNewContext(read('assets/sites.js')+'\n;({sites,sources,galleries})',Object.create(null));
assert.equal(new Set(sites.map(s=>s.id)).size,sites.length);
assert.equal(new Set(sites.map(s=>s.country)).size,5);
for (const s of sites){
  assert(galleries[s.id]?.length >= 2, s.name+' needs at least two photos');
  assert(s.x>33&&s.x<99&&s.y>22&&s.y<64,s.name);
  assert(html.includes('id="'+s.icon+'"'),s.icon);
  assert(s.facts.length>=3 && s.facts.length<=4 && s.reading && s.relevance && s.refs.length,s.name);
  assert(/^[a-z-]+$/.test(s.id));
  for(const id of s.refs){
    const [label,url,note]=sources[id];
    assert(label && note && new URL(url).protocol==='https:',id);
  }
}
const credits=JSON.parse(read('assets/visual-credits.json')).photos;
const seen=new Set();
assert.equal(new Set(credits.map(p=>p.sourceUrl)).size,credits.length,'Duplicate photo source');
for(const [id,photos] of Object.entries(galleries)){
  assert(sites.some(site=>site.id===id) && photos.length,id);
  for(const photo of photos){
    assert(!seen.has(photo.src),photo.src);
    seen.add(photo.src);
    const credit=credits.find(c=>c.file===photo.src);
    assert(credit && credit.site===id && credit.author===photo.author &&
      credit.sourceUrl===photo.source && credit.caption===photo.caption &&
      credit.publisher===photo.publisher && credit.licenseUrl===photo.terms && credit.license===photo.license,photo.src);
    const data=readFileSync(photo.src);
    assert.equal(data.toString('ascii',8,12),'WEBP');
    assert.equal(data.readUInt32LE(4)+8,data.length,photo.src);
  }
}
assert.equal(seen.size,credits.length);
console.log('Checked '+seen.size+' gallery photos and their source credits.');
const image=readFileSync('assets/central-asia.webp');
assert.equal(image.toString('ascii',8,12),'WEBP');
assert.equal(image.readUInt32LE(4)+8,image.length);
assert(!/compass|class="frame"/i.test(html));
new vm.Script(read('app.js'));
console.log('Checked '+sites.length+' records, '+Object.keys(sources).length+' references, map, local paths and JavaScript syntax.');

// Exercise the same distance and separation calculations used by the browser.
const {clusterPoints,separationScale}=vm.runInNewContext(
  read('assets/clusters.js')+'\n;({clusterPoints,separationScale})',Object.create(null));
const aspect=92/68;
const project=(scale,dx=0)=>sites.map(site=>({site,x:(site.x-68)*scale+dx,y:(44-site.y)*aspect*scale}));
let expanded=0;
for(const diameter of [38,41,45,50,56,64]){
  for(const scale of [11.5,13,16,20,24,31,38,50,65,90,120,160]){
    const spacing=diameter+10;
    const groups=clusterPoints(project(scale),spacing);
    const all=groups.flatMap(g=>g.members);
    assert.equal(all.length,sites.length);
    assert.equal(new Set(all).size,sites.length);
    const shifted=clusterPoints(project(scale,313),spacing);
    const keys=gs=>gs.map(g=>g.members.map(s=>s.id).sort().join(',')).sort().join('|');
    assert.equal(keys(groups),keys(shifted),'Panning must not change membership');
    for(const group of groups){
      if(group.members.length===1)continue;
      const target=separationScale(group.members,sites,aspect,spacing+1);
      assert(target>scale);
      const split=clusterPoints(project(target),spacing);
      for(const site of group.members){
        assert(split.some(g=>g.members.length===1 && g.members[0]===site),site.id);
      }
      expanded++;
    }
  }
}
assert(expanded>0);
console.log('Checked '+expanded+' cluster expansions and all site counts.');
