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
const {sites,sources}=vm.runInNewContext(read('assets/sites.js')+'\n;({sites,sources})',Object.create(null));
assert.equal(new Set(sites.map(s=>s.id)).size,sites.length);
assert.equal(new Set(sites.map(s=>s.country)).size,5);
for (const s of sites){
  assert(s.x>33&&s.x<99&&s.y>22&&s.y<64,s.name);
  assert(html.includes('id="'+s.icon+'"'),s.icon);
  assert(s.facts.length>=3 && s.facts.length<=4 && s.reading && s.relevance && s.refs.length,s.name);
  assert(/^[a-z-]+$/.test(s.id));
  if(s.photo)assert(s.credit&&s.file&&existsSync('assets/photos/'+s.photo+'.webp'),s.name);
  for(const id of s.refs){
    const [label,url,note]=sources[id];
    assert(label && note && new URL(url).protocol==='https:',id);
  }
}
const image=readFileSync('assets/central-asia.webp');
assert.equal(image.toString('ascii',8,12),'WEBP');
assert.equal(image.readUInt32LE(4)+8,image.length);
assert(!/compass|class="frame"/i.test(html));
new vm.Script(read('app.js'));
console.log('Checked '+sites.length+' records, '+Object.keys(sources).length+' references, map, local paths and JavaScript syntax.');
