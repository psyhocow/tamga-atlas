/* TAMĞA · a self-contained, browser-local research atlas. */
'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg = (name, cls = '') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const safeURL = value => { try { const u = new URL(value); return /^https?:$/.test(u.protocol) ? u.href : ''; } catch { return ''; } };
const KEYS = {saved:'tamga-saved-v1', notes:'tamga-notes-v1', collection:'tamga-collection-v1', board:'tamga-board-v1'};
let storageWarning = false;
function readLocal(key, fallback) { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } }
function writeLocal(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { storageWarning = true; toast('Browser storage is unavailable. Export your work before leaving.'); return false; } }
const loadedSaved = readLocal(KEYS.saved, []);
const state = {sites:[], defaultSites:[], saved:new Set(Array.isArray(loadedSaved) ? loadedSaved : []), notes:readLocal(KEYS.notes, {}), query:'', region:'all', motifs:new Set(), period:'all', journal:false, selected:null, detailTab:'overview', labels:true, route:false, zoom:1, fit:1, x:0, y:0, discovery:true, presentation:false};
let credits = {photos:[],fonts:[]};
const viewport = $('#map-viewport');
const markerLayer = $('#marker-layer');
let frame = null;
let toastTimer;
let presentationInterval;
let secondsLeft = 120;
let timerRunning = false;
const motifNames = {animals:'Animals',people:'People',symbols:'Symbols',chariots:'Chariots'};
const periodNames = {bronze:'Bronze Age',iron:'Iron Age',medieval:'Medieval'};
const motifIcon = motif => ({animals:'animal',people:'human',symbols:'sun',chariots:'chariot'}[motif] || 'sun');
const siteIcon = site => site.id === 'tanbaly' ? 'sun' : motifIcon(site.motifs?.[0]);
const project = site => ({x:(site.lon-43)/48*1440,y:(57-site.lat)/19*860});
const pointOnScreen = site => { const p = project(site); return {x:p.x*state.zoom+state.x,y:p.y*state.zoom+state.y}; };
function toast(message) { clearTimeout(toastTimer); $('#toast').textContent = message; $('#toast').classList.add('visible'); toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 3600); }
function filteredSites() {
  const query = normalize(state.query).trim();
  return state.sites.filter(site => (!state.journal || state.saved.has(site.id)) && (state.region === 'all' || site.region === state.region) && (state.period === 'all' || site.periods.includes(state.period)) && (!state.motifs.size || site.motifs.some(m => state.motifs.has(m))) && (!query || normalize([site.name,site.localName,site.region,site.description,site.id==='tanbaly'?'Tamgaly Таңбалы':'',site.motifs.join(' '),...(site.aliases || [])].join(' ')).includes(query)));
}
function updateRegions() {
  const regions = [...new Set(state.sites.map(s => s.region))].sort();
  if (!regions.includes(state.region)) state.region = 'all';
  $('#region-filter').innerHTML = `<option value="all">All regions</option>${regions.map(r=>`<option value="${escapeHTML(r)}">${escapeHTML(r)}</option>`).join('')}`;
  $('#region-filter').value = state.region;
}
function renderList() {
  const sites = filteredSites();
  $('#saved-count').textContent = state.sites.filter(s=>state.saved.has(s.id)).length;
  $('#result-count').textContent = `${sites.length} ${sites.length === 1 ? 'place' : 'places'} ${state.journal ? 'in your journal' : 'to discover'}`;
  $('#map-place-count').textContent = `${sites.length} ${sites.length === 1 ? 'site' : 'sites'} in the collection`;
  $('#sidebar-heading').textContent = state.journal ? 'Your field journal.' : 'Echoes in stone.';
  $('#sidebar-description').textContent = state.journal ? 'A personal collection of places and ideas to return to.' : 'Follow the traces of people, stories, and beliefs across the Great Steppe.';
  $('#nav-map').classList.toggle('active', !state.journal);
  $('#nav-saved').classList.toggle('active', state.journal);
  $('#nav-map').toggleAttribute('aria-current', !state.journal);
  $('#nav-saved').toggleAttribute('aria-current', state.journal);
  const sampleCount = sites.filter(s=>s.sample !== false).length;
  $('.small-pill').textContent = sampleCount === sites.length ? 'SAMPLE SET' : sampleCount ? 'WORKING SET' : 'TEAM RESEARCH';
  $('#site-list').innerHTML = sites.length ? sites.map(site=>`<div class="site-row ${state.selected===site.id?'selected':''}" data-id="${escapeHTML(site.id)}"><button class="site-row-main" data-open="${escapeHTML(site.id)}" aria-label="Explore ${escapeHTML(site.name)}"><span class="site-glyph">${svg(siteIcon(site))}</span><span class="site-row-text"><span class="site-row-name">${escapeHTML(site.name)}</span><span class="site-row-region">${escapeHTML(site.region)}</span></span></button><button class="row-save ${state.saved.has(site.id)?'saved':''}" data-save="${escapeHTML(site.id)}" aria-label="${state.saved.has(site.id)?'Unsave':'Save'} ${escapeHTML(site.name)}" aria-pressed="${state.saved.has(site.id)}">${svg('save')}</button></div>`).join('') : `<div class="empty-list">${svg(state.journal?'save':'search')}<h3>${state.journal && !state.saved.size ? 'A story starts with a place.' : 'No matching places.'}</h3><p>${state.journal && !state.saved.size ? 'Use the bookmark beside a site to add it to your journal.' : 'Try a different search or clear your filters.'}</p><button id="empty-reset">${state.journal?'Explore all sites':'Clear filters'}</button></div>`;
  $('#no-map-results').hidden = sites.length > 0;
  $('#discovery-card').hidden = !state.discovery || !!state.selected || state.journal || !sites.length;
  if (state.selected && !sites.some(s=>s.id===state.selected)) closeDetail(false);
  scheduleMap();
}
function scheduleMap() { if (frame) return; frame = requestAnimationFrame(()=>{frame=null;renderMap();}); }
function renderMap() {
  $('#map-world').style.transform = `translate(${state.x}px,${state.y}px) scale(${state.zoom})`;
  $('#zoom-level').textContent = `${(state.zoom/state.fit).toFixed(1).replace('.0','')}×`;
  $('#zoom-in').disabled = state.zoom >= state.fit*8-.001;
  $('#zoom-out').disabled = state.zoom <= state.fit*.85+.001;
  const sites = filteredSites();
  const radius = state.zoom >= state.fit*7.95 ? 0 : 42;
  const groups = [];
  sites.forEach(site=>{
    const p=pointOnScreen(site);
    if (p.x < -60 || p.x > viewport.clientWidth+60 || p.y < -70 || p.y > viewport.clientHeight+70) return;
    const group = site.id===state.selected ? null : groups.find(g=>!g.selected && Math.hypot(g.x-p.x,g.y-p.y)<radius);
    if (group) { group.sites.push(site); group.x=group.sites.reduce((v,s)=>v+pointOnScreen(s).x,0)/group.sites.length; group.y=group.sites.reduce((v,s)=>v+pointOnScreen(s).y,0)/group.sites.length; }
    else groups.push({sites:[site],x:p.x,y:p.y,selected:site.id===state.selected});
  });
  const active = document.activeElement?.dataset?.marker || document.activeElement?.dataset?.cluster;
  markerLayer.innerHTML = groups.map(group=>{
    if (group.sites.length>1) return `<button class="map-pin map-cluster" style="left:${group.x}px;top:${group.y}px" data-cluster="${group.sites.map(s=>s.id).join(',')}" aria-label="Zoom into ${group.sites.length} sites: ${escapeHTML(group.sites.map(s=>s.name).join(', '))}"><span class="pin-seal">${group.sites.length}<span class="cluster-petroglyph">✧</span></span>${state.labels?`<span class="pin-label">${group.sites.length} nearby sites</span>`:''}</button>`;
    const site=group.sites[0];
    return `<button class="map-pin ${state.selected===site.id?'selected':''}" style="left:${group.x}px;top:${group.y}px" data-marker="${escapeHTML(site.id)}" aria-label="Explore ${escapeHTML(site.name)}" ${state.selected===site.id?'aria-pressed="true"':''}><span class="pin-seal">${svg(siteIcon(site))}</span>${state.labels?`<span class="pin-label">${escapeHTML(site.name)}</span>`:''}</button>`;
  }).join('');
  if(active){ const target=$$('[data-marker],[data-cluster]',markerLayer).find(b=>b.dataset.marker===active||b.dataset.cluster===active); target?.focus({preventScroll:true}); }
  const ordered = [...sites].sort((a,b)=>a.lon-b.lon);
  $('#route-layer').innerHTML = state.route && ordered.length>1 ? `<polyline points="${ordered.map(s=>{const p=project(s);return `${p.x},${p.y}`;}).join(' ')}" fill="none" stroke="#9b7854" stroke-opacity=".72" stroke-width="${1.5/state.zoom}" stroke-dasharray="${5/state.zoom} ${5/state.zoom}"/>` : '';
  const km=state.zoom/state.fit>3?100:200;
  $('#scale-line').style.width = `${km/(48*74.5/1440)*state.zoom}px`;
  $('#scale-text').textContent = `≈ ${km} km`;
}
function resetView() {
  const width=viewport.clientWidth,height=viewport.clientHeight;
  state.fit=Math.min(width/1440,height/860)*.96;
  state.zoom=state.fit*(width<620?1.7:1);
  if(width<620){ const center=project({lon:69.5,lat:47}); state.x=width/2-center.x*state.zoom;state.y=height*.44-center.y*state.zoom; }
  else {state.x=(width-1440*state.zoom)/2;state.y=(height-860*state.zoom)/2;}
  scheduleMap();
}
function zoomAt(factor, x=viewport.clientWidth/2, y=viewport.clientHeight/2) {
  const next=Math.max(state.fit*.85,Math.min(state.fit*8,state.zoom*factor));
  state.x=x-(x-state.x)*next/state.zoom; state.y=y-(y-state.y)*next/state.zoom; state.zoom=next;
  scheduleMap();
}
function centerSite(site) {
  const p=project(site), narrow=viewport.clientWidth<620;
  state.zoom=Math.max(state.zoom,state.fit*2.25);
  const visibleWidth=narrow?viewport.clientWidth:viewport.clientWidth-Math.min(385,viewport.clientWidth*.43);
  state.x=visibleWidth*.52-p.x*state.zoom;
  state.y=viewport.clientHeight*(narrow?.38:.43)-p.y*state.zoom;
  scheduleMap();
}
function selectSite(id, center=true) {
  const site=state.sites.find(s=>s.id===id); if(!site) return;
  state.selected=id; state.detailTab='overview';
  if(!filteredSites().some(s=>s.id===id)){state.query='';state.region='all';state.motifs.clear();state.period='all';state.journal=false;syncFilterUI();}
  if(center) centerSite(site);
  $('#detail-panel').hidden=false;
  renderDetail(); renderList(); closeSidebar();
  const url = new URL(location.href); url.hash=`site=${encodeURIComponent(id)}`; history.replaceState(null,'',url);
}
function closeDetail(rerender=true) {
  state.selected=null; $('#detail-panel').hidden=true;
  if(location.hash.startsWith('#site=')) history.replaceState(null,'',location.pathname+location.search);
  if(rerender) renderList();
}
function toggleSave(id) {
  if(state.saved.has(id)) state.saved.delete(id); else state.saved.add(id);
  writeLocal(KEYS.saved,[...state.saved]); renderList(); if(state.selected) renderDetail();
  toast(state.saved.has(id)?'Place saved to your field journal.':'Place removed from your field journal.');
}
function renderDetail() {
  const site=state.sites.find(s=>s.id===state.selected); if(!site) return;
  const isTanbaly=site.id==='tanbaly';
  const image=isTanbaly?'assets/photos/tanbaly-main.webp':site.imageUrl;
  const photoCredit=isTanbaly?'Stomac · CC BY-SA 3.0':site.imageCredit;
  const imageSafe=typeof image==='string' && /^assets\/[a-zA-Z0-9_./-]+$/.test(image);
  const title=site.localName || (isTanbaly?'Таңбалы · also known as Tamgaly':'Petroglyph landscape');
  const content=state.detailTab==='overview' ? `<p class="detail-description">${escapeHTML(site.description)}</p><h3>TRACES OF THE PAST</h3><ul class="fact-list">${site.facts.map(f=>`<li>${escapeHTML(f)}</li>`).join('')}</ul><p class="research-notice">${site.sample!==false?'Sample research. Review the linked evidence and add your team’s own analysis.':'Team research. Check sources and attribution before presenting.'}</p>` : state.detailTab==='evidence' ? `<h3>WHAT SUPPORTS THIS?</h3><p class="detail-description">${escapeHTML(site.evidence)}</p><h3>WHY IT MATTERS TODAY</h3><p class="detail-description">${escapeHTML(site.significance)}</p><div class="detail-sources">${site.sources.map(s=>`<a href="${escapeHTML(safeURL(s.url))}" target="_blank" rel="noopener noreferrer">${svg('book')}<span>${escapeHTML(s.title)}</span></a>`).join('')}</div><p class="tiny-copy">${escapeHTML(site.coordinateNote || 'Representative site location; not a surveyed individual panel.')}</p><p class="tiny-copy">${escapeHTML(site.status || 'Research collection')}${site.status==='UNESCO Tentative List'?' — a national proposal for possible future nomination, not an inscribed World Heritage property.':''}</p>` : `<label class="notes-label" for="site-notes">Your observations & speaking prompts</label><textarea class="notes-area" id="site-notes" placeholder="What can you observe? What needs a source? What will you ask your group?">${escapeHTML(state.notes[site.id] || '')}</textarea><button class="primary-button" id="save-notes">Save my notes</button><p class="tiny-copy">Notes stay in this browser. Include them in your collection export to share with the group.</p>`;
  $('#detail-panel').innerHTML=`<div class="detail-head">${imageSafe?`<img class="detail-photo" src="${escapeHTML(image)}" alt="Rock art at ${escapeHTML(site.name)}"><span class="detail-photo-credit">${escapeHTML(photoCredit || '')}</span>`:`<div class="detail-art">${svg(siteIcon(site))}<small>Motif illustration · not an artefact record</small></div>`}<button class="detail-close" id="detail-close" aria-label="Close site details">${svg('close')}</button></div><div class="detail-body"><div class="detail-kicker"><span class="eyebrow">${isTanbaly?'UNESCO WORLD HERITAGE':'ROCK ART LANDSCAPE'}</span><span class="detail-status">${site.sample!==false?'SAMPLE':'TEAM RESEARCH'}</span></div><h2>${escapeHTML(site.name)}</h2><div class="local-name">${escapeHTML(title)}</div><div class="detail-meta">${svg('pin')}<span>${escapeHTML(site.region)}</span></div><div class="detail-badges"><span>${escapeHTML(site.periodLabel)}</span><span>${site.lat.toFixed(2)}° N · ${site.lon.toFixed(2)}° E</span></div><div class="detail-tabs" role="tablist" aria-label="Site information"><button role="tab" data-tab="overview" aria-selected="${state.detailTab==='overview'}">Overview</button><button role="tab" data-tab="evidence" aria-selected="${state.detailTab==='evidence'}">Evidence & sources</button><button role="tab" data-tab="notes" aria-selected="${state.detailTab==='notes'}">My notes</button></div><div class="detail-content" role="tabpanel">${content}</div></div><div class="detail-footer"><button class="primary-button" data-save="${escapeHTML(site.id)}" aria-pressed="${state.saved.has(site.id)}">${svg(state.saved.has(site.id)?'check':'save')}${state.saved.has(site.id)?'Saved to journal':'Save this place'}</button><button class="secondary-button" data-edit="${escapeHTML(site.id)}">${svg('edit')}Edit research</button></div>`;
}
function syncFilterUI() {
  $('#site-search').value=state.query; $('#region-filter').value=state.region;
  $$('[data-motif]').forEach(b=>b.setAttribute('aria-pressed',state.motifs.has(b.dataset.motif)));
  $$('[data-period]').forEach(b=>{b.classList.toggle('active',b.dataset.period===state.period);b.setAttribute('aria-pressed',b.dataset.period===state.period);});
}
function resetFilters(leaveJournal=false) {
  state.query='';state.region='all';state.motifs.clear();state.period='all';if(!leaveJournal) state.journal=false;
  syncFilterUI();renderList();
}
function closeSidebar(){ $('#sidebar').classList.remove('open');$('#sidebar-scrim').hidden=true; }
function showDialog(content,wide=false) { $('#dialog-content').innerHTML=content; $('#content-dialog').style.maxWidth=wide?'960px':'820px'; if(!$('#content-dialog').open) $('#content-dialog').showModal();$('#dialog-close').focus(); }
const ornament = `<div class="ornament-divider" aria-hidden="true">${svg('pattern')}</div>`;
const sourceLink=(title,url)=>`<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(title)}</a>`;
function showBoard() {
  showDialog(`<div class="dialog-content-pad"><div class="eyebrow">SEMINAR 1 · PART 2 · TASK 1</div><h2 class="dialog-title">From a mark to a meaning.</h2><p class="dialog-subtitle">A working research board for your group. Explore the evidence, discuss the interpretation, then replace the sample material with your own research.</p>${ornament}<div class="board-definition">${svg('sun')}<div><span class="word-root">Petroglyph · a mark in stone</span><p>An image made by pecking, carving, or engraving a rock surface.</p><p style="font-size:11px;margin-top:8px">${sourceLink('Definition reference · US National Park Service','https://www.nps.gov/petr/learn/historyculture/what.htm')}</p></div></div><h3 class="dialog-section-title">Four starting points for discussion</h3><div class="board-grid"><article class="board-fact"><h3>A long visual record</h3><p>Tanbaly’s carvings span the later second millennium BCE to the early 20th century.</p>${sourceLink('Evidence · UNESCO Tanbaly','https://whc.unesco.org/en/list/1145')}</article><article class="board-fact"><h3>More than individual images</h3><p>Rock art, settlements, and burial grounds together provide an archaeological context.</p>${sourceLink('Evidence · UNESCO Tanbaly','https://whc.unesco.org/en/list/1145')}</article><article class="board-fact"><h3>A landscape of images</h3><p>About 5,000 carvings are recorded at Tanbaly. Their subjects include people and animals.</p>${sourceLink('Evidence · UNESCO Tanbaly','https://whc.unesco.org/en/list/1145')}</article><article class="board-fact"><h3>Heritage in the present</h3><p>Tanbaly joined the UNESCO World Heritage List in 2004, linking study with conservation.</p>${sourceLink('Evidence · UNESCO Tanbaly','https://whc.unesco.org/en/list/1145')}</article></div><div class="board-note"><strong>Observation and interpretation are different.</strong> A visible figure is evidence; an explanation of what it meant needs a supported argument. This atlas’s modern Kazakh ornament is a design choice, not a claim that every ancient carving was made by ethnic Kazakhs.</div><div class="board-two-col"><section><h3 class="dialog-section-title">Relevance to Kazakhstan</h3><p>Use one site to discuss how archaeological heritage is studied, protected, and represented today. What evidence supports your interpretation? Whose perspectives should be included?</p><p class="tiny-copy">These are discussion prompts. Your group supplies the final argument.</p></section><section><h3 class="dialog-section-title">Build your group’s poster</h3><ol class="board-steps"><li>Agree on a clear term definition.</li><li>Select 3–4 facts and cite the evidence.</li><li>Use a map, artefact, or diagram.</li><li>Explain contemporary relevance.</li><li>Give every member a contribution.</li></ol></section></div><div class="team-guidance"><strong>Presentation practice:</strong> prepare for two minutes in English per person, without reading. Begin with the required course readings, evaluate outside sources, and declare how AI helped. This is sample research and a technical prototype, not your final submitted poster.</div><div class="board-actions"><button class="primary-button" id="start-presentation">${svg('full')}Start presentation mode</button><button class="secondary-button" id="print-board">Print working board</button><button class="secondary-button" id="board-workspace">Add team research</button></div><p class="tiny-copy">AI disclosure: ChatGPT assisted with the interactive atlas, visual styling, and sourced sample summaries. The group must review and replace the sample content and supply its own analysis. Seminar 2’s Kül Tegin task is a separate assignment.</p></div>`,true);
}
function showSources() {
  const unique=new Map();state.sites.forEach(s=>s.sources.forEach(r=>unique.set(r.url,r.title)));
  showDialog(`<div class="dialog-content-pad"><div class="eyebrow">THE RECORD BEHIND THE MAP</div><h2 class="dialog-title">Sources & acknowledgements.</h2><p class="dialog-subtitle">A source-linked prototype for Seminar 1. Every location card has its own evidence tab. Approximate markers identify archaeological landscapes, not individual panels.</p><section class="source-group"><h3>Research & site records</h3><ul>${[...unique.entries()].map(([u,t])=>`<li>${sourceLink(t,u)}</li>`).join('')}</ul><p>Tentative-list descriptions are submissions by Kazakhstan. A place on that list is not yet an inscribed World Heritage property. Counts and date ranges reflect the cited records and can differ between surveys.</p></section><section class="source-group"><h3>The two references</h3><p>${sourceLink('HoYoLAB interactive map','https://act.hoyolab.com/ys/app/interactive-map/index.html?lang=en-us')} inspired the exploration pattern: a map, filters, markers, and place details. ${sourceLink('Petroglyphs of Central Asia','https://petroglyphs.vercel.app/en')} supplied the example topic and catalogue references.</p><p>The visual identity, ornaments, and map interface are original work inspired by Kazakh decorative traditions. Marker drawings are interface symbols, not tracings of documented rock art.</p></section><section class="source-group"><h3>Cartography</h3><p>Geographic outline, lakes, and rivers: ${sourceLink('Natural Earth','https://www.naturalearthdata.com/about/terms-of-use/')} (public domain). Modern borders provide geographic context. Mountain symbols and surface coloring are decorative, not measured relief. Lake outlines are reference data, not live observations. The distance scale is approximate at 48° N.</p></section><section class="source-group"><h3>Photographs</h3>${credits.photos.map(p=>`<div class="source-photo"><img src="${escapeHTML(p.file)}" alt="${escapeHTML(p.caption)}"><p><strong>${escapeHTML(p.caption)}</strong><br>${escapeHTML(p.author)} · ${sourceLink(p.license,p.licenseUrl)}<br>${sourceLink('Original photograph',p.sourceUrl)} · ${escapeHTML(p.changes)}</p></div>`).join('')}<p>All displayed photographs carry the author and a linked Creative Commons licence above. The other place cards use clearly labelled, original motif illustrations. Those illustrations are not artefact records.</p></section><section class="source-group"><h3>Typography & preparation</h3><p>Manrope and Cormorant Garamond are bundled under the SIL Open Font License. ${sourceLink('Manrope font source','https://github.com/google/fonts/tree/main/ofl/manrope')} · ${sourceLink('Cormorant Garamond font source','https://github.com/google/fonts/tree/main/ofl/cormorantgaramond')}.</p><p>ChatGPT assisted with coding, cartography styling, and initial sample summaries. Your team is responsible for checking evidence, supplying final interpretations, and declaring AI assistance under the course rules. Sample collection prepared December 2026.</p></section></div>`);
}
function showHelp() {
  showDialog(`<div class="dialog-content-pad"><div class="eyebrow">A FIELD GUIDE TO THE ATLAS</div><h2 class="dialog-title">Take the long way around.</h2><p class="dialog-subtitle">There is no set route. Start with a place, a motif, or a question.</p><div class="guide-grid"><section><h3>Explore</h3><p>Drag the map to move. Scroll or pinch to zoom. Select a numbered cluster to separate nearby sites, or choose a name from the explorer.</p></section><section><h3>Find a story</h3><p>Search names and descriptions, choose a region, and combine a period with motif filters. Multiple motifs show sites with <em>any</em> selected motif.</p></section><section><h3>Keep a journal</h3><p>Save places with the bookmark button. Add speaking prompts under My notes. Saves, notes, and research edits stay in this browser.</p></section><section><h3>Use the keyboard</h3><p><kbd>/</kbd> opens search. When the map is focused, use <kbd>+</kbd> or <kbd>−</kbd> to zoom, arrow keys to move, and <kbd>0</kbd> to reset. <kbd>Esc</kbd> closes a panel.</p></section></div><div class="board-note"><strong>A study map.</strong> Markers are representative coordinates. Lines drawn with “Connect visible sites” are a study aid, not ancient travel routes. For an actual visit, consult the site’s official visitor information.</div><div class="board-actions"><button class="primary-button" id="help-close">Start exploring</button><button class="secondary-button" id="help-sources">View sources</button></div></div>`);
}
function showPeriods() {
  showDialog(`<div class="dialog-content-pad"><div class="eyebrow">READING THE TIME FILTER</div><h2 class="dialog-title">Many periods. One landscape.</h2><p class="dialog-subtitle">The filters identify periods represented somewhere in a site’s recorded ensemble. They do not date every carving.</p><p class="dialog-copy">Bronze Age, Iron Age, and Medieval are broad study categories. Boundaries differ by region and scholarship, so each place card keeps the date range used by its source instead of forcing every site onto one precise timeline. “All periods” also includes the later imagery mentioned in several records.</p><p class="dialog-copy">A site can therefore appear in several filters. Compare the detailed evidence before attributing an individual motif to a period or population.</p><div class="board-actions"><button class="primary-button" id="help-close">Back to the map</button></div></div>`);
}
function showWorkspace() {
  showDialog(`<div class="dialog-content-pad"><div class="eyebrow">YOUR GROUP’S WORKING COLLECTION</div><h2 class="dialog-title">Make room for your research.</h2><p class="dialog-subtitle">Replace the examples as your group’s material comes together. Your edits stay in this browser; export a collection to keep a backup or send it to a teammate.</p><div class="workspace-actions"><button id="add-site">${svg('pin')}Add a place<small>Build a sourced site card</small></button><button id="export-collection">${svg('book')}Export collection<small>Sites, personal notes & saved places</small></button><button id="import-collection">${svg('layers')}Import collection<small>Review and merge a JSON collection</small></button></div><input type="file" id="import-file" accept="application/json,.json" hidden><div class="team-guidance"><strong>How to collaborate:</strong> one person can combine the group’s material here and export it. Imports merge sites by their ID; incoming records with the same ID replace your local version after review. This prototype does not synchronize changes between browsers.</div><h3 class="dialog-section-title">${state.sites.length} places in your collection</h3><div class="workspace-site-list">${state.sites.map(s=>`<div class="workspace-site"><div><strong>${escapeHTML(s.name)}</strong><span>${s.sample!==false?'Sample entry':'Team research'} · ${escapeHTML(s.region)}</span></div><button data-edit="${escapeHTML(s.id)}">Edit record</button></div>`).join('')}</div><p class="tiny-copy">Each record supports a definition-related description, key facts, evidence, relevance, period and motif filters, and source links. Exported files use the open TAMĞA collection format.</p></div>`);
}
function showEditor(id) {
  const site=state.sites.find(s=>s.id===id) || {id:'',name:'',region:'',lat:43.8,lon:75.5,periodLabel:'',periods:['bronze'],motifs:['animals'],description:'',facts:['','',''],evidence:'',significance:'',sources:[{title:'',url:''}],sample:false};
  const field=(name,label,value,extra='')=>`<label class="form-field ${extra.includes('full')?'full':''}">${label}<input name="${name}" value="${escapeHTML(value)}" ${extra.replace('full','')}></label>`;
  const textarea=(name,label,value,help='')=>`<label class="form-field full">${label}<textarea name="${name}" required>${escapeHTML(value)}</textarea>${help?`<small>${help}</small>`:''}</label>`;
  showDialog(`<div class="dialog-content-pad"><div class="eyebrow">${site.id?'EDIT A SITE RECORD':'ADD A SITE RECORD'}</div><h2 class="dialog-title">${site.id?escapeHTML(site.name):'A new place in the story.'}</h2><p class="dialog-subtitle">Use your team’s researched material and include a source. You can keep a record marked as sample until it is ready.</p><form id="site-form" data-editing="${escapeHTML(site.id)}"><div class="field-grid">${field('name','Place name',site.name,'required maxlength="100"')}${field('region','Region / landscape',site.region,'required maxlength="120"')}${field('lat','Latitude (north)',site.lat,'required type="number" min="38" max="57" step="any"')}${field('lon','Longitude (east)',site.lon,'required type="number" min="43" max="91" step="any"')}${field('periodLabel','Source’s date range',site.periodLabel,'full required maxlength="150"')}<div class="form-field full">Period filters<div class="form-checks">${Object.entries(periodNames).map(([v,t])=>`<label><input type="checkbox" name="periods" value="${v}" ${site.periods.includes(v)?'checked':''}>${t}</label>`).join('')}</div></div><div class="form-field full">Motif filters<div class="form-checks">${Object.entries(motifNames).map(([v,t])=>`<label><input type="checkbox" name="motifs" value="${v}" ${site.motifs.includes(v)?'checked':''}>${t}</label>`).join('')}</div></div>${textarea('description','Short description',site.description)}${textarea('facts','Key facts — one per line',site.facts.join('\n'),'Use 3–4 short, factual statements. Verify them against the source.')}${textarea('evidence','What is the evidence?',site.evidence)}${textarea('significance','Relevance to modern Kazakhstan',site.significance,'Your group’s interpretation should be distinguished from directly observed evidence.')}${textarea('sources','Sources — one “title | URL” per line',site.sources.map(s=>`${s.title} | ${s.url}`).join('\n'),'Example: UNESCO · Tanbaly | https://whc.unesco.org/en/list/1145')}${field('contributor','Contributor / team (optional)',site.contributor || '','full maxlength="120"')}<div class="form-checks"><label><input type="checkbox" name="sample" ${site.sample!==false?'checked':''}>Keep marked as sample research</label></div></div><div class="form-errors" id="form-errors" hidden role="alert"></div><div class="board-actions"><button type="submit" class="primary-button">${svg('check')}Save research</button><button type="button" class="secondary-button" id="editor-cancel">Cancel</button></div><p class="tiny-copy">Saved only in this browser. Export the collection for a durable copy and to share it with your team.</p></form></div>`);
}
function validateSite(raw,index) {
  if(!raw || typeof raw!=='object') throw new Error(`Record ${index+1} is not an object.`);
  const string=(value,key,max=3000)=>{ if(typeof value!=='string'||!value.trim()||value.length>max) throw new Error(`Record ${index+1}: ${key} is missing or too long.`); return value.trim(); };
  const site={...raw};
  if(raw.aliases != null && !Array.isArray(raw.aliases)) throw new Error(`Record ${index+1}: aliases must be a list of names.`);
  site.aliases = (raw.aliases || []).map(alias=>string(alias,'alias',120)).slice(0,20);
  site.id=string(raw.id,'ID',100);if(!/^[a-z0-9][a-z0-9_-]*$/.test(site.id)) throw new Error(`Record ${index+1}: ID must contain lowercase letters, numbers, hyphens, or underscores.`);
  site.name=string(raw.name,'name',100);site.region=string(raw.region,'region',120);site.periodLabel=string(raw.periodLabel,'date range',150);
  site.lat=Number(raw.lat);site.lon=Number(raw.lon);if(!Number.isFinite(site.lat)||!Number.isFinite(site.lon)||site.lat<38||site.lat>57||site.lon<43||site.lon>91) throw new Error(`Record ${index+1}: coordinates must fall within this atlas (38–57° N, 43–91° E).`);
  site.description=string(raw.description,'description');site.evidence=string(raw.evidence,'evidence');site.significance=string(raw.significance,'relevance');
  if(!Array.isArray(raw.facts)||!raw.facts.length||raw.facts.length>12) throw new Error(`Record ${index+1}: include 1–12 facts.`);
  site.facts=raw.facts.map(f=>string(f,'fact',800));
  if(!Array.isArray(raw.sources)||!raw.sources.length||raw.sources.length>12) throw new Error(`Record ${index+1}: include at least one source.`);
  site.sources=raw.sources.map(s=>{const url=safeURL(s.url);if(!url) throw new Error(`Record ${index+1}: use an https:// or http:// source URL.`);return {title:string(s.title,'source title',200),url};});
  site.periods=Array.isArray(raw.periods)?[...new Set(raw.periods.filter(p=>p in periodNames))]:[];site.motifs=Array.isArray(raw.motifs)?[...new Set(raw.motifs.filter(p=>p in motifNames))]:[];
  if(!site.periods.length||!site.motifs.length) throw new Error(`Record ${index+1}: choose at least one period and motif.`);
  site.sample=raw.sample!==false;
  return site;
}
function saveEditor(form) {
  const data=new FormData(form), old=state.sites.find(s=>s.id===form.dataset.editing);
  let id=old?.id || normalize(data.get('name')).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,70) || `place-${Date.now()}`;
  if(!old && state.sites.some(s=>s.id===id)) id+=`-${Date.now().toString(36)}`;
  try {
    const raw={...old,id,name:data.get('name'),region:data.get('region'),lat:data.get('lat'),lon:data.get('lon'),periodLabel:data.get('periodLabel'),periods:data.getAll('periods'),motifs:data.getAll('motifs'),description:data.get('description'),facts:String(data.get('facts')).split('\n').map(s=>s.trim()).filter(Boolean),evidence:data.get('evidence'),significance:data.get('significance'),sources:String(data.get('sources')).split('\n').filter(s=>s.trim()).map(line=>{const split=line.indexOf('|');return {title:line.slice(0,split).trim(),url:line.slice(split+1).trim()};}),sample:data.has('sample'),contributor:String(data.get('contributor')||'').trim(),coordinateNote:old?.coordinateNote || 'Representative coordinate supplied by the research contributor.'};
    const site=validateSite(raw,0);
    const i=state.sites.findIndex(s=>s.id===id); if(i<0)state.sites.push(site);else state.sites[i]=site;
    const persisted=writeLocal(KEYS.collection,state.sites);updateRegions();$('#content-dialog').close();resetFilters();selectSite(id);toast(persisted?'Research saved in this browser. Export a copy when ready.':'Research updated for this session. Export it before leaving.');
  } catch(error){$('#form-errors').textContent=error.message;$('#form-errors').hidden=false;}
}
function exportCollection() {
  const data={format:'tamga-collection',version:1,title:'TAMĞA — Kazakhstan petroglyph collection',exportedAt:new Date().toISOString(),sites:state.sites,notes:state.notes,saved:[...state.saved],notice:'Sample research must be reviewed. Representative site coordinates are not surveyed panels. Notes and edits are browser-local until shared by export.'};
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='tamga-research-collection.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Collection exported, including notes and saved places.');
}
async function reviewImport(file) {
  if(!file)return;
  try{
    if(file.size>5*1024*1024)throw new Error('Use a JSON collection smaller than 5 MB.');
    const parsed=JSON.parse(await file.text());const rows=Array.isArray(parsed)?parsed:parsed.sites;
    if(!Array.isArray(rows)||!rows.length||rows.length>200) throw new Error('The file must contain 1–200 site records.');
    const sites=rows.map(validateSite);if(new Set(sites.map(s=>s.id)).size!==sites.length)throw new Error('The collection contains duplicate site IDs.');
    const replaced=sites.filter(s=>state.sites.some(x=>x.id===s.id));
    showDialog(`<div class="dialog-content-pad"><div class="eyebrow">REVIEW IMPORT</div><h2 class="dialog-title">Bring the research together.</h2><p class="dialog-subtitle">${sites.length} valid ${sites.length===1?'record':'records'} found in ${escapeHTML(file.name)}. ${sites.length-replaced.length} will be added; ${replaced.length} will replace local records with matching IDs.</p><div class="team-guidance">Export your current collection first if you need a copy of the versions that will be replaced. Personal notes in the import replace notes only for matching site IDs.</div><div class="workspace-site-list">${sites.map(s=>`<div class="workspace-site"><div><strong>${escapeHTML(s.name)}</strong><span>${state.sites.some(x=>x.id===s.id)?'Replace existing record':'Add new record'} · ${escapeHTML(s.region)}</span></div></div>`).join('')}</div><div class="board-actions"><button class="primary-button" id="confirm-import">Merge ${sites.length} records</button><button class="secondary-button" id="backup-before-import">Export current collection</button><button class="secondary-button" id="cancel-import">Cancel</button></div></div>`);
    $('#backup-before-import').onclick=exportCollection;$('#cancel-import').onclick=showWorkspace;
    $('#confirm-import').onclick=()=>{
      const merged=new Map(state.sites.map(s=>[s.id,s]));sites.forEach(s=>merged.set(s.id,s));state.sites=[...merged.values()];
      if(parsed.notes&&typeof parsed.notes==='object') sites.forEach(s=>{if(typeof parsed.notes[s.id]==='string')state.notes[s.id]=parsed.notes[s.id].slice(0,20000);});
      if(Array.isArray(parsed.saved))parsed.saved.filter(id=>merged.has(id)).forEach(id=>state.saved.add(id));
      const persisted=[writeLocal(KEYS.collection,state.sites),writeLocal(KEYS.notes,state.notes),writeLocal(KEYS.saved,[...state.saved])].every(Boolean);updateRegions();resetFilters();closeDetail();showWorkspace();toast(persisted?'Collection merged and saved in this browser.':'Collection merged for this session. Export it before leaving.');
    };
  }catch(error){toast(`Import could not be completed: ${error.message}`);}
}
function startPresentation() {
  $('#content-dialog').close();closeSidebar();state.presentation=true;document.body.classList.add('presentation-mode');state.discovery=false;
  const banner=document.createElement('div');banner.className='presentation-banner';banner.id='presentation-banner';banner.innerHTML=`<strong>Seminar mode</strong><span class="timer" id="presentation-timer">2:00</span><button id="toggle-timer">Start timer</button><button id="reset-timer">Reset</button><button id="exit-presentation">Exit</button>`;$('#map-main').append(banner);
  secondsLeft=120;timerRunning=false;renderList();requestAnimationFrame(()=>{resetView();if(state.selected)centerSite(state.sites.find(s=>s.id===state.selected));});
}
function exitPresentation(){state.presentation=false;document.body.classList.remove('presentation-mode');$('#presentation-banner')?.remove();clearInterval(presentationInterval);timerRunning=false;resetView();}
function updateTimer(){const el=$('#presentation-timer');if(el)el.textContent=`${Math.floor(secondsLeft/60)}:${String(secondsLeft%60).padStart(2,'0')}`;}
function toggleTimer(){timerRunning=!timerRunning;$('#toggle-timer').textContent=timerRunning?'Pause':'Resume';clearInterval(presentationInterval);if(timerRunning){if(secondsLeft===0)secondsLeft=120;presentationInterval=setInterval(()=>{secondsLeft--;updateTimer();if(secondsLeft<=0){clearInterval(presentationInterval);timerRunning=false;$('#toggle-timer').textContent='Restart';toast('Two minutes complete. Switch to the next speaker.');}},1000);}}

// All interactions are local. External links only open their cited source pages.
document.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button)return;
  if(button.dataset.open){selectSite(button.dataset.open);return;}
  if(button.dataset.marker){selectSite(button.dataset.marker);return;}
  if(button.dataset.save){toggleSave(button.dataset.save);return;}
  if(button.dataset.edit){showEditor(button.dataset.edit);return;}
  if(button.dataset.tab){state.detailTab=button.dataset.tab;renderDetail();return;}
  if(button.dataset.cluster){const sites=button.dataset.cluster.split(',').map(id=>state.sites.find(s=>s.id===id));const p=sites.reduce((v,s)=>{const q=pointOnScreen(s);return {x:v.x+q.x/sites.length,y:v.y+q.y/sites.length};},{x:0,y:0});zoomAt(1.9,p.x,p.y);return;}
  if(button.dataset.motif){const m=button.dataset.motif;state.motifs.has(m)?state.motifs.delete(m):state.motifs.add(m);syncFilterUI();renderList();return;}
  if(button.dataset.period){state.period=button.dataset.period;syncFilterUI();renderList();return;}
  const actions={
    'nav-map':()=>{state.journal=false;renderList();},
    'nav-saved':()=>{state.journal=true;state.query='';state.region='all';state.motifs.clear();state.period='all';syncFilterUI();renderList();if(innerWidth<=900){$('#sidebar').classList.add('open');$('#sidebar-scrim').hidden=false;}},
    'nav-seminar':showBoard,'sources-button':showSources,'workspace-button':showWorkspace,
    'reset-filters':()=>resetFilters(true),'map-clear-filters':()=>resetFilters(),'empty-reset':()=>resetFilters(),
    'zoom-in':()=>zoomAt(1.35),'zoom-out':()=>zoomAt(1/1.35),'reset-view':()=>{closeDetail();resetView();},
    'dismiss-discovery':()=>{state.discovery=false;$('#discovery-card').hidden=true;},
    'discover-tanbaly':()=>selectSite('tanbaly'),
    'layers-button':()=>{const p=$('#layers-popover');p.hidden=!p.hidden;button.setAttribute('aria-expanded',!p.hidden);},
    'fullscreen-button':async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{toast('Full screen is unavailable here. Try Seminar board → Presentation mode.');}},
    'open-sidebar':()=>{$('#sidebar').classList.add('open');$('#sidebar-scrim').hidden=false;},'close-sidebar':closeSidebar,
    'detail-close':()=>closeDetail(),'dialog-close':()=>$('#content-dialog').close(),
    'save-notes':()=>{state.notes[state.selected]=$('#site-notes').value;const saved=writeLocal(KEYS.notes,state.notes);toast(saved?'Notes saved in this browser.':'Notes kept for this session. Export them before leaving.');},
    'map-help':showHelp,'period-info':showPeriods,'help-close':()=>$('#content-dialog').close(),'help-sources':showSources,
    'start-presentation':startPresentation,'print-board':()=>window.print(),'board-workspace':showWorkspace,
    'add-site':()=>showEditor(''),'export-collection':exportCollection,'import-collection':()=>$('#import-file').click(),
    'editor-cancel':showWorkspace,'exit-presentation':exitPresentation,'toggle-timer':toggleTimer,
    'reset-timer':()=>{clearInterval(presentationInterval);secondsLeft=120;timerRunning=false;$('#toggle-timer').textContent='Start timer';updateTimer();}
  };
  actions[button.id]?.();
});
$('.brand').addEventListener('click',event=>{event.preventDefault();resetFilters();closeDetail();resetView();});
$('#site-search').addEventListener('input',event=>{state.query=event.target.value;renderList();});
$('#region-filter').addEventListener('change',event=>{state.region=event.target.value;renderList();});
$('#show-labels').addEventListener('change',event=>{state.labels=event.target.checked;scheduleMap();});
$('#show-route').addEventListener('change',event=>{state.route=event.target.checked;scheduleMap();});
$('#sidebar-scrim').addEventListener('click',closeSidebar);
document.addEventListener('submit',event=>{if(event.target.id==='site-form'){event.preventDefault();saveEditor(event.target);}});
document.addEventListener('change',event=>{if(event.target.id==='import-file')reviewImport(event.target.files[0]);});
$('#content-dialog').addEventListener('click',event=>{if(event.target===event.currentTarget){const r=event.currentTarget.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)event.currentTarget.close();}});
document.addEventListener('click',event=>{if(!event.target.closest('#layers-popover')&&!event.target.closest('#layers-button')){$('#layers-popover').hidden=true;$('#layers-button').setAttribute('aria-expanded','false');}});
document.addEventListener('keydown',event=>{
  const editing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
  if(event.key==='Escape'&&!$('#content-dialog').open){if(state.presentation)exitPresentation();else if(state.selected)closeDetail();else closeSidebar();}
  if(event.key==='/'&&!editing&&!$('#content-dialog').open){event.preventDefault();if(innerWidth<=900){$('#sidebar').classList.add('open');$('#sidebar-scrim').hidden=false;}$('#site-search').focus();}
});
viewport.addEventListener('keydown',event=>{if(event.target!==viewport)return;const shifts={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]};if(shifts[event.key]){event.preventDefault();state.x+=shifts[event.key][0];state.y+=shifts[event.key][1];scheduleMap();}else if(['+','=','-','0'].includes(event.key)){event.preventDefault();if(event.key==='0')resetView();else zoomAt(event.key==='-'?1/1.2:1.2);}});
viewport.addEventListener('wheel',event=>{event.preventDefault();const box=viewport.getBoundingClientRect();zoomAt(Math.exp(-Math.max(-160,Math.min(160,event.deltaY))*.0023),event.clientX-box.left,event.clientY-box.top);},{passive:false});
const pointers=new Map();let lastPinch=0;
viewport.addEventListener('pointerdown',event=>{if(event.target.closest('button'))return;pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});viewport.setPointerCapture(event.pointerId);viewport.classList.add('dragging');if(pointers.size===2){const p=[...pointers.values()];lastPinch=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);}});
viewport.addEventListener('pointermove',event=>{if(!pointers.has(event.pointerId))return;const last=pointers.get(event.pointerId);pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});if(pointers.size===1){state.x+=event.clientX-last.x;state.y+=event.clientY-last.y;scheduleMap();}else if(pointers.size===2){const p=[...pointers.values()],distance=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),box=viewport.getBoundingClientRect();if(lastPinch>0)zoomAt(distance/lastPinch,(p[0].x+p[1].x)/2-box.left,(p[0].y+p[1].y)/2-box.top);lastPinch=distance;}});
['pointerup','pointercancel','lostpointercapture'].forEach(type=>viewport.addEventListener(type,event=>{pointers.delete(event.pointerId);if(pointers.size<2)lastPinch=0;if(!pointers.size)viewport.classList.remove('dragging');}));
viewport.addEventListener('dblclick',event=>{if(event.target.closest('button'))return;const box=viewport.getBoundingClientRect();zoomAt(1.65,event.clientX-box.left,event.clientY-box.top);});
let previousWidth=0,previousHeight=0;
new ResizeObserver(()=>{const width=viewport.clientWidth,height=viewport.clientHeight;if(width===previousWidth&&height===previousHeight)return;previousWidth=width;previousHeight=height;resetView();if(state.selected){const s=state.sites.find(s=>s.id===state.selected);if(s)centerSite(s);}}).observe(viewport);
async function init(){
  try{
    const response=await fetch('assets/sites.json');if(!response.ok)throw new Error('The collection could not be loaded.');
    const data=await response.json();state.defaultSites=data.map(validateSite);
    const cached=readLocal(KEYS.collection,null);
    try{state.sites=Array.isArray(cached)&&cached.length?cached.map(validateSite):structuredClone(state.defaultSites);}catch{state.sites=structuredClone(state.defaultSites);toast('A saved collection could not be read. The original sample set is available.');}
    const creditResponse=await fetch('assets/visual-credits.json');if(creditResponse.ok)credits=await creditResponse.json();
    updateRegions();resetView();renderList();
    const hash=location.hash.match(/^#site=(.+)$/);if(hash){const id=decodeURIComponent(hash[1]);if(state.sites.some(s=>s.id===id))selectSite(id);}
  }catch(error){$('#site-list').innerHTML=`<div class="empty-list"><h3>The atlas could not load.</h3><p>${escapeHTML(error.message)}</p><button onclick="location.reload()">Reload the atlas</button></div>`;$('#result-count').textContent='Collection unavailable';$('#discovery-card').hidden=true;}
}
init();
