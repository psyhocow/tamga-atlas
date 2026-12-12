import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const root = fs.existsSync('dist/index.html') ? 'dist' : '.';
const text = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const body = text.slice(text.indexOf('function validateSite('), text.indexOf('function saveEditor('));
const ctx = vm.createContext({ URL });
vm.runInContext(`const periodNames={bronze:'Bronze Age',iron:'Iron Age',medieval:'Medieval'}; const motifNames={animals:'Animals',people:'People',symbols:'Symbols',chariots:'Chariots'}; const safeURL=value=>{try{const u=new URL(value);return /^https?:$/.test(u.protocol)?u.href:'';}catch{return '';}}; ${body}; this.validateSite=validateSite;`, ctx);
const sites = JSON.parse(fs.readFileSync(path.join(root, 'assets/sites.json'), 'utf8'));
assert.equal(new Set(sites.map(s=>s.id)).size, sites.length, 'Site IDs must be unique');
sites.forEach((s,i)=>ctx.validateSite(s,i));
assert.throws(()=>ctx.validateSite({...sites[0],aliases:{}},0), /aliases/);
assert.throws(()=>ctx.validateSite({...sites[0],sources:[{title:'Bad',url:'javascript:alert(1)'}]},0), /source URL/);
assert.throws(()=>ctx.validateSite({...sites[0],lat:0},0), /coordinates/);
assert.throws(()=>ctx.validateSite({...sites[0],motifs:[]},0), /motif/);
const refs = new Set();
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const m of html.matchAll(/(?:src|href)="([^"#]+)"/g)) if (!m[1].includes('://') && !m[1].startsWith('#')) refs.add(m[1]);
for (const cssPath of ['styles.css','refinements.css','assets/fonts/fonts.css']) {
  const css=fs.readFileSync(path.join(root,cssPath),'utf8');
  for(const m of css.matchAll(/url\(['"]?([^)'"\s]+)['"]?\)/g)) if(!m[1].startsWith('data:')) refs.add(path.join(path.dirname(cssPath),m[1]));
}
sites.forEach(s=>{if(s.imageUrl)refs.add(s.imageUrl);});
const credits=JSON.parse(fs.readFileSync(path.join(root,'assets/visual-credits.json'),'utf8'));
credits.photos.forEach(p=>refs.add(p.file));
refs.forEach(ref=>assert.ok(fs.existsSync(path.join(root,ref)),`Missing local asset: ${ref}`));
assert.equal(fs.readFileSync(path.join(root,'CNAME'),'utf8').trim(),'map.shevn.in');
console.log(`Validated ${sites.length} source-linked sites, ${refs.size} local assets, import boundaries, and custom domain.`);
