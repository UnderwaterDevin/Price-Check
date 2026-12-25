{
const $ = s => document.querySelector(s), cars = window.CARS, by = Object.fromEntries(cars.map(c => [c.id, c]));
const mem = { get(k, d) { try { return JSON.parse(localStorage.getItem('lcg-'+k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem('lcg-'+k, JSON.stringify(v)) } catch {} } };
const usd = n => n == null ? '–' : '$' + n.toLocaleString('en-US'), num = (n, u='') => n == null ? '–' : n.toLocaleString('en-US') + u;
const LAND = {US:'United States',JP:'Japan',DE:'Germany',IT:'Italy',GB:'Britain',FR:'France',CA:'Canada'};
const DRIVE = {RWD:'Rear-wheel drive',AWD:'All-wheel drive',FWD:'Front-wheel drive'};
cars.forEach(c => {
  c.full = c.mk + ' ' + c.n;
  c.tw = c.tq && c.lb ? Math.round(c.tq / c.lb * 1000) : null;      // lb-ft per 1,000 lb
  c.bang = c.reg ? Math.round(c.rs / c.reg * 10000) / 10 : null;     // street rating points per $1,000
  c.dec = c.y ? Math.floor(c.y/10)*10 + 's' : 'Year unknown';
});
const mids = cars.filter(c => ['Coupe','Sports','Muscle'].includes(c.c)).map(c => c.rs).sort((a,b) => a-b), mid = mids[mids.length>>1];
const tag = t => c => c.sc.includes(t);
const SCENES = [
  ['all','All cars','Every standard car and truck in the game, one-offs excluded.',()=>true],
  ['exotics','Exotics','Supercars and Italian showpieces. Low, loud and expensive to register.',tag('X')],
  ['sports','Sports cars','Built to be driven hard: rear-engined Pfisters, Coquettes and the Banshee.',tag('S')],
  ['jdm','JDM','Japanese metal, from the \'85 Futo to the Vectre. Coupes, sedans and the odd truck.',tag('J')],
  ['euro','Euro','German and British badges, plus the Italian and French cars that aren\'t full exotics.',tag('E')],
  ['muscle','Muscle and pony','American V8 attitude, old and new, including the muscle utes.',tag('M')],
  ['classics','Classics','Anything built before 1980.',c => c.y < 1980],
  ['eighties-nineties','\'80s and \'90s','Pop-up headlights, box flares and wedge noses: model years 1980 to 1999.',c => c.y >= 1980 && c.y < 2000],
  ['lowriders','Lowriders and customs','Cruisers, lead sleds, hot rods and custom trucks.',tag('L')],
  ['sleepers','Sleepers','Sedans, SUVs, trucks and vans with a higher street rating ('+mid+'+) than the typical coupe, sports or muscle car.',c => ['Sedan','SUV','Pickup','Van'].includes(c.c) && c.rs > mid],
  ['droptops','Droptops','Convertibles and roadsters for Ocean Beach.',c => /^(conv|roadster|p911c)/.test(c.b)],
  ['luxury','Luxury','Big money, soft seats: grand tourers, limousine-grade sedans and flagship SUVs.',tag('G')],
  ['trucks','Trucks','Pickups from antique half-tons to dually heavy-duties.',c => c.c === 'Pickup' || tag('T')(c)],
  ['off-road','Off-road','4x4s, buggies and side-by-sides made for the dirt.',tag('O')],
  ['vans-wagons','Vans and wagons','Panel vans, family haulers, motorhomes and long-roof wagons.',tag('W')],
  ['electric','Electric','Quiet, and quick off the line.',tag('V')],
  ['dailies','Dailies','Everyday sedans and family SUVs that blend into traffic.',tag('C')],
  ['cheap','Under $5k','Cheapest to make your own: $5,000 or less to register.',c => c.reg <= 5000],
];
const SORTS = [ // key, label, direction (1 = low first), unit on the card
  ['rs','Street rating',-1,v=>v],['v','Top speed',-1,v=>v+' / 10'],['a','Acceleration',-1,v=>v+' / 10'],['h','Road handling',-1,v=>v+' / 10'],
  ['ro','Off-road rating',-1,v=>v],['s','Strength',-1,v=>v+' / 10'],['tw','Torque to weight',-1,v=>v+' lb-ft per 1,000 lb'],['tq','Torque',-1,v=>v+' lb-ft'],['lb','Lightest',1,v=>num(v)+' lb'],
  ['reg','Cheapest to register',1,usd],['regd','Most expensive',-1,usd],['bang','Bang for the buck',-1,v=>v+' pts per $1k'],['y','Oldest',1,v=>v],['yd','Newest',-1,v=>v],['full','Name',1,()=>''],
];
const GROUPS = {'':'No groups',mk:'Make',c:'Class',dec:'Decade',dr:'Drivetrain',co:'Country'};
const FILTERS = [['mk','Make',c=>c.mk],['c','Class',c=>c.c],['dr','Drivetrain',c=>c.dr],['co','Country',c=>c.co],['dec','Decade',c=>c.dec]];
const name = (k, v) => k==='co' ? LAND[v] : k==='dr' ? DRIVE[v] || 'Drivetrain unknown' : v;
let S = Object.assign({scene:'all',q:'',sort:'rs',group:'',view:'grid',more:false,f:{},fav:false}, mem.get('state',{}));
if (!SCENES.some(s=>s[0]===S.scene)) S.scene='all';
let favs = new Set(mem.get('favs',[]).filter(i=>by[i])), pick = [], sprays = mem.get('paint',{}), shown = [], open = null;

const PAINT = [['Race red','#c8102e'],['Ocean teal','#12757f'],['Canary','#f2b705'],['Ivory','#f3efe6'],['Midnight','#27304f'],['Gunmetal','#6b6f78'],['Lime','#8fb339'],['Flamingo','#e85d8a'],['Black','#26232a']];
const paint = c => sprays[c.id] || PAINT[[...c.id].reduce((h,x)=>(h*31+x.charCodeAt(0))>>>0,7)%(c.y<1980?6:9)][1];
const draw = (c, l) => window.drawCar(c, paint(c), l);
const key = k => k==='regd' ? 'reg' : k==='yd' ? 'y' : k;
const star = '<svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.200 6.300L12 17l-5.600 3.200 1.200-6.300L3 9.600l6.300-.8z"/></svg>';
const like = c => c.rl ? (c.ru ? 'Possibly ' : 'Looks like ') + c.rl : 'No clear real-life match';

function compute() {
  const sc = SCENES.find(s => s[0]===S.scene), words = S.q.toLowerCase().split(/\s+/).filter(Boolean), so = SORTS.find(s=>s[0]===S.sort), k = key(S.sort);
  const hay = c => [c.full,c.rl,c.c,c.dr,c.y,LAND[c.co],c.d,...SCENES.filter(s=>s[0]!=='all'&&s[3](c)).map(s=>s[1])].join(' ').toLowerCase();
  shown = cars.filter(c => sc[3](c) && (!S.fav || favs.has(c.id)) && FILTERS.every(f => !S.f[f[0]] || f[2](c)===S.f[f[0]]) && words.every(w => hay(c).includes(w)));
  shown.sort((a,b) => a[k]==null ? (b[k]==null?0:1) : b[k]==null ? -1 : (k==='full' ? a.full.localeCompare(b.full) : (a[k]-b[k])*so[2]) || b.rs-a.rs);
  return [sc, so, k];
}
function render() {
  const [sc, so, k] = compute();
  mem.set('state', S);
  document.querySelectorAll('#tabs button').forEach(b => { const on = b.dataset.s===S.scene; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); });
  $('#say h2').textContent = (sc[0]==='all' ? '' : sc[1] + ', ') + shown.length + (shown.length===1?' car':' cars');
  $('#say p').textContent = sc[2];
  $('#view').textContent = S.view==='grid' ? 'Show as table' : 'Show as cards';
  const n = Object.values(S.f).filter(Boolean).length + (S.fav?1:0);
  $('#more').textContent = n ? 'Filters ('+n+')' : 'Filters'; $('#more').setAttribute('aria-expanded', S.more); $('#filters').hidden = !S.more;
  $('#sort').value = S.sort; $('#group').value = S.group;
  FILTERS.forEach(f => $('#f-'+f[0]).value = S.f[f[0]]||''); $('#fav').setAttribute('aria-pressed',S.fav); $('#fav').classList.toggle('on',S.fav);
  if (!shown.length) $('#list').innerHTML = '<div id="none"><p>'+(S.fav&&!favs.size?'You haven\'t saved any cars yet. Tap the star on a card to save one.':'No cars match. Loosen a filter or clear the search.')+'</p><p style="margin-top:12px"><button data-reset>Clear search and filters</button></p></div>';
  else {
    const g = new Map(); shown.forEach(c => { const v = S.group ? name(S.group, c[S.group]) : ''; g.has(v) || g.set(v,[]); g.get(v).push(c); });
    const gs = [...g]; if (S.group) gs.sort((a,b)=>a[0].localeCompare(b[0]));
    $('#list').innerHTML = gs.map(([t,cs]) => (S.group?`<h3>${t} <small>${cs.length}</small></h3>`:'') + (S.view==='grid' ? `<div class="grid">${cs.map(c=>card(c,so,k)).join('')}</div>` : table(cs))).join('');
  }
  lead(so, k, sc);
}
const card = (c, so, k) => `<article class="card"><button data-car="${c.id}"><b>${c.n}</b><span>${c.mk}${c.y?' · '+c.y:''}${c.dr?' · '+c.dr:''}</span>${draw(c)}<span class="row">${k==='full'?c.c:so[1]}<strong>${c[k]==null?'Unknown':k==='full'?c.rs:so[3](c[k])}</strong></span><span>${like(c)}</span></button><button class="star" data-fav="${c.id}" aria-pressed="${favs.has(c.id)}" aria-label="Save ${c.full}">${star}</button></article>`;
const COLS = [['full','Car'],['y','Year'],['dr','Drive'],['v','Speed'],['a','Accel'],['h','Road'],['o','Dirt'],['rs','Street rating'],['ro','Off-road rating'],['lb','Weight, lb'],['tq','Torque, lb-ft'],['reg','Register']];
const table = cs => `<div class="scroll"><table><thead><tr>${COLS.map(([k,l]) => { const s = SORTS.find(x=>key(x[0])===k); return `<th ${s&&key(S.sort)===k?`aria-sort="${SORTS.find(x=>x[0]===S.sort)[2]>0?'ascending':'descending'}"`:''}>${s?`<button data-sort="${k}">${l}</button>`:l}</th>`; }).join('')}</tr></thead><tbody>${cs.map(c=>`<tr>${COLS.map(([k])=>`<td>${k==='full'?`<button data-car="${c.id}">${c.full}</button>`:k==='reg'?usd(c.reg):k==='y'||k==='dr'?c[k]||'–':num(c[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function lead(so, k, sc) {
  const c = shown[0] || cars.find(c=>c.id==='truffade-thrax');
  $('#lead').innerHTML = `<p>${shown.length ? (sc[0]==='all'?'Top of the list':'Top of '+sc[1])+(k==='full'?'':', sorted by '+so[1].toLowerCase()) : 'Nothing matches, so here\'s the fastest car'}</p><h2>${c.full}</h2><p>${like(c)}</p><dl>${[['Speed',c.v],['Acceleration',c.a],['Handling',c.h],['Register',usd(c.reg)]].map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl><button data-car="${c.id}">See full specs</button>`;
  $('#hero').innerHTML = draw(c, c.full+', side profile drawing'); $('#hero').dataset.car = c.id;
}
const rank = (c, k) => { const r = 1 + cars.filter(x => x[k] > c[k]).length, t = r%100>10&&r%100<14 ? 'th' : ['th','st','nd','rd'][r%10]||'th'; return r+t; };
const TR = {none:'None',standard:'Standard',advanced:'Advanced',military:'Military'};
const tracker = c => { if (!c.tr) return '–'; const [t] = c.tr.split('-'); return TR[t] + (/some/.test(c.tr)?' on some':''); };
function show(id) {
  const c = by[id]; if (!c) return; open = id;
  const i = shown.indexOf(c), pn = i<0 ? [] : [shown[i-1], shown[i+1]];
  const rivals = cars.filter(x=>x!==c&&x.c===c.c).sort((a,b)=>Math.abs(a.rs-c.rs)-Math.abs(b.rs-c.rs)).slice(0,3);
  const spec = [['Year',c.y||'–'],['Class',c.c],['Drivetrain',DRIVE[c.dr]||'–'],['Gears',c.g||'–'],['Weight',num(c.lb,' lb')],['Torque',num(c.tq,' lb-ft')],['Shift time',c.sh?c.sh+' s':'–'],['Torque to weight',c.tw?c.tw+' lb-ft per 1,000 lb':'–'],['Seats',c.st||'–'],['Tuning style',c.mt?c.mt[0].toUpperCase()+c.mt.slice(1).replace('-',' '):'–'],['Tracker',tracker(c)],['Styled after',LAND[c.co]]];
  $('#car').innerHTML = `<div class="top"><header><div><p>${c.mk}</p><h2>${c.n}</h2><p>${like(c)}</p></div><button data-step="${pn[0]?.id||''}" aria-label="Previous car" ${pn[0]?'':'disabled'}>←</button><button data-step="${pn[1]?.id||''}" aria-label="Next car" ${pn[1]?'':'disabled'}>→</button><button data-close>Close</button></header>${draw(c, c.full+', side profile drawing')}<div id="paint" role="group" aria-label="Paint color">${PAINT.map(p=>`<button data-paint="${p[1]}" aria-label="${p[0]}" title="${p[0]}" aria-pressed="${paint(c)===p[1]}"><i style="background:${p[1]}"></i></button>`).join('')}</div></div>
<div class="cols"><p class="full">${c.d}</p><section><h3>In-game stats, rank of 157</h3>${[['v','Top speed'],['a','Acceleration'],['h','Road handling'],['o','Dirt handling'],['s','Strength']].map(([k,l])=>`<div class="bar"><span>${l}</span><u><i style="width:${c[k]*10}%"></i></u><b>${c[k]}</b><small>${rank(c,k)}</small></div>`).join('')}<dl class="spec" style="margin-top:10px"><div><dt>Street rating</dt><dd>${c.rs}, ${rank(c,'rs')}</dd></div><div><dt>Off-road rating</dt><dd>${c.ro}, ${rank(c,'ro')}</dd></div></dl></section>
<section><h3>Spec sheet</h3><dl class="spec">${spec.map(s=>`<div><dt>${s[0]}</dt><dd>${s[1]}</dd></div>`).join('')}</dl></section>
<section><h3>Getting one</h3><dl class="spec"><div><dt>Register it for</dt><dd>${usd(c.reg)}</dd></div><div><dt>Sells for (Pay 'n' Spray)</dt><dd>${usd(c.sell)}</dd></div><div class="full"><dt>Often parked around</dt><dd>${c.ed==='ed'?'Ultimate Edition reward':c.ed==='vc'?'Vintage Vice City Pack reward':c.p?c.p.join(', '):'No regular spots recorded'}</dd></div></dl></section>
<section><h3>Closest rivals</h3><div class="acts" style="margin:0">${rivals.map(r=>`<button data-car="${r.id}">${r.full} (${r.rs})</button>`).join('')}</div></section>
<div class="acts full" style="margin:0"><button data-cmp="${id}" class="${pick.includes(id)?'on':''}">${pick.includes(id)?'Remove from compare':'Add to compare'}</button><button data-fav="${id}" aria-pressed="${favs.has(id)}">${favs.has(id)?'Saved. Tap to remove':'Save to favorites'}</button></div></div>`;
  if (!$('#car').open) $('#car').showModal();
  if (location.hash !== '#'+id) try { history.replaceState(null,'','#'+id) } catch {}
}
function tray(msg) {
  $('#tray').hidden = !pick.length;
  $('#tray .w').innerHTML = pick.map(i=>`<button data-cmp="${i}" aria-label="Remove ${by[i].full}">${by[i].full} ×</button>`).join('') + (msg||pick.length<2?`<span>${msg||'Add one more car to compare'}</span>`:'') + (pick.length>1?'<button id="go">Compare</button>':'');
}
function compare() {
  const cs = pick.map(i=>by[i]), R = [['Street rating','rs',1],['Off-road rating','ro',1],['Top speed','v',1],['Acceleration','a',1],['Road handling','h',1],['Dirt handling','o',1],['Strength','s',1],['Torque to weight','tw',1],['Torque, lb-ft','tq',1],['Weight, lb','lb',-1],['Shift time, s','sh',-1],['Drivetrain','dr'],['Year','y'],['Register','reg',-1]];
  $('#cmp').innerHTML = `<div class="top"><header><div><h2>Head to head</h2><p>Best figure in each row is in bold color.</p></div><button data-close>Close</button></header></div><div style="--n:${cs.length}"><div class="cars">${cs.map(c=>`<div>${draw(c)}<h3>${c.full}</h3></div>`).join('')}</div><div style="padding:0 18px 18px"><table><tbody>${R.map(([l,k,d])=>{ const v=cs.map(c=>c[k]).filter(x=>x!=null), b=d&&new Set(v).size>1?(d>0?Math.max(...v):Math.min(...v)):null; return `<tr><th scope="row">${l}</th>${cs.map(c=>`<td class="${b!=null&&c[k]===b?'best':''}">${k==='reg'?usd(c.reg):k==='y'||k==='dr'?c[k]||'–':num(c[k])}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div></div>`;
  $('#cmp').showModal();
}
// static controls
$('#tabs').innerHTML = SCENES.map(s=>`<button data-s="${s[0]}">${s[1]}<i>${cars.filter(s[3]).length}</i></button>`).join('');
$('#sort').innerHTML = SORTS.map(s=>`<option value="${s[0]}">${s[1]}</option>`).join('');
$('#group').innerHTML = Object.entries(GROUPS).map(g=>`<option value="${g[0]}">${g[1]}</option>`).join('');
$('#filters').innerHTML = FILTERS.map(f=>`<label><span>${f[1]}</span><select id="f-${f[0]}"><option value="">Any</option>${[...new Set(cars.map(f[2]).filter(Boolean))].map(v=>[v,name(f[0],v)]).sort((a,b)=>a[1].localeCompare(b[1])).map(v=>`<option value="${v[0]}">${v[1]}</option>`).join('')}</select></label>`).join('') + '<button id="fav">Favorites only</button>';
$('#palms').innerHTML = [[70,150,1.1],[1120,120,1.250],[1010,215,.8],[410,240,.7]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0Q14 120 2 260" stroke-width="13"/><path d="M0 0Q-50 -50 -98 6M0 0Q-34 -76 -84 -52M0 0Q8 -72 60 -78M0 0Q56 -44 100 14M0 0Q-34 6 -56 56M0 0Q38 8 52 60" stroke-width="15"/></g>`).join('');
$('#q').value = S.q;
$('#q').addEventListener('input', e => { S.q = e.target.value; render(); });
$('#sort').addEventListener('change', e => { S.sort = e.target.value; render(); });
$('#group').addEventListener('change', e => { S.group = e.target.value; render(); });
$('#filters').addEventListener('change', e => { S.f[e.target.id.slice(2)] = e.target.value; render(); });
$('#view').addEventListener('click', () => { S.view = S.view==='grid'?'table':'grid'; render(); });
$('#more').addEventListener('click', () => { S.more = !S.more; render(); });
$('#fav').addEventListener('click', () => { S.fav = !S.fav; render(); });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (e.target.tagName==='DIALOG') return e.target.close(); if (!b) return; const d = b.dataset;
  if (d.s) { S.scene = d.s; render(); b.scrollIntoView({block:'nearest',inline:'center'}); const y = $('nav').offsetTop; if (scrollY > y) scrollTo(0, $('#stage').offsetHeight); }
  else if (d.car) show(d.car);
  else if (d.step) show(d.step);
  else if ('close' in d) b.closest('dialog').close();
  else if (d.paint) { sprays[open] = d.paint; mem.set('paint',sprays); show(open); render(); $(`[data-paint="${d.paint}"]`).focus(); }
  else if (d.fav) { favs.has(d.fav)?favs.delete(d.fav):favs.add(d.fav); mem.set('favs',[...favs]); if (b.closest('dialog')) { show(d.fav); $('#car [data-fav]').focus(); render(); } else if (S.fav) render(); else b.setAttribute('aria-pressed',favs.has(d.fav)); }
  else if (d.cmp) { let m; if (pick.includes(d.cmp)) pick = pick.filter(i=>i!==d.cmp); else { if (pick.length===3) { pick.shift(); m='Three at a time, so the oldest pick was dropped'; } pick.push(d.cmp); } tray(m); if (b.closest('#car')) $('#car').close(); }
  else if (d.sort) { const o = SORTS.filter(s=>key(s[0])===d.sort).map(s=>s[0]), at = o.indexOf(S.sort); S.sort = o[(at+1)%o.length]; render(); }
  else if ('reset' in d) { S.q=''; S.f={}; S.fav=false; $('#q').value=''; render(); }
  else if (b.id==='go') compare();
});
document.addEventListener('keydown', e => {
  if ($('#car').open && (e.key==='ArrowLeft'||e.key==='ArrowRight')) { const s = $(`#car [aria-label="${e.key==='ArrowLeft'?'Previous':'Next'} car"]`).dataset.step; if (s) show(s); }
  if (e.key==='/' && !/INPUT|SELECT/.test(document.activeElement.tagName) && !document.querySelector('dialog[open]')) { e.preventDefault(); $('#q').focus(); }
});
$('#car').addEventListener('close', () => { open = null; try { history.replaceState(null,'',location.pathname+location.search) } catch {} });
const route = () => { const h = location.hash.slice(1); if (by[h]) show(h); };
addEventListener('hashchange', route);
render(); route();
}
