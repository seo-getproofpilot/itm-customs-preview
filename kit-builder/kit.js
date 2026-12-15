/* ITM Customs, vehicle specific rock light kits (concept demo)
   Layout rules are Isaac's own count guides (the count photos on itmcustoms.com).
   Truck dimensions are approximate published specs, in inches. Wire runs follow the frame rails
   from the control module behind the grille; every run gets 18" of slack for the drop and the plug. */

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

/* ---------------- data ---------------- */
// L overall length, WB wheelbase, W body width, Wr rear width (duallys), fo front overhang, bed length, tire diameter
const TRUCKS = [
  { ph: 'silverado1500', make: 'Chevrolet', model: 'Silverado 1500', cab: 'Crew Cab, 5\'8" bed', y: [2019, 2026], L: 231.7, WB: 147.4, W: 81.2, fo: 39, bed: 69.9, tire: 33 },
  { ph: 'silverado2500', make: 'Chevrolet', model: 'Silverado 2500HD', cab: 'Crew Cab, 6\'9" bed', y: [2020, 2026], L: 250.0, WB: 158.9, W: 81.9, fo: 41, bed: 81.9, tire: 34 },
  { ph: 'silverado3500', make: 'Chevrolet', model: 'Silverado 3500HD Dually', cab: 'Crew Cab, 8\' bed, DRW', y: [2020, 2026], L: 266.4, WB: 172.0, W: 81.9, Wr: 96.8, fo: 41, bed: 97.8, tire: 33, drw: 1 },
  { ph: 'sierra1500', make: 'GMC', model: 'Sierra 1500', cab: 'Crew Cab, 5\'8" bed', y: [2019, 2026], L: 231.9, WB: 147.4, W: 81.2, fo: 39, bed: 69.9, tire: 33 },
  { ph: 'sierra2500', make: 'GMC', model: 'Sierra 2500HD', cab: 'Crew Cab, 6\'9" bed', y: [2020, 2026], L: 250.0, WB: 158.9, W: 81.9, fo: 41, bed: 81.9, tire: 34 },
  { ph: 'sierra3500', make: 'GMC', model: 'Sierra 3500HD Dually', cab: 'Crew Cab, 8\' bed, DRW', y: [2020, 2026], L: 266.4, WB: 172.0, W: 81.9, Wr: 96.8, fo: 41, bed: 97.8, tire: 33, drw: 1 },
  { ph: 'f150', make: 'Ford', model: 'F-150', cab: 'SuperCrew, 5.5\' bed', y: [2021, 2026], L: 231.7, WB: 145.4, W: 79.9, fo: 40, bed: 67.1, tire: 33 },
  { ph: 'f250', make: 'Ford', model: 'F-250 Super Duty', cab: 'Crew Cab, 6.75\' bed', y: [2017, 2026], L: 250.0, WB: 159.8, W: 80.0, fo: 41, bed: 81.9, tire: 35 },
  { ph: 'f350', make: 'Ford', model: 'F-350 Dually', cab: 'Crew Cab, 8\' bed, DRW', y: [2017, 2026], L: 266.2, WB: 176.0, W: 80.0, Wr: 96.0, fo: 41, bed: 98.0, tire: 33, drw: 1 },
  { ph: 'ram1500', make: 'Ram', model: '1500', cab: 'Crew Cab, 5\'7" bed', y: [2019, 2026], L: 232.9, WB: 144.5, W: 82.1, fo: 40, bed: 67.4, tire: 33 },
  { ph: 'ram2500', make: 'Ram', model: '2500', cab: 'Crew Cab, 6\'4" bed', y: [2019, 2026], L: 238.8, WB: 149.5, W: 83.5, fo: 41, bed: 76.3, tire: 35 },
  { ph: 'tundra', make: 'Toyota', model: 'Tundra', cab: 'CrewMax, 5.5\' bed', y: [2022, 2026], L: 233.6, WB: 145.7, W: 80.2, fo: 40, bed: 66.7, tire: 33 },
  { ph: 'tacoma', make: 'Toyota', model: 'Tacoma', cab: 'Double Cab, 5\' bed', y: [2024, 2026], L: 213.0, WB: 131.9, W: 75.2, fo: 35, bed: 60.3, tire: 32 },
  { ph: 'gladiator', make: 'Jeep', model: 'Gladiator', cab: 'Crew Cab, 5\' bed', y: [2020, 2026], L: 218.0, WB: 137.3, W: 73.8, fo: 33, bed: 60.3, tire: 35 },
  { ph: 'wrangler', make: 'Jeep', model: 'Wrangler Unlimited', cab: '4-door', y: [2018, 2026], L: 188.4, WB: 118.4, W: 73.8, fo: 30, bed: 0, tire: 35 },
];
const COUNTS = {
  8:  { ww: 2, side: 0, bump: 0, grille: 0, mid: 0, txt: '2 in each wheel well' },
  12: { ww: 2, side: 2, bump: 0, grille: 0, mid: 0, txt: '2 in each wheel well, plus 2 down each side' },
  16: { ww: 2, side: 4, bump: 0, grille: 0, mid: 0, txt: '2 in each wheel well, plus 4 down each side' },
  20: { ww: 2, side: 4, bump: 2, grille: 0, mid: 0, txt: '2 in each wheel well, 4 down each side and 2 under each bumper' },
  22: { ww: 2, side: 4, bump: 2, grille: 2, mid: 0, txt: 'The 20 layout, plus 2 in the grille' },
  26: { ww: 2, side: 5, bump: 3, grille: 2, mid: 0, txt: '2 in each wheel well, 5 down each side, 3 under each bumper and 2 in the grille' },
  30: { ww: 2, side: 5, bump: 3, grille: 2, mid: 4, txt: 'The 26 layout, plus 4 down the middle of the truck' },
};
const STOCK_FT = 17, SLACK_IN = 12, RAIL = 17;   // stock lead per light; drop + plug slack; frame rail offset from center
const PACK_PRICE = 55;                           // 84-chip pack of 4 (the store's price)
/* a layout is a set of filled spots: sides are fractions along the rocker (mirrored both sides),
   bumpers are 0 / .5 / 1 across, grille -1 / 1, middle four spots front to back */
const spread = k => !k ? [] : k === 1 ? [.5] : [...Array(k)].map((_, i) => i / (k - 1));
const BSLOT = [0, .5, 1], GSLOT = [-1, 1], MSLOT = [0, 1 / 3, 2 / 3, 1], SIDE_MAX = 6;
function presetCfg(n) { const c = COUNTS[n], b = c.bump === 3 ? [0, .5, 1] : c.bump === 2 ? [0, 1] : [];
  return { side: spread(c.side), bf: [...b], br: [...b], gr: c.grille ? [-1, 1] : [], mid: c.mid ? [...MSLOT] : [] }; }
const FULL = { side: spread(SIDE_MAX), bf: BSLOT, br: BSLOT, gr: GSLOT, mid: MSLOT };
const total = c => 8 + c.side.length * 2 + c.bf.length + c.br.length + c.gr.length + c.mid.length;
const sig = c => ['side', 'bf', 'br', 'gr', 'mid'].map(k => [...c[k]].sort((a, b) => a - b).map(v => Math.round(v * 1000)).join(',')).join('|');
const presetOf = c => { const s = sig(c); return +Object.keys(COUNTS).find(n => sig(presetCfg(+n)) === s) || 0; };
const has = (arr, v) => arr.some(x => Math.abs(x - v) < 1e-3);
const colorCap = () => st.style !== 'white';
function describe(c) {
  const parts = ['2 in each wheel well'];
  if (c.side.length) parts.push(`${c.side.length} down each side`);
  if (c.bf.length) parts.push(`${c.bf.length} under the front bumper`);
  if (c.br.length) parts.push(`${c.br.length} under the rear bumper`);
  if (c.gr.length) parts.push(`${c.gr.length} in the grille`);
  if (c.mid.length) parts.push(`${c.mid.length} down the middle`);
  return parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts.at(-1) : parts[0];
}

/* ---------------- state ---------------- */
const st = { cfg: null, both: false, truck: TRUCKS[3], year: 2022, n: 16, color: '#0c0d10', on: true, hot: -1, view: 'photo', angle: 'q34', style: 'white', tint: [1, .12, .1], wheel: 0, zone: null };

/* ---------------- geometry of a truck (inches, x from front bumper, y across: driver side negative) ---------------- */
function geo(t) {
  const fa = t.fo, ra = t.fo + t.WB, Wr = t.Wr || t.W;
  const cabEnd = t.bed ? t.L - t.bed - 7 : t.L - 4;
  const ws = Math.max(fa + 22, cabEnd - (t.bed ? 92 : 120));          // windshield base
  const tr = t.tire / 2;
  return { fa, ra, Wr, cabEnd, ws, tr, mod: { x: t.fo + 14, y: 0 } };
}

function layout(t, c = st.cfg) {
  const g = geo(t), P = [];
  const add = (x, y, zone, place, slot) => P.push({ x, y, zone, place, slot });
  const wy = t.W / 2 - 13, wyr = g.Wr / 2 - (t.drw ? 26 : 13);
  // wheel wells: front and back edge of each well
  for (const [ax, nm, yy] of [[g.fa, 'Front', wy], [g.ra, 'Rear', wyr]]) for (const s of [-1, 1]) {
    add(ax - g.tr * 0.72, s * yy, `${nm} wheel well`, `${s < 0 ? 'Driver' : 'Passenger'}, front edge`, { k: 'ww' });
    add(ax + g.tr * 0.72, s * yy, `${nm} wheel well`, `${s < 0 ? 'Driver' : 'Passenger'}, back edge`, { k: 'ww' });
  }
  // sides: along the rockers between the wells, mirrored
  const sa = g.fa + g.tr + 14, sb = g.ra - g.tr - 14, sd = [...c.side].sort((a, b) => a - b);
  for (const s of [-1, 1]) sd.forEach((f, i) => add(sa + (sb - sa) * f, s * (t.W / 2 - 9), 'Side', `${s < 0 ? 'Driver' : 'Passenger'} side, ${i + 1} of ${sd.length}`, { k: 'side', v: f }));
  // bumpers
  const BN = f => f < .25 ? 'Driver end' : f > .75 ? 'Passenger end' : 'Center';
  for (const [x, nm, k, w] of [[3, 'Front bumper', 'bf', t.W], [t.L - 4, 'Rear bumper', 'br', g.Wr]]) {
    const span = w - 34; [...c[k]].sort((a, b) => a - b).forEach(f => add(x, -span / 2 + span * f, nm, BN(f), { k, v: f }));
  }
  [...c.gr].sort((a, b) => a - b).forEach(s => add(14, s * 13, 'Grille', s < 0 ? 'Driver side' : 'Passenger side', { k: 'gr', v: s }));
  { const a = g.fa + 26, b = g.ra - 20, m = [...c.mid].sort((a, b) => a - b);
    m.forEach((f, i) => add(a + (b - a) * f, 0, 'Middle', `${i + 1} of ${m.length}, front to back`, { k: 'mid', v: f })); }
  // wire: module -> nearest frame rail -> along the rail -> out to the light
  for (const p of P) {
    const m = g.mod, rail = p.y < 0 ? -RAIL : RAIL;
    const pts = p.zone === 'Middle' ? [[m.x, m.y], [p.x, p.y]] : [[m.x, m.y], [m.x, rail], [p.x, rail], [p.x, p.y]];
    let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    p.path = pts; p.ft = Math.max(3, Math.ceil((len + SLACK_IN) / 12));
  }
  return P;
}

/* empty spots a buyer can fill: the biggest gaps along each rocker, plus every open bumper, grille and middle spot */
function ghosts(t, c = st.cfg) {
  if (colorCap() && total(c) >= 20) return [];
  const g = geo(t), G = [], add = (x, y, zone, slot, place) => G.push({ x, y, zone, slot, place });
  if (c.side.length < SIDE_MAX) {
    const s = [...c.side].sort((a, b) => a - b), f = [];
    if (!s.length) f.push(0, .5, 1); else {
      if (s[0] > .15) f.push(0);
      for (let i = 1; i < s.length; i++) if (s[i] - s[i - 1] > .2) f.push((s[i] + s[i - 1]) / 2);
      if (s.at(-1) < .85) f.push(1);
    }
    const sa = g.fa + g.tr + 14, sb = g.ra - g.tr - 14;
    f.forEach(v => { for (const sd of [-1, 1]) add(sa + (sb - sa) * v, sd * (t.W / 2 - 9), 'Side', { k: 'side', v }, 'A pair, one under each rocker'); });
  }
  for (const [x, k, w, nm] of [[3, 'bf', t.W, 'Front bumper'], [t.L - 4, 'br', g.Wr, 'Rear bumper']]) {
    const span = w - 34; BSLOT.filter(v => !has(c[k], v)).forEach(v => add(x, -span / 2 + span * v, nm, { k, v }, 'One light'));
  }
  GSLOT.filter(v => !has(c.gr, v)).forEach(v => add(14, v * 13, 'Grille', { k: 'gr', v }, 'One light'));
  { const a = g.fa + 26, b = g.ra - 20; MSLOT.filter(v => !has(c.mid, v)).forEach(v => add(a + (b - a) * v, 0, 'Middle', { k: 'mid', v }, 'One light, under the frame')); }
  return G;
}
function toggle(slot) {
  const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 3200); };
  if (slot.k === 'ww') return toast('Every kit keeps 2 lights in each wheel well, one at the front edge and one at the back.');
  const arr = st.cfg[slot.k], i = arr.findIndex(x => Math.abs(x - slot.v) < 1e-3), adding = i < 0;
  if (adding && colorCap() && total(st.cfg) + (slot.k === 'side' ? 2 : 1) > 20) return toast(`${STYLES[st.style].name} kits top out at 20 lights.`);
  if (adding) arr.push(slot.v); else arr.splice(i, 1);
  st.n = total(st.cfg); syncSeg(); render(false);
  if (adding) { const j = PODS.findIndex(p => p.slot.k === slot.k && Math.abs(p.slot.v - slot.v) < 1e-3);
    // show it on the truck: rear and middle lights only show from the side
    if (/br|mid/.test(slot.k) && st.angle === 'q34') P.angle('side');
    if (j >= 0) { hot(j); clearTimeout(toggle._t); toggle._t = setTimeout(() => { if (st.hot === j) hot(-1); }, 1500); } }
}

/* ---------------- controls ---------------- */
const years = []; for (let y = 2026; y >= 2017; y--) years.push(y);
const fill = (el, opts, val) => { el.innerHTML = opts.map(o => `<option value="${o.v}">${o.t}</option>`).join(''); if (val != null) el.value = val; };
function fitMakes() {
  const ms = [...new Set(TRUCKS.filter(t => st.year >= t.y[0] && st.year <= t.y[1]).map(t => t.make))];
  const keep = ms.includes(st.truck.make) ? st.truck.make : ms[0];
  fill($('#selMake'), ms.map(m => ({ v: m, t: m })), keep); fitModels(keep);
}
function fitModels(make) {
  const list = TRUCKS.filter(t => t.make === make && st.year >= t.y[0] && st.year <= t.y[1]);
  const keep = list.includes(st.truck) ? st.truck : list[0];
  fill($('#selModel'), list.map(t => ({ v: TRUCKS.indexOf(t), t: `${t.model} · ${t.cab}` })), TRUCKS.indexOf(keep));
  setTruck(keep);
}
fill($('#selYear'), years.map(y => ({ v: y, t: y })), st.year);
$('#selYear').onchange = e => { st.year = +e.target.value; fitMakes(); };
$('#selMake').onchange = e => fitModels(e.target.value);
$('#selModel').onchange = e => setTruck(TRUCKS[+e.target.value]);

$('#seg').innerHTML = Object.keys(COUNTS).map(n => `<button role="radio" data-n="${n}" aria-checked="${+n === st.n}" class="${+n === st.n ? 'on' : ''}">${n}</button>`).join('');
$('#seg').onclick = e => { const b = e.target.closest('button'); if (b) setCount(+b.dataset.n); };

function setTruck(t) { st.truck = t; render(true); }
function syncSeg() { const pn = presetOf(st.cfg);
  $$('#seg button').forEach(b => { const on = +b.dataset.n === pn; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  $('#layCount').textContent = st.n; $('#layMode').textContent = pn ? `Isaac's ${pn}-light layout` : 'Custom layout';
  $('#layReset').hidden = !!pn; }
function setCount(n) { st.n = n; st.cfg = presetCfg(n); st.base = n; syncSeg(); render(false); }

/* where the lights go, grouped the way a buyer thinks about it */
const ZG = z => /wheel well|^w[rf]$/.test(z) ? 'wells' : /^side$/i.test(z) ? 'sides'
  : /Front bumper|Grille|^bf$|^gr$/.test(z) ? 'front' : z === 'Rear bumper' ? 'rear' : z === 'Middle' ? 'under' : 'other';
const ZONES = [['front', 'Front'], ['wells', 'Wheel Wells'], ['sides', 'Sides'], ['rear', 'Rear'], ['under', 'Underneath']];
const ZONE_TXT = {
  front: (n, c) => `${n} up front: ${[c.bf.length ? `${c.bf.length} under the front bumper` : '', c.gr.length ? `${c.gr.length} in the grille` : ''].filter(Boolean).join(' and ')}.`,
  wells: n => `${n} in the wheel wells, two per well at every count, one at the front edge and one at the back, so the tire and the inside of the fender light up. To light the wells harder, add wheel rings.`,
  sides: n => `${n} down the sides, ${n / 2} under each rocker, so the ground stays lit the whole length of the cab and bed.`,
  rear: n => `${n} under the rear bumper.`,
  under: n => `${n} down the middle, under the frame, so the center of the truck isn't a dark hole.`,
  wheel: () => `Wheel rings on all four wheels, lighting each rim from behind.`,
};
function drawZones() {
  const c = st.cfg, cnt = {}; PODS.forEach(p => { const g = ZG(p.zone); cnt[g] = (cnt[g] || 0) + 1; });
  if (st.zone && st.zone !== 'wheel' && !cnt[st.zone]) st.zone = null;
  if (st.zone === 'wheel' && !st.wheel) st.zone = null;
  const items = ZONES.map(([k, t]) => [k, t, cnt[k] || 0]);
  if (st.wheel) items.push(['wheel', 'Wheel Rings', 4]);
  $('#zones').innerHTML = items.map(([k, t, n]) => `<button data-z="${k}" class="${st.zone === k ? 'on' : ''}${n ? '' : ' none'}" aria-pressed="${st.zone === k}" ${n ? '' : 'disabled'}><b>${n}</b><span>${t}</span></button>`).join('');
  const cap = $('#zoneCap');
  if (st.zone) { cap.textContent = ZONE_TXT[st.zone](cnt[st.zone] || 4, c); cap.hidden = false; } else cap.hidden = true;
}
$('#zones').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return;
  const z = b.dataset.z; st.zone = st.zone === z ? null : z;
  // show each area from the angle that sees it: rear and middle from the side, the front from the 3/4
  if (st.zone && /rear|under/.test(st.zone) && st.angle === 'q34') P.angle('side');
  if (st.zone === 'front' && st.angle === 'side') P.angle('q34');
  drawZones(); P.zone(); };

// ITM's three rock light styles, with the kit prices from the store (4 to 20 lights)
const STYLES = {
  white: { swatch: null },
  switchback: { swatch: { Both: 'both', White: [1, 1, 1], Amber: [1, .5, .06] }, price: { 8: 380, 12: 500, 16: 600, 20: 700 }, name: 'Switchback', page: '../pages/switchback-rock-lights/' },
  rgbw: { swatch: { White: [1, 1, 1], Red: [1, .1, .08], Green: [.12, 1, .28], Blue: [.12, .35, 1] }, price: { 8: 385, 12: 505, 16: 605, 20: 705 }, name: 'RGBW', page: '../products/4pc-rgbw-rock-light-kit/' },
};
let tintName = '';
function drawSwatches() {
  const sw = STYLES[st.style].swatch; $('#swatches').hidden = !sw; if (!sw) return;
  const names = Object.keys(sw); if (!sw[tintName]) tintName = st.style === 'switchback' ? 'Both' : 'Red';
  st.tint = sw[tintName] === 'both' ? [1, 1, 1] : sw[tintName]; st.both = sw[tintName] === 'both';
  const bg = n => sw[n] === 'both' ? 'linear-gradient(135deg,#fff 0 50%,rgb(255,128,15) 50% 100%)' : `rgb(${sw[n].map(v => Math.round(v * 255))})`;
  $('#swatches').innerHTML = names.map(n => `<button data-c="${n}" class="${n === tintName ? 'on' : ''}" aria-label="${n === 'Both' ? 'White and amber' : n}" title="${n === 'Both' ? 'White and amber' : n}" style="--sw:${bg(n)}"><span>${n === 'Both' ? 'White + Amber' : n}</span></button>`).join('');
}
$('#swatches').onclick = e => { const b = e.target.closest('button'); if (!b) return; tintName = b.dataset.c; drawSwatches(); $('#styleNote').textContent = styleNote(); drawMap(); };
const styleNote = () => ({
  white: 'Pure white, the look most trucks run.',
  switchback: tintName === 'Both' ? 'Switchback: every light does white and amber. Shown switching between the two, like it does on the truck. Kits come in 4 to 20 lights.'
    : `Switchback: ${tintName.toLowerCase()} shown. Each light runs white or amber from the remote or app. Kits come in 4 to 20 lights.`,
  rgbw: `RGBW: ${tintName.toLowerCase()} shown. Red, green, blue and a true white from the remote or app. Kits come in 4 to 20 lights.`,
})[st.style];
$('#segStyle').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.style = b.dataset.s;
  $$('#segStyle button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
  drawSwatches();
  const cap = st.style !== 'white';
  $$('#seg button').forEach(x => { const off = cap && +x.dataset.n > 20; x.disabled = off; x.classList.toggle('na', off); });
  $('#styleNote').textContent = styleNote();
  if (cap && st.n > 20) setCount(20); else render(false); };
$('#segWheel').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.wheel = +b.dataset.w;
  $$('#segWheel button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
  if (st.wheel && !st.zone) st.zone = null;
  render(false); P.wheel(); };

let PODS = [], GH = [], MAPKEYS = null;
function render(newTruck) {
  const t = st.truck; PODS = layout(t); GH = ghosts(t); st.hot = -1; if (newTruck) MAPKEYS = null;
  $('#spec').innerHTML = `<b>${st.year} ${t.make} ${t.model}</b>, ${t.cab}. ${t.WB}" wheelbase, ${Math.round(t.L)}" long${t.drw ? ', dually rear' : ''}.`;
  const pn = presetOf(st.cfg);
  $('#where').textContent = pn ? `${st.n} lights: ${COUNTS[pn].txt}.` : `Custom, ${st.n} lights: ${describe(st.cfg)}.`;
  const cut = PODS.reduce((a, p) => a + p.ft, 0), stock = PODS.length * STOCK_FT, long = PODS.filter(p => p.ft > STOCK_FT).length;
  $('#wStock').textContent = stock + ' ft'; $('#wCut').textContent = cut + ' ft'; $('#wSaved').textContent = Math.max(0, stock - cut) + ' ft';
  $('#longNote').textContent = long ? `${long} of these runs are longer than the stock 17 ft lead, so they're built to reach with no extension.` : '';
  const packs = Math.ceil(st.n / 4), spare = packs * 4 - st.n, kitN = [8, 12, 16, 20].find(k => k >= st.n) || 20;
  const wheelTxt = st.wheel ? ` + ${st.wheel}-row wheel lights, <b>$${st.wheel === 10 ? 499 : 380}</b> (17″ kit)` : '';
  const S = STYLES[st.style];
  $('#price').innerHTML = S.price
    ? `${kitN === st.n ? `${st.n}-light` : `${st.n} lights from the ${kitN}-light`} ${S.name} kit, <b>$${S.price[kitN]}</b>${kitN > st.n ? ` (${kitN - st.n} spare)` : ''} (<a href="${S.page}">kit page</a>) + fitted harness (ITM to set)${wheelTxt}`
    : `${st.n} lights = ${packs} packs of 84-chip, <b>$${packs * PACK_PRICE}</b>${spare ? ` (${spare} spare)` : ''} + fitted harness (ITM to set)${wheelTxt}`;
  $('#wheelNote').textContent = st.wheel === 10 ? '17″ rings with 10 rows, 5 facing in and 5 facing out, for the brightest rim. Fits 20″ and bigger wheels.'
    : st.wheel ? '17″ rings with 5 rows, a softer glow through the spokes. Fits 20″ and bigger wheels.'
    : 'Rings behind the wheels light the rims from the inside. Most trucks pair them with the two rock lights in each well.';
  $('#bookKit').href = `../book/?book=1&count=${st.n}`;
  $('#cutList').innerHTML = PODS.map((p, i) => `<li data-i="${i}"><span class="n">${i + 1}</span><span class="w">${p.zone}<small>${p.place}</small></span><span class="ft">${p.ft} ft${p.ft > STOCK_FT ? '<small class="up">Made to reach</small>' : `<small>${STOCK_FT} ft</small>`}</span></li>`).join('');
  const rn = pn || +Object.keys(COUNTS).reduce((a, b) => Math.abs(b - st.n) < Math.abs(a - st.n) ? b : a);
  $('#realImg').src = `img/count-${rn}-lights.webp`; $('#realImg').alt = `Truck lit by ${rn} ITM rock lights`;
  $('#realTxt').textContent = pn ? `${COUNTS[rn].txt}. This is a real ITM install at ${rn} lights, the same layout the builder above draws on your truck.`
    : `This is a real ITM install at ${rn} lights (${COUNTS[rn].txt.toLowerCase()}), the closest to your ${st.n}-light layout.`;
  drawMap(); drawZones();
  P.build(newTruck);
}

/* hover sync between the list, the map and the 3D pods */
function hot(i, x, y) {
  st.hot = i;
  $$('#cutList li').forEach(li => li.classList.toggle('hot', +li.dataset.i === i));
  $$('#map .m-pod').forEach(el => el.classList.toggle('hot', +el.dataset.i === i));
  $$('#map .m-wire').forEach(el => { el.classList.toggle('hot', +el.dataset.i === i); el.classList.toggle('dim', i >= 0 && +el.dataset.i !== i); });
  const tip = $('#tip');
  if (i < 0 || x == null) { tip.hidden = true; } else {
    const p = PODS[i]; tip.innerHTML = `<b>Light ${i + 1} · ${p.ft} ft lead</b>${p.zone}, ${p.place.toLowerCase()}${x != null && y != null && tip.dataset.from === 'map' ? `<em>${p.slot.k === 'ww' ? 'Always included' : p.slot.k === 'side' ? 'Tap to remove this pair' : 'Tap to remove'}</em>` : ''}`;
    tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.hidden = false;
  }
  P.highlight(i);
}
$('#cutList').addEventListener('pointerover', e => { const li = e.target.closest('li'); if (li) hot(+li.dataset.i); });
$('#cutList').addEventListener('pointerleave', () => hot(-1));

/* ---------------- 2D layout (top down, Isaac's diagram) ---------------- */
const SVGNS = 'http://www.w3.org/2000/svg';
// overhead photos: where each truck sits (px in the 1344x756 frame): rear end, front end, body top, body bottom, rear axle, front axle
const TOP = {"sierra1500":[163,1171,213,554,396.0,981.5],"silverado1500":[163,1171,213,554,395.2,980.8],"silverado2500":[162,1168,213,554,393.4,981.2],"silverado3500":[163,1169,212,550,367.5,991.2],"sierra2500":[163,1171,213,554,395.2,979.2],"sierra3500":[163,1171,211,550,362.5,992.5],"f150":[163,1168,220,549,417.8,980.1],"f250":[162,1168,221,546,397.2,979.9],"f350":[163,1165,217,549,364.2,984.5],"ram1500":[162,1174,215,554,398.0,979.0],"ram2500":[163,1173,216,548,391.0,979.5],"tundra":[163,1172,214,550,397.5,985.0],"tacoma":[163,1174,214,549,392.8,992.8],"gladiator":[166,1179,225,538,408.5,1029.0],"wrangler":[170,1144,229,541,424.0,982.0]};
function topPlacer(t) {
  const [x0, x1, tp, bt, ra, fa] = TOP[t.ph], g = geo(t), cy = (tp + bt) / 2, hy = (bt - tp) / 2;
  // along the truck: front end -> front axle -> rear axle -> rear end, so wells sit on the real wheels
  const X = x => x <= g.fa ? x1 + (fa - x1) * x / g.fa : x <= g.ra ? fa + (ra - fa) * (x - g.fa) / (g.ra - g.fa) : ra + (x0 - ra) * (x - g.ra) / (t.L - g.ra);
  const Y = (y, w = t.W) => cy + y / (w / 2) * hy;
  return { X, Y, cy, hy, x0, x1, tp, bt };
}
function drawMap() {
  const svg = $('#map'), t = st.truck, box = svg.getBoundingClientRect();
  if (!box.width || !TOP[t.ph]) return;
  const vert = box.height > box.width * 1.05;                              // phones: front of the truck down, like Isaac's drawing
  const pl = topPlacer(t), cx0 = pl.x0 - 70, cx1 = pl.x1 + 70, cyA = pl.tp - 96, cyB = pl.bt + 96;
  const vw = cx1 - cx0, vh = cyB - cyA;
  svg.setAttribute('viewBox', vert ? `${-cyB} ${cx0} ${vh} ${vw}` : `${cx0} ${cyA} ${vw} ${vh}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  const el = (tag, a, parent) => { const e = document.createElementNS(SVGNS, tag); for (const k in a) e.setAttribute(k, a[k]); (parent || root).appendChild(e); return e; };
  const sw = STYLES[st.style].swatch, tc = st.style === 'white' || !sw || st.both ? [1, .98, .95] : st.tint;
  svg.classList.toggle('both', !!st.both && st.style === 'switchback');
  const rgb = `rgb(${tc.map(v => Math.round(40 + v * 215)).join(',')})`;
  svg.style.setProperty('--lc', rgb);
  svg.innerHTML = `<defs>
    <radialGradient id="pool"><stop offset="0" class="lc" style="stop-color:${rgb}" stop-opacity=".92"/><stop offset=".3" class="lc" style="stop-color:${rgb}" stop-opacity=".5"/><stop offset=".62" class="lc" style="stop-color:${rgb}" stop-opacity=".12"/><stop offset="1" class="lc" style="stop-color:${rgb}" stop-opacity="0"/></radialGradient>
    <radialGradient id="hotc"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".4" class="lc" style="stop-color:${rgb}" stop-opacity=".5"/><stop offset="1" class="lc" style="stop-color:${rgb}" stop-opacity="0"/></radialGradient>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter><filter id="wash" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="14"/></filter></defs>`;
  const root = el('g', vert ? { transform: 'rotate(90)' } : {}, svg);
  const prev = MAPKEYS, keys = new Set(), fresh = !prev;
  const keyOf = p => `${p.slot.k}|${p.slot.k === 'ww' ? Math.round(p.x) : p.slot.v}|${Math.sign(p.y)}`;
  // where a light sits on the photo, and which way its light spills out
  const at = p => { const rear = p.zone === 'Rear bumper' || (p.zone === 'Rear wheel well'), w = rear && t.drw ? geo(t).Wr : t.W;
    if (/bumper/.test(p.zone)) return [p.zone[0] === 'F' ? pl.x1 + 2 : pl.x0 - 2, pl.Y(p.y, w) * .92 + pl.cy * .08, p.zone[0] === 'F' ? 1 : -1, 0];
    if (p.zone === 'Grille') return [pl.x1 - 40, pl.Y(p.y) * .55 + pl.cy * .45, 1, 0];
    if (p.zone === 'Middle') return [pl.X(p.x), pl.cy, 0, 0];
    const s = Math.sign(p.y), edge = /wheel well/.test(p.zone) ? pl.hy * .93 : pl.hy * .985;
    return [pl.X(p.x), pl.cy + s * edge * (rear && t.drw ? 1.08 : 1), 0, s]; };
  // the shop floor, darkened like the lights are the only thing on
  el('image', { href: `top/${t.ph}.webp`, x: 0, y: 0, width: 1344, height: 756, class: 't-floor', preserveAspectRatio: 'none' });
  // light pools on the floor, pushed out from under the truck; blurred together into one wash like real rock lights
  const gl = el('g', { class: 't-glow' + (st.on ? '' : ' off'), filter: 'url(#wash)' });
  PODS.forEach((p, i) => { const [x, y, dx, dy] = at(p), k = keyOf(p), isNew = fresh || !prev.has(k);
    const mid = p.zone === 'Middle', well = /wheel/.test(p.zone);
    const rx = mid ? 60 : dx ? 95 : well ? 120 : 125, ry = mid ? 120 : dx ? 125 : 105;
    const e = el('ellipse', { cx: x + dx * 8, cy: y + dy * 6, rx, ry, fill: 'url(#pool)', class: isNew ? 'fade' : '', opacity: mid ? .45 : well ? .95 : .85 }, gl);
    if (fresh) e.style.animationDelay = (0.2 + i * 0.05) + 's';
    if (!mid) { const h = el('ellipse', { cx: x + dx * 14, cy: y + dy * 16, rx: dx ? 16 : well ? 46 : 34, ry: dx ? 40 : 14, fill: 'url(#hotc)', class: isNew ? 'fade' : '' }, gl);
      if (fresh) h.style.animationDelay = (0.2 + i * 0.05) + 's'; } });
  // the truck on top, so light only shows where it would hit the floor and the tires
  el('image', { href: `top/${t.ph}-cut.webp`, x: 0, y: 0, width: 1344, height: 756, class: 't-truck', preserveAspectRatio: 'none' });
  // a lick of light along the body edge above each light
  const rim = el('g', { class: 't-rim' + (st.on ? '' : ' off') });
  PODS.forEach(p => { const [x, y, dx, dy] = at(p); if (p.zone === 'Middle') return;
    el('ellipse', { cx: x, cy: y, rx: dx ? 5 : 34, ry: dx ? 30 : 5, fill: 'var(--lc)', filter: 'url(#soft)', opacity: .5 }, rim); });
  // open spots
  const lab = (g, txt) => { const tx = el('text', { class: 'lab' }, g); tx.textContent = txt; if (vert) tx.setAttribute('transform', 'rotate(-90)'); };
  GH.forEach((q, i) => { const [x, y] = at(q);
    const go = el('g', { class: 'm-ghost', 'data-g': i, transform: `translate(${x.toFixed(1)},${y.toFixed(1)})`, tabindex: 0, role: 'button', 'aria-label': `Add a light: ${q.zone}` });
    el('circle', { r: 18, class: 'hit' }, go); el('circle', { r: 10, class: 'ring' }, go);
    el('path', { d: 'M-4 0H4M0 -4V4', class: 'plus' }, go); });
  // lights
  PODS.forEach((p, i) => { const [x, y] = at(p), k = keyOf(p), isNew = fresh || !prev.has(k); keys.add(k);
    const go = el('g', { class: 'm-pod' + (p.slot.k === 'ww' ? ' lock' : ''), 'data-i': i, transform: `translate(${x.toFixed(1)},${y.toFixed(1)})`, tabindex: 0, role: 'button', 'aria-label': `Light ${i + 1}, ${p.zone}` });
    const gg = el('g', { class: isNew ? 'pop' : '' }, go); if (fresh) gg.style.animationDelay = (0.3 + i * 0.05) + 's';
    el('circle', { r: 18, class: 'hit' }, gg); el('circle', { r: 11, class: 'ring' }, gg);
    lab(gg, i + 1); });
  MAPKEYS = keys;
  // ends of the truck
  for (const [x, txt] of [[pl.x1 + 46, 'FRONT'], [pl.x0 - 46, 'REAR']]) { const g = el('g', { transform: `translate(${x},${pl.cy})`, class: 't-end' });
    const tx = el('text', { transform: `rotate(${vert ? -90 : txt === 'FRONT' ? 90 : -90})` }, g); tx.textContent = txt; }
}
function mapHit(e) { return e.target.closest('.m-pod, .m-ghost'); }
$('#map').addEventListener('pointermove', e => {
  const h = mapHit(e), R = $('.right').getBoundingClientRect(), tip = $('#tip');
  $$('#map .m-ghost.hot').forEach(x => x.classList.remove('hot'));
  if (h && h.classList.contains('m-pod')) { tip.dataset.from = 'map'; hot(+h.dataset.i, e.clientX - R.left, e.clientY - R.top); return; }
  if (h) { const q = GH[+h.dataset.g]; if (st.hot >= 0) hot(-1);
    $$(`#map .m-ghost`).forEach(x => { const o = GH[+x.dataset.g]; if (o.slot.k === q.slot.k && o.slot.v === q.slot.v) x.classList.add('hot'); });
    tip.innerHTML = `<b>Add ${q.slot.k === 'side' ? '2 lights' : 'a light'}</b>${q.zone}. ${q.place}`; tip.style.left = (e.clientX - R.left) + 'px'; tip.style.top = (e.clientY - R.top) + 'px'; tip.hidden = false; return; }
  if (st.hot >= 0) hot(-1); else tip.hidden = true;
});
$('#map').addEventListener('pointerleave', () => { hot(-1); $$('#map .m-ghost.hot').forEach(x => x.classList.remove('hot')); });
$('#map').addEventListener('click', e => { const h = mapHit(e); if (!h) return; $('#tip').hidden = true;
  if (h.classList.contains('m-pod')) toggle(PODS[+h.dataset.i].slot); else toggle(GH[+h.dataset.g].slot); });
$('#map').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && mapHit(e)) { e.preventDefault(); mapHit(e).dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(drawMap, 120); });

$('#addKit').onclick = () => { const t = $('#toast');
  t.textContent = `Demo: this would add your ${st.n}-light layout with a harness cut for a ${st.year} ${st.truck.make} ${st.truck.model}.`;
  t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 3600); };
/* ---------------- photo view ----------------
   Each truck has two matched photos shot from the same spot: lights off, and every rock light on.
   The canvas starts from the "off" photo and pulls the light from the "on" photo only around the
   lights this count actually turns on (a soft split between nearby lights), so the glow on the
   ground, the tires and inside the wells is real photographic light, one light at a time. */
// where each truck sits in its photo (fractions of the frame, measured from the lit pods)
const CAL = {"f150":{"rearAx":0.247,"frontAx":0.7983,"wellY":0.5033,"rockY":0.6593},"f250":{"rearAx":0.2312,"frontAx":0.8099,"wellY":0.5351,"rockY":0.6746},"f350":{"rearAx":0.2301,"frontAx":0.8188,"wellY":0.5467,"rockY":0.6874},"gladiator":{"rearAx":0.2784,"frontAx":0.7941,"wellY":0.5139,"rockY":0.6565},"ram1500":{"rearAx":0.2551,"frontAx":0.7701,"wellY":0.5232,"rockY":0.6706},"ram2500":{"rearAx":0.247,"frontAx":0.7786,"wellY":0.5205,"rockY":0.6661},"sierra1500":{"rearAx":0.2552,"frontAx":0.7702,"wellY":0.5435,"rockY":0.6902},"sierra2500":{"rearAx":0.2453,"frontAx":0.7809,"wellY":0.5312,"rockY":0.6656},"sierra3500":{"rearAx":0.233,"frontAx":0.8145,"wellY":0.5494,"rockY":0.6838},"silverado1500":{"rearAx":0.2427,"frontAx":0.785,"wellY":0.5338,"rockY":0.692},"silverado2500":{"rearAx":0.245,"frontAx":0.7831,"wellY":0.5288,"rockY":0.6629},"silverado3500":{"rearAx":0.2305,"frontAx":0.8104,"wellY":0.5562,"rockY":0.6933},"tacoma":{"rearAx":0.2565,"frontAx":0.7849,"wellY":0.5369,"rockY":0.6837},"tundra":{"rearAx":0.2565,"frontAx":0.7816,"wellY":0.5384,"rockY":0.6801},"wrangler":{"rearAx":0.2913,"frontAx":0.76,"wellY":0.5286,"rockY":0.6787}};
// three-quarter shots: every lit pod found in the "on" photo, tagged by zone
// wr/wf rear and front well, side rockers, bf front bumper, gr grille
const Q34 = {"f150":[[0.207,0.4987,"wr"],[0.5737,0.5252,"wf"],[0.2116,0.5498,"wr"],[0.8224,0.6353,"gr"],[0.783,0.6387,"gr"],[0.3523,0.6491,"side"],[0.4643,0.6648,"side"]],"f250":[[0.2069,0.5225,"wr"],[0.6553,0.5307,"wf"],[0.2186,0.5749,"wr"],[0.8544,0.5923,"gr"],[0.6578,0.5886,"wf"],[0.8103,0.5959,"gr"],[0.3969,0.648,"side"],[0.5084,0.6566,"side"]],"f350":[[0.174,0.5288,"wr"],[0.6258,0.5606,"wf"],[0.8666,0.5695,"gr"],[0.8229,0.5722,"gr"],[0.4056,0.6557,"side"],[0.5232,0.6678,"side"],[0.8668,0.6899,"bf"],[0.8274,0.6955,"bf"],[0.8522,0.7189,"bf"]],"gladiator":[[0.5564,0.5073,"wf"],[0.2398,0.5099,"wr"],[0.239,0.555,"wr"],[0.5632,0.562,"wf"],[0.364,0.6474,"side"],[0.7597,0.652,"gr"],[0.3814,0.6512,"side"],[0.7214,0.6515,"gr"],[0.7305,0.6902,"bf"]],"ram1500":[[0.2194,0.5219,"wr"],[0.6079,0.5334,"wf"],[0.2249,0.5644,"wr"],[0.6083,0.5779,"wf"],[0.8398,0.6226,"gr"],[0.7815,0.6282,"gr"],[0.3511,0.6695,"side"],[0.5058,0.6832,"side"],[0.8222,0.6982,"bf"],[0.7547,0.7059,"bf"]],"ram2500":[[0.2047,0.5206,"wr"],[0.5756,0.5261,"wf"],[0.2152,0.5693,"wr"],[0.6081,0.5731,"wf"],[0.5859,0.5799,"wf"],[0.8254,0.6322,"gr"],[0.7732,0.6326,"gr"],[0.3611,0.6616,"side"],[0.4862,0.6738,"side"],[0.7783,0.6862,"bf"]],"sierra1500":[[0.2278,0.5336,"wr"],[0.5533,0.5397,"wf"],[0.784,0.5597,"gr"],[0.7197,0.5615,"gr"],[0.2301,0.5759,"wr"],[0.5581,0.5862,"wf"],[0.3361,0.6768,"side"],[0.4005,0.6841,"side"],[0.4714,0.6911,"side"],[0.7746,0.7115,"bf"],[0.6912,0.7186,"bf"]],"sierra2500":[[0.2078,0.5266,"wr"],[0.5626,0.5366,"wf"],[0.801,0.5516,"gr"],[0.8155,0.5493,"gr"],[0.7229,0.5542,"gr"],[0.3468,0.6597,"side"],[0.4826,0.6737,"side"],[0.7759,0.7022,"bf"],[0.7056,0.7108,"bf"]],"sierra3500":[[0.1884,0.5422,"wr"],[0.6603,0.5549,"wf"],[0.194,0.5861,"wr"],[0.6631,0.6051,"wf"],[0.3731,0.6969,"side"],[0.8516,0.7107,"bf"],[0.522,0.7122,"side"],[0.8036,0.7172,"bf"]],"silverado1500":[[0.1997,0.528,"wr"],[0.6213,0.5361,"wf"],[0.848,0.556,"gr"],[0.8426,0.5899,"gr"],[0.6505,0.5941,"wf"],[0.6295,0.5979,"wf"],[0.3393,0.6869,"side"],[0.4282,0.6954,"side"],[0.5238,0.7048,"side"],[0.8598,0.7081,"bf"],[0.7471,0.7238,"bf"],[0.8431,0.725,"bf"],[0.7327,0.7402,"bf"]],"silverado2500":[[0.218,0.5287,"wr"],[0.6321,0.5332,"wf"],[0.2219,0.5755,"wr"],[0.633,0.5905,"wf"],[0.8559,0.6522,"gr"],[0.8031,0.656,"gr"],[0.3623,0.6811,"side"],[0.447,0.6889,"side"],[0.524,0.6958,"side"]],"silverado3500":[[0.1946,0.5498,"wr"],[0.6468,0.5648,"wf"],[0.1971,0.5961,"wr"],[0.6485,0.6138,"wf"],[0.6758,0.6267,"wf"],[0.3974,0.6853,"side"],[0.5037,0.6951,"side"],[0.8396,0.7091,"bf"],[0.7587,0.7213,"bf"]],"tacoma":[[0.1966,0.522,"wr"],[0.5747,0.5273,"wf"],[0.2009,0.5727,"wr"],[0.8569,0.6079,"gr"],[0.7716,0.6128,"gr"],[0.3275,0.6723,"side"],[0.485,0.6833,"side"],[0.8254,0.6985,"bf"],[0.7195,0.7095,"bf"]],"tundra":[[0.2166,0.5357,"wr"],[0.6338,0.5452,"wf"],[0.2151,0.5822,"wr"],[0.6347,0.5919,"wf"],[0.8673,0.6145,"gr"],[0.7932,0.62,"gr"],[0.3552,0.6774,"side"],[0.4334,0.6831,"side"],[0.5179,0.6894,"side"]],"wrangler":[[0.5695,0.5246,"wf"],[0.2343,0.5288,"wr"],[0.2379,0.5736,"wr"],[0.7739,0.6655,"bf"],[0.7343,0.669,"bf"],[0.3473,0.6692,"side"]]};
// side shots: where the bumper pods actually sit in each "on" photo (null = use the measured layout)
const BUMP = {"f150":{"rb":[0.1291,0.641],"fb":null},"f250":{"rb":[0.1595,0.6484],"fb":null},"f350":{"rb":[0.1039,0.6483],"fb":[0.8868,0.6744]},"gladiator":{"rb":[0.1462,0.6293],"fb":[0.8701,0.6379]},"ram1500":{"rb":[0.1381,0.6528],"fb":[0.8691,0.6808]},"ram2500":{"rb":[0.1123,0.6471],"fb":null},"sierra1500":{"rb":[0.1266,0.6722],"fb":null},"sierra2500":{"rb":[0.1524,0.6636],"fb":null},"sierra3500":{"rb":null,"fb":null},"silverado1500":{"rb":[0.1239,0.6757],"fb":null},"silverado2500":{"rb":null,"fb":null},"silverado3500":{"rb":[0.1117,0.6714],"fb":null},"tacoma":{"rb":null,"fb":[0.8675,0.6932]},"tundra":{"rb":[0.1509,0.6728],"fb":[0.8649,0.6835]},"wrangler":{"rb":null,"fb":null}};
const IMG_A = 16 / 9, MAXL = 40;

const P = (() => {
  const cv = $('#pc'), wrap = cv.parentElement, marks = $('#pmarks');
  const api = { build() {}, highlight() {}, resize() {} };
  const gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
  if (!gl) { wrap.classList.add('nogl'); return api; }

  const vs = `attribute vec2 p; varying vec2 vPx; uniform vec2 uView;
    void main(){ vPx = (p * 0.5 + 0.5) * uView; vPx.y = uView.y - vPx.y; gl_Position = vec4(p, 0., 1.); }`;
  const fs = `precision highp float; varying vec2 vPx;
    uniform sampler2D uOff, uOn, uWl; uniform float uWheel, uColor; uniform vec3 uTint; uniform vec4 uXf; uniform vec4 uL[${MAXL}]; uniform int uN;
    uniform float uAsp, uMaster; uniform vec3 uBg;
    void main(){
      vec2 uv = (vPx - uXf.zw) / uXf.xy;
      vec2 e = min(uv, 1. - uv);
      float edge = smoothstep(0.0, 0.035, min(e.x * 1.6, e.y));
      if (edge <= 0.) { gl_FragColor = vec4(uBg, 1.); return; }
      vec3 a = texture2D(uOff, uv).rgb, b = texture2D(uOn, uv).rgb;
      vec3 d = max(b - a, 0.);
      float m = smoothstep(0.015, 0.06, max(d.r, max(d.g, d.b)));
      float sg = 0., sw = 0., syn = 0.;
      for (int i = 0; i < ${MAXL}; i++) { if (i >= uN) break; vec4 L = uL[i];
        float dx = (uv.x - L.x) * uAsp, dy = uv.y - L.y;
        dy *= dy > 0. ? 0.5 : 0.9;                        // floor reflections run down a little
        float g = pow(dx * dx + dy * dy + 0.005, -1.3);   // soft inverse-distance split, no hard seams
        sg += g * mix(0.45, 1., step(0.01, L.z)); sw += g * L.z;   // unlit spots pull less, so lit areas stay bright and edges fade
        if (L.w > 0.) { float px = (uv.x - L.x) * uAsp / 0.075, py = (uv.y - L.y - 0.045) / (uv.y > L.y + 0.045 ? 0.05 : 0.018);
          syn += L.w * L.z * exp(-(px * px + py * py)); } }
      float w = sg > 0. ? sw / sg : 0.;
      vec3 rock = d * m * w + vec3(.95, .97, 1.) * min(syn, 1.2) * .42 * smoothstep(.45, .6, uv.y);
      float l = dot(rock, vec3(.299, .587, .114));
      vec3 tinted = uTint * l * 1.4 + vec3(max(l - .55, 0.)) * .6;   // colored light, hot white core
      rock = mix(rock, tinted, uColor);
      vec3 wl = max(texture2D(uWl, uv).rgb - a, 0.);
      float mw = smoothstep(.02, .07, max(wl.r, max(wl.g, wl.b))) * step(.3, uv.y);
      vec3 c = a + (rock + wl * mw * uWheel) * uMaster;
      gl_FragColor = vec4(mix(uBg, c, edge), 1.);
    }`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(pr); gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n);
  const u = { view: U('uView'), xf: U('uXf'), L: U('uL'), n: U('uN'), asp: U('uAsp'), master: U('uMaster'), bg: U('uBg'), off: U('uOff'), on: U('uOn'), wl: U('uWl'), wheel: U('uWheel'), color: U('uColor'), tint: U('uTint') };
  gl.uniform1i(u.off, 0); gl.uniform1i(u.on, 1); gl.uniform1i(u.wl, 2); gl.uniform3f(u.bg, 7 / 255, 8 / 255, 11 / 255);
  const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const T0 = tex(), T1 = tex(), T2 = tex();
  let wlKey = '', wheelV = 0, colorV = 0; const tintV = [1, 1, 1];

  let key = '', loaded = false, xf = [1, 1, 0, 0], W = 1, H = 1, dpr = 1;
  let lights = [];            // { x, y, w (target), v (current), t0, i (PODS index or -1), zone }
  let master = 0, masterTo = 1, hotI = -1, dirty = true;
  const cache = {};
  const load = src => cache[src] || (cache[src] = new Promise((res, rej) => { const im = new Image(); im.decoding = 'async';
    im.onload = () => res(im); im.onerror = rej; im.src = src; }));

  // inches along the truck -> photo position (front of the truck is on the right)
  function placer(t) { const c = CAL[t.ph], span = c.frontAx - c.rearAx;
    const X = xin => c.frontAx - (xin - t.fo) / t.WB * span;
    return { c, X, front: X(0), rear: X(t.L) }; }
  function zoneY(c, zone) {
    if (/wheel well/.test(zone)) return c.wellY;
    if (zone === 'Side') return c.rockY;
    if (zone === 'Middle') return c.rockY + 0.004;
    if (zone === 'Grille') return c.rockY - 0.045;
    return c.rockY - 0.012;                           // bumpers
  }
  // the near (driver) side is what the camera sees; center lights show as glow under the truck
  const seen = p => p.y <= 0 || p.zone === 'Middle';

  function setLightsQ(t, newTruck) {
    const c = { side: st.cfg.side.length, bump: st.cfg.bf.length, grille: st.cfg.gr.length }, sp = Q34[t.ph], t0 = performance.now();
    const keep = new Map(); lights.forEach(L => keep.set(L.k, L));
    const hasBf = sp.some(s => s[2] === 'bf'); let si = 0;
    lights = sp.map(([x, y, z], j) => { if (z === 'gr') y += 0.1;
      let on = z === 'wr' || z === 'wf';
      if (z === 'side') { on = c.side >= 4 || (c.side > 0 && si % 2 === 0); si++; }
      if (z === 'bf') on = c.bump > 0;
      if (z === 'gr') on = c.grille > 0 || (!hasBf && c.bump > 0);
      const k = 'q' + j, old = newTruck ? null : keep.get(k);
      // more lights in an area = that area burns brighter, since the photo only has fixed spots
      const amt = z === 'bf' ? .7 + .2 * c.bump : z === 'gr' ? .6 + .2 * c.grille : z === 'side' ? .75 + .08 * c.side : 1;
      return { k, syn: z === 'bf' || z === 'gr' ? 1 : 0, x, y, w: on ? amt : 0, v: old ? old.v : 0, t0: old ? 0 : t0 + j * 60, i: -1, zone: z };
    });
    dirty = true;
  }
  function setLights(t, newTruck) {
    if (st.angle === 'q34') return setLightsQ(t, newTruck);
    const pl = placer(t), all = layout(t, FULL), now = PODS, t0 = performance.now();
    const keep = new Map(); lights.forEach(L => keep.set(L.k, L));
    const next = [];
    now.forEach((p, i) => { if (!seen(p)) return;
      const k = p.zone + '|' + Math.round(p.x / 6); const old = newTruck ? null : keep.get(k);
      const bp = p.zone === 'Rear bumper' ? BUMP[t.ph].rb : p.zone === 'Front bumper' ? BUMP[t.ph].fb : null;
      next.push({ k, syn: /bumper/.test(p.zone) ? 1 : 0, x: bp ? bp[0] : pl.X(p.x), y: bp ? bp[1] : zoneY(pl.c, p.zone), w: p.zone === 'Middle' ? 0.8 : /bumper/.test(p.zone) ? .7 + .2 * now.filter(q => q.zone === p.zone).length : 1, v: old ? old.v : 0, t0: old ? 0 : t0 + next.length * 55, i, zone: p.zone }); });
    // dark anchors: every place a light could go, so unused light in the "on" photo stays off
    const used = new Set(now.map(p => p.zone));
    all.forEach(p => { if (!seen(p) || used.has(p.zone)) return; const x = pl.X(p.x), y = zoneY(pl.c, p.zone);
      if (next.some(L => Math.hypot((L.x - x) * IMG_A, L.y - y) < 0.03)) return;
      const k = 'a|' + p.zone + '|' + Math.round(p.x / 6); const old = newTruck ? null : keep.get(k);
      next.push({ k, x, y, w: 0, v: old ? old.v : 0, t0: 0, i: -1, zone: p.zone }); });
    lights = next.slice(0, MAXL); dirty = true;
  }

  function fit(t) {
    if (st.angle === 'q34') { const narrow = W < 640, dw = W * (narrow ? 1.18 : 1.04), dh = dw / IMG_A;
      xf = [dw * dpr, dh * dpr, (W / 2 - 0.52 * dw) * dpr, (H * 0.5 - 0.53 * dh) * dpr]; dirty = true; placeMarks(); return; }
    const pl = placer(t), tw = pl.front - pl.rear, cx = (pl.front + pl.rear) / 2;
    const narrow = W < 640;
    const dw = W * (narrow ? 0.97 : 0.9) / tw;
    const dh = dw / IMG_A, cy = pl.c.wellY + 0.07;
    let ox = W / 2 - cx * dw, oy = H * 0.54 - cy * dh;
    xf = [dw * dpr, dh * dpr, ox * dpr, oy * dpr]; dirty = true; placeMarks();
  }

  api.resize = () => { const r = wrap.getBoundingClientRect(); if (!r.width) return;
    dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); gl.viewport(0, 0, cv.width, cv.height);
    if (st.truck) fit(st.truck); dirty = true; };
  new ResizeObserver(api.resize).observe(wrap);

  api.build = async newTruck => {
    const t = st.truck, k = t.ph;
    const ang = st.angle, kk = k + ang;
    if (kk !== key) { wrap.classList.add('loading'); const want = kk;
      const [a, b] = await Promise.all([load(`photos/${k}-${ang}-off.webp`), load(`photos/${k}-${ang}-on.webp`)]);
      if (st.truck.ph + st.angle !== want) return;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, a);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, b);
      key = kk; loaded = true; wrap.classList.remove('loading'); lights = []; newTruck = true;
      // warm the next likely picks so switching trucks is instant
      TRUCKS.filter(x => x.make === t.make && x !== t).forEach(x => { load(`photos/${x.ph}-${ang}-off.webp`); load(`photos/${x.ph}-${ang}-on.webp`); });
      const other = ang === 'q34' ? 'side' : 'q34'; load(`photos/${k}-${other}-off.webp`); load(`photos/${k}-${other}-on.webp`);
    }
    api.resize(); setLights(t, newTruck); placeMarks(); loadWheel();
  };

  async function loadWheel() {
    const kk = st.truck.ph + st.angle; if (!st.wheel || wlKey === kk) return;
    const im = await load(`photos/${st.truck.ph}-${st.angle}-wheel.webp`).catch(() => null);
    if (!im || st.truck.ph + st.angle !== kk) return;
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, T2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
    wlKey = kk; dirty = true;
  }
  api.wheel = () => { loadWheel(); dirty = true; };
  api.zone = () => { dirty = true; };
  api.angle = a => { const b = document.querySelector(`#angles [data-a="${a}"]`); if (b) b.click(); };
  api.highlight = i => { hotI = i; dirty = true; placeMarks(); };

  // numbered markers for the lights the camera can see
  function placeMarks() {
    if (!loaded) { marks.innerHTML = ''; return; }
    const sx = xf[0] / dpr, sy = xf[1] / dpr, ox = xf[2] / dpr, oy = xf[3] / dpr;
    let hp = hotI >= 0 ? PODS[hotI] : null, target = -1;
    if (hp) { // a passenger-side light points at its mirror on the near side
      let best = 1e9; lights.forEach((L, j) => { if (L.i < 0) return; const q = PODS[L.i]; if (q.zone !== hp.zone) return;
        const d = Math.abs(q.x - hp.x); if (d < best) { best = d; target = j; } }); }
    marks.innerHTML = lights.map((L, j) => L.i < 0 ? '' :
      `<span class="pm${j === target ? ' on' : ''}" style="left:${(ox + L.x * sx).toFixed(1)}px;top:${(oy + L.y * sy).toFixed(1)}px" data-i="${L.i}">${L.i + 1}</span>`).join('');
  }

  // hover the photo: nearest visible light
  cv.addEventListener('pointermove', e => { if (!loaded) return; const r = cv.getBoundingClientRect();
    const sx = xf[0] / dpr, sy = xf[1] / dpr, ox = xf[2] / dpr, oy = xf[3] / dpr;
    const ux = (e.clientX - r.left - ox) / sx, uy = (e.clientY - r.top - oy) / sy;
    let best = 0.045, bi = -1; lights.forEach(L => { if (L.i < 0) return; const d = Math.hypot((L.x - ux) * IMG_A, L.y - uy); if (d < best) { best = d; bi = L.i; } });
    if (bi !== st.hot) { $('#tip').dataset.from = 'photo'; const R = $('.right').getBoundingClientRect(); hot(bi, e.clientX - R.left, e.clientY - R.top); }
  });
  cv.addEventListener('pointerleave', () => hot(-1));

  $('#lightsBtn').onclick = () => { st.on = !st.on; masterTo = st.on ? 1 : 0;
    $('#lightsBtn').setAttribute('aria-pressed', st.on); $$('#map .t-glow, #map .t-rim').forEach(g => g.classList.toggle('off', !st.on)); $('#lightsBtn').textContent = st.on ? 'Lights On' : 'Lights Off';
    if (st.on) { const t0 = performance.now(); lights.forEach((L, j) => { L.v = 0; L.t0 = t0 + j * 55; }); } };

  document.querySelectorAll('#angles button').forEach(b => b.onclick = () => { if (st.angle === b.dataset.a) return; st.angle = b.dataset.a;
    document.querySelectorAll('#angles button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    $('#pnote').hidden = st.angle !== 'side'; hot(-1); api.build(true); });
  const L4 = new Float32Array(MAXL * 4);
  (function loop(now) {
    requestAnimationFrame(loop);
    if (!loaded || st.view !== 'photo') return;
    master += (masterTo - master) * 0.12; if (Math.abs(masterTo - master) > 0.002) dirty = true;
    lights.forEach(L => { let to = L.w; if (now < L.t0) to = 0;
      else if (L.w && now - L.t0 < 160) to = L.w * (Math.sin((now - L.t0) * 0.09) > -0.2 ? 1 : 0.15); // quick strike flicker
      if (hotI >= 0 && L.i >= 0) to *= (PODS[L.i] && L.i === hotI) || (L.i >= 0 && markOn(L)) ? 1.35 : 0.4;
      if (st.zone) to *= ZG(L.zone) === st.zone ? 1.2 : 0.07;
      const nv = L.v + (to - L.v) * 0.22; if (Math.abs(nv - L.v) > 0.001) dirty = true; L.v = nv; });
    const wt = st.wheel && wlKey === key ? (st.wheel === 10 ? 1 : 0.62) * (st.zone && !/wells|wheel/.test(st.zone) ? 0.06 : 1) : 0;
    if (Math.abs(wt - wheelV) > 0.002) { wheelV += (wt - wheelV) * 0.12; dirty = true; }
    const ct = st.style !== 'white' && (st.both || st.tint.some(v => v < 0.99)) ? 1 : 0; if (Math.abs(ct - colorV) > 0.002) { colorV += (ct - colorV) * 0.15; dirty = true; }
    const AMB = [1, .5, .06], sw = st.both ? (Math.sin(now / 900) > 0 ? AMB : [1, 1, 1]) : st.tint;
    for (let k = 0; k < 3; k++) { const tv = sw[k]; if (Math.abs(tv - tintV[k]) > 0.002) { tintV[k] += (tv - tintV[k]) * (st.both ? 0.06 : 0.15); dirty = true; } }
    if (!dirty) return; dirty = false;
    L4.fill(0); lights.forEach((L, j) => { L4[j * 4] = L.x; L4[j * 4 + 1] = L.y; L4[j * 4 + 2] = L.v; L4[j * 4 + 3] = L.syn || 0; });
    gl.uniform2f(u.view, cv.width, cv.height); gl.uniform4f(u.xf, ...xf); gl.uniform4fv(u.L, L4);
    gl.uniform1i(u.n, lights.length); gl.uniform1f(u.asp, IMG_A); gl.uniform1f(u.master, master); gl.uniform1f(u.wheel, wheelV); gl.uniform1f(u.color, colorV); gl.uniform3f(u.tint, ...tintV);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  })(0);
  function markOn(L) { const el = marks.querySelector('.pm.on'); return el && +el.dataset.i === L.i; }

  api.resize();
  window.__kb = { wheelV: () => wheelV, lights: () => lights, master: () => master, loaded: () => loaded, xf: () => xf };
  return api;
})();

st.cfg = presetCfg(st.n); st.base = st.n; syncSeg();
$('#layReset').onclick = () => setCount(st.base || 16);
fitMakes();
