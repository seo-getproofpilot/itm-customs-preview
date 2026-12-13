/* ITM Customs, vehicle specific rock light kits (concept demo)
   Layout rules are Isaac's own count guides (the count photos on itmcustoms.com).
   Truck dimensions are approximate published specs, in inches. Wire runs follow the frame rails
   from the control module behind the grille; every run gets 18" of slack for the drop and the plug. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

/* ---------------- data ---------------- */
// L overall length, WB wheelbase, W body width, Wr rear width (duallys), fo front overhang, bed length, tire diameter
const TRUCKS = [
  { make: 'Chevrolet', model: 'Silverado 1500', cab: 'Crew Cab, 5\'8" bed', y: [2019, 2026], L: 231.7, WB: 147.4, W: 81.2, fo: 39, bed: 69.9, tire: 33 },
  { make: 'Chevrolet', model: 'Silverado 2500HD', cab: 'Crew Cab, 6\'9" bed', y: [2020, 2026], L: 250.0, WB: 158.9, W: 81.9, fo: 41, bed: 81.9, tire: 34 },
  { make: 'Chevrolet', model: 'Silverado 3500HD Dually', cab: 'Crew Cab, 8\' bed, DRW', y: [2020, 2026], L: 266.4, WB: 172.0, W: 81.9, Wr: 96.8, fo: 41, bed: 97.8, tire: 33, drw: 1 },
  { make: 'GMC', model: 'Sierra 1500', cab: 'Crew Cab, 5\'8" bed', y: [2019, 2026], L: 231.9, WB: 147.4, W: 81.2, fo: 39, bed: 69.9, tire: 33 },
  { make: 'GMC', model: 'Sierra 2500HD', cab: 'Crew Cab, 6\'9" bed', y: [2020, 2026], L: 250.0, WB: 158.9, W: 81.9, fo: 41, bed: 81.9, tire: 34 },
  { make: 'GMC', model: 'Sierra 3500HD Dually', cab: 'Crew Cab, 8\' bed, DRW', y: [2020, 2026], L: 266.4, WB: 172.0, W: 81.9, Wr: 96.8, fo: 41, bed: 97.8, tire: 33, drw: 1 },
  { make: 'Ford', model: 'F-150', cab: 'SuperCrew, 5.5\' bed', y: [2021, 2026], L: 231.7, WB: 145.4, W: 79.9, fo: 40, bed: 67.1, tire: 33 },
  { make: 'Ford', model: 'F-250 Super Duty', cab: 'Crew Cab, 6.75\' bed', y: [2017, 2026], L: 250.0, WB: 159.8, W: 80.0, fo: 41, bed: 81.9, tire: 35 },
  { make: 'Ford', model: 'F-350 Dually', cab: 'Crew Cab, 8\' bed, DRW', y: [2017, 2026], L: 266.2, WB: 176.0, W: 80.0, Wr: 96.0, fo: 41, bed: 98.0, tire: 33, drw: 1 },
  { make: 'Ram', model: '1500', cab: 'Crew Cab, 5\'7" bed', y: [2019, 2026], L: 232.9, WB: 144.5, W: 82.1, fo: 40, bed: 67.4, tire: 33 },
  { make: 'Ram', model: '2500', cab: 'Crew Cab, 6\'4" bed', y: [2019, 2026], L: 238.8, WB: 149.5, W: 83.5, fo: 41, bed: 76.3, tire: 35 },
  { make: 'Toyota', model: 'Tundra', cab: 'CrewMax, 5.5\' bed', y: [2022, 2026], L: 233.6, WB: 145.7, W: 80.2, fo: 40, bed: 66.7, tire: 33 },
  { make: 'Toyota', model: 'Tacoma', cab: 'Double Cab, 5\' bed', y: [2024, 2026], L: 213.0, WB: 131.9, W: 75.2, fo: 35, bed: 60.3, tire: 32 },
  { make: 'Jeep', model: 'Gladiator', cab: 'Crew Cab, 5\' bed', y: [2020, 2026], L: 218.0, WB: 137.3, W: 73.8, fo: 33, bed: 60.3, tire: 35 },
  { make: 'Jeep', model: 'Wrangler Unlimited', cab: '4-door', y: [2018, 2026], L: 188.4, WB: 118.4, W: 73.8, fo: 30, bed: 0, tire: 35 },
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

/* ---------------- state ---------------- */
const st = { truck: TRUCKS[3], year: 2022, n: 16, color: '#0c0d10', on: true, hot: -1, view: '3d' };

/* ---------------- geometry of a truck (inches, x from front bumper, y across: driver side negative) ---------------- */
function geo(t) {
  const fa = t.fo, ra = t.fo + t.WB, Wr = t.Wr || t.W;
  const cabEnd = t.bed ? t.L - t.bed - 7 : t.L - 4;
  const ws = Math.max(fa + 22, cabEnd - (t.bed ? 92 : 120));          // windshield base
  const tr = t.tire / 2;
  return { fa, ra, Wr, cabEnd, ws, tr, mod: { x: t.fo + 14, y: 0 } };
}

function layout(t) {
  const g = geo(t), c = COUNTS[st.n], P = [];
  const add = (x, y, zone, place) => P.push({ x, y, zone, place });
  const wy = t.W / 2 - 13, wyr = g.Wr / 2 - (t.drw ? 26 : 13);
  // wheel wells: front and back edge of each well
  if (c.ww) for (const [ax, nm, yy] of [[g.fa, 'Front', wy], [g.ra, 'Rear', wyr]]) for (const s of [-1, 1]) {
    add(ax - g.tr * 0.72, s * yy, `${nm} wheel well`, `${s < 0 ? 'Driver' : 'Passenger'}, front edge`);
    add(ax + g.tr * 0.72, s * yy, `${nm} wheel well`, `${s < 0 ? 'Driver' : 'Passenger'}, back edge`);
  }
  // sides: spread along the rockers between the wells
  if (c.side) { const a = g.fa + g.tr + 14, b = g.ra - g.tr - 14;
    for (const s of [-1, 1]) for (let i = 0; i < c.side; i++) {
      const x = c.side === 1 ? (a + b) / 2 : a + (b - a) * i / (c.side - 1);
      add(x, s * (t.W / 2 - 9), 'Side', `${s < 0 ? 'Driver' : 'Passenger'} side, ${i + 1} of ${c.side}`);
    } }
  // bumpers
  if (c.bump) for (const [x, nm] of [[3, 'Front bumper'], [t.L - 4, 'Rear bumper']]) for (let i = 0; i < c.bump; i++) {
    const span = (nm[0] === 'R' ? g.Wr : t.W) - 34, y = c.bump === 1 ? 0 : -span / 2 + span * i / (c.bump - 1);
    add(x, y, nm, c.bump === 3 ? ['Driver end', 'Center', 'Passenger end'][i] : (i ? 'Passenger end' : 'Driver end'));
  }
  if (c.grille) for (const s of [-1, 1]) add(14, s * 13, 'Grille', s < 0 ? 'Driver side' : 'Passenger side');
  if (c.mid) { const a = g.fa + 26, b = g.ra - 20;
    for (let i = 0; i < c.mid; i++) add(a + (b - a) * i / (c.mid - 1), 0, 'Middle', `${i + 1} of ${c.mid}, front to back`); }
  // wire: module -> nearest frame rail -> along the rail -> out to the light
  for (const p of P) {
    const m = g.mod, rail = p.y < 0 ? -RAIL : RAIL;
    const pts = p.zone === 'Middle' ? [[m.x, m.y], [p.x, p.y]] : [[m.x, m.y], [m.x, rail], [p.x, rail], [p.x, p.y]];
    let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    p.path = pts; p.ft = Math.max(3, Math.ceil((len + SLACK_IN) / 12));
  }
  return P;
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
function setCount(n) {
  st.n = n; $$('#seg button').forEach(b => { const on = +b.dataset.n === n; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  render(false);
}

let PODS = [];
function render(newTruck) {
  const t = st.truck; PODS = layout(t); st.hot = -1;
  $('#spec').innerHTML = `<b>${st.year} ${t.make} ${t.model}</b>, ${t.cab}. ${t.WB}" wheelbase, ${Math.round(t.L)}" long${t.drw ? ', dually rear' : ''}.`;
  $('#where').textContent = `${st.n} lights: ${COUNTS[st.n].txt}.`;
  const cut = PODS.reduce((a, p) => a + p.ft, 0), stock = PODS.length * STOCK_FT, long = PODS.filter(p => p.ft > STOCK_FT).length;
  $('#wStock').textContent = stock + ' ft'; $('#wCut').textContent = cut + ' ft'; $('#wSaved').textContent = Math.max(0, stock - cut) + ' ft';
  $('#longNote').textContent = long ? `${long} of these runs are longer than the stock 17 ft lead, so they're built to reach with no extension.` : '';
  const packs = Math.ceil(st.n / 4);
  $('#price').innerHTML = `${st.n} lights = ${packs} packs of 84-chip, <b>$${packs * PACK_PRICE}</b> + fitted harness (ITM to set)`;
  $('#bookKit').href = `../book/?book=1&count=${st.n}`;
  $('#cutList').innerHTML = PODS.map((p, i) => `<li data-i="${i}"><span class="n">${i + 1}</span><span class="w">${p.zone}<small>${p.place}</small></span><span class="ft">${p.ft} ft${p.ft > STOCK_FT ? '<small class="up">Made to reach</small>' : `<small>${STOCK_FT} ft</small>`}</span></li>`).join('');
  $('#realImg').src = `img/count-${st.n}-lights.webp`; $('#realImg').alt = `Truck lit by ${st.n} ITM rock lights`;
  $('#realTxt').textContent = `${COUNTS[st.n].txt}. This is a real ITM install at ${st.n} lights, the same layout the builder above draws on your truck.`;
  drawMap();
  if (T.ready) T.build(newTruck);
}

/* hover sync between the list, the map and the 3D pods */
function hot(i, x, y) {
  st.hot = i;
  $$('#cutList li').forEach(li => li.classList.toggle('hot', +li.dataset.i === i));
  $$('#map .m-pod').forEach(el => el.classList.toggle('hot', +el.dataset.i === i));
  $$('#map .m-wire').forEach(el => { el.classList.toggle('hot', +el.dataset.i === i); el.classList.toggle('dim', i >= 0 && +el.dataset.i !== i); });
  const tip = $('#tip');
  if (i < 0 || x == null) { tip.hidden = true; } else {
    const p = PODS[i]; tip.innerHTML = `<b>Light ${i + 1} · ${p.ft} ft lead</b>${p.zone}, ${p.place.toLowerCase()}`;
    tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.hidden = false;
  }
  if (T.ready) T.highlight(i);
}
$('#cutList').addEventListener('pointerover', e => { const li = e.target.closest('li'); if (li) hot(+li.dataset.i); });
$('#cutList').addEventListener('pointerleave', () => hot(-1));

/* ---------------- 2D layout (top down, Isaac's diagram) ---------------- */
const SVGNS = 'http://www.w3.org/2000/svg';
function drawMap() {
  const svg = $('#map'), t = st.truck, g = geo(t), box = svg.getBoundingClientRect();
  const vert = box.width && box.height > box.width * 1.05;                 // phones: front of the truck down, like Isaac's drawing
  const padL = 34, padW = 52, maxW = Math.max(t.W, g.Wr) + 20;
  const P = vert ? (x, y) => [-y, t.L - x] : (x, y) => [t.L - x, y];     // landscape: front to the right
  const vb = vert ? [-maxW / 2 - padW / 2, -padL, maxW + padW, t.L + padL * 2.3] : [-padL, -maxW / 2 - padW, t.L + padL * 2, maxW + padW * 2.2];
  svg.setAttribute('viewBox', vb.join(' '));
  const pt = ps => ps.map(p => P(...p).map(v => v.toFixed(1)).join(',')).join(' ');
  const el = (tag, a, parent = svg) => { const e = document.createElementNS(SVGNS, tag); for (const k in a) e.setAttribute(k, a[k]); parent.appendChild(e); return e; };
  svg.innerHTML = `<defs><radialGradient id="pool"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".45" stop-color="#cfe9ff" stop-opacity=".12"/><stop offset="1" stop-color="#cfe9ff" stop-opacity="0"/></radialGradient>
    <filter id="glow" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="2.4"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
  const W2 = t.W / 2, R2 = g.Wr / 2;
  // light pools on the ground
  const gp = el('g', {});
  PODS.forEach(p => { const [sx, sy] = P(p.x, p.y); el('circle', { cx: sx, cy: sy, r: 26, fill: 'url(#pool)', class: 'pop' }, gp); });
  // tires
  const tires = [], tire = (ax, yIn, yOut) => tires.push(el('rect', (() => { const [a, b] = [P(ax - g.tr, yIn), P(ax + g.tr, yOut)];
    return { x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), width: Math.abs(a[0] - b[0]), height: Math.abs(a[1] - b[1]), rx: 4, class: 'm-tire' }; })()));
  for (const s of [-1, 1]) {
    tire(g.fa, s * (W2 - 11), s * (W2 + 1.5));
    if (t.drw) { tire(g.ra, s * (R2 - 25), s * (R2 - 14)); tire(g.ra, s * (R2 - 12.5), s * (R2 - 1)); }
    else tire(g.ra, s * (W2 - 11), s * (W2 + 1.5));
  }
  // frame rails
  for (const s of [-1, 1]) el('polyline', { points: pt([[10, s * RAIL], [t.L - 10, s * RAIL]]), class: 'm-rail' });
  // body outline (chamfered nose, wider bed on duallys)
  const fr = t.drw ? g.cabEnd + 2 : null;
  const body = [[10, -W2 + 9], [2, -W2 + 22], [2, W2 - 22], [10, W2 - 9], [g.ws - 10, W2],
    ...(t.drw ? [[fr, W2], [fr + 6, R2], [t.L - 2, R2], [t.L, R2 - 3], [t.L, -R2 + 3], [t.L - 2, -R2], [fr + 6, -R2], [fr, -W2]]
              : [[t.L - 2, W2], [t.L, W2 - 3], [t.L, -W2 + 3], [t.L - 2, -W2]]), [g.ws - 10, -W2]];
  el('polygon', { points: pt(body), class: 'm-body' });
  // hood lines, windshield, roof, rear glass
  for (const s of [-1, 1]) el('polyline', { points: pt([[12, s * (W2 - 20)], [g.ws - 2, s * (W2 - 12)]]), class: 'm-line' });
  el('polygon', { points: pt([[g.ws, -(W2 - 7)], [g.ws, W2 - 7], [g.ws + 20, W2 - 10], [g.ws + 20, -(W2 - 10)]]), class: 'm-glass' });
  el('polygon', { points: pt([[g.ws + 24, -(W2 - 10)], [g.ws + 24, W2 - 10], [g.cabEnd - 9, W2 - 10], [g.cabEnd - 9, -(W2 - 10)]]), class: 'm-line' });
  el('polygon', { points: pt([[g.cabEnd - 7, -(W2 - 10)], [g.cabEnd - 7, W2 - 10], [g.cabEnd - 2, W2 - 11], [g.cabEnd - 2, -(W2 - 11)]]), class: 'm-glass' });
  for (const s of [-1, 1]) el('polygon', { points: pt([[g.ws + 3, s * W2], [g.ws + 3, s * (W2 + 8)], [g.ws + 12, s * (W2 + 8)], [g.ws + 12, s * W2]]), class: 'm-body' });
  if (t.bed) { const bw = (t.drw ? R2 : W2) - 6;
    el('polygon', { points: pt([[g.cabEnd + 4, -bw], [g.cabEnd + 4, bw], [t.L - 5, bw], [t.L - 5, -bw]]), class: 'm-line' });
    for (let i = 1; i < 6; i++) { const x = g.cabEnd + 4 + (t.L - 9 - g.cabEnd) * i / 6; el('polyline', { points: pt([[x, -bw + 8], [x, bw - 8]]), class: 'm-line', opacity: .35 }); } }
  tires.forEach(e => svg.appendChild(e));
  // labels
  const lbl = (x, txt) => { const [sx, sy] = P(x, 0); el('text', { x: sx, y: sy, class: 'm-lbl' }).textContent = txt; };
  lbl((12 + g.ws) / 2, 'HOOD'); if (t.bed) lbl((g.cabEnd + t.L) / 2, 'BED');
  // wires
  const gw = el('g', {});
  PODS.forEach((p, i) => { const w = el('polyline', { points: pt(p.path), class: 'm-wire draw', 'data-i': i }, gw);
    const len = p.path.reduce((a, q, k) => k ? a + Math.hypot(q[0] - p.path[k - 1][0], q[1] - p.path[k - 1][1]) : 0, 0);
    w.style.setProperty('--len', len.toFixed(0)); w.style.animationDelay = (0.15 + i * 0.03) + 's'; });
  // module
  const [mx, my] = P(g.mod.x, g.mod.y); el('rect', { x: mx - 7, y: my - 5, width: 14, height: 10, rx: 2, class: 'm-mod' });
  // pods
  PODS.forEach((p, i) => { const [sx, sy] = P(p.x, p.y);
    const go = el('g', { class: 'm-pod', 'data-i': i, transform: `translate(${sx.toFixed(1)},${sy.toFixed(1)})`, tabindex: 0 });
    const gg = el('g', { class: 'pop' }, go); gg.style.animationDelay = (0.25 + i * 0.045) + 's';
    el("circle", { r: 5.6, class: "ring" }, gg); el("circle", { r: 4.1, class: 'core', filter: 'url(#glow)' }, gg);
    el('text', {}, gg).textContent = i + 1; });
  // dimensions: wheelbase
  const off = (t.drw ? R2 : W2) + 22, [a1, b1] = [P(g.fa, off), P(g.ra, off)];
  el('line', { x1: a1[0], y1: a1[1], x2: b1[0], y2: b1[1], class: 'm-dim' });
  for (const q of [a1, b1]) el('circle', { cx: q[0], cy: q[1], r: 2, fill: '#A1A8B4' });
  const [tx, ty] = P((g.fa + g.ra) / 2, off + (vert ? 0 : 12));
  const dt = el('text', { x: vert ? tx + 12 : tx, y: ty, class: 'm-dimtxt' }); dt.textContent = `${t.WB}" WHEELBASE`;
  if (vert) dt.setAttribute('transform', `rotate(-90 ${tx + 12} ${ty})`);
  const [fx, fy] = P(-14, 0); const ft = el('text', { x: fx, y: fy, class: 'm-lbl' }); ft.textContent = 'FRONT';
  if (!vert) ft.setAttribute('transform', `rotate(90 ${fx} ${fy})`);
}
$('#map').addEventListener('pointermove', e => {
  const g = e.target.closest('.m-pod'); const r = $('.stage').getBoundingClientRect();
  if (g) hot(+g.dataset.i, e.clientX - r.left, e.clientY - r.top); else if (st.hot >= 0) hot(-1);
});
$('#map').addEventListener('pointerleave', () => hot(-1));
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(drawMap, 120); });

/* tabs */
function view(v) { st.view = v;
  $('#tab3d').classList.toggle('on', v === '3d'); $('#tab3d').setAttribute('aria-selected', v === '3d');
  $('#tabMap').classList.toggle('on', v === 'map'); $('#tabMap').setAttribute('aria-selected', v === 'map');
  $('#v3d').classList.toggle('on', v === '3d'); $('#vMap').classList.toggle('on', v === 'map'); hot(-1);
  if (v === 'map') drawMap(); else T.resize();
}
$('#tab3d').onclick = () => view('3d'); $('#tabMap').onclick = () => view('map');
$('#addKit').onclick = () => { const t = $('#toast');
  t.textContent = `Demo: this would add ${st.n} lights with a harness cut for a ${st.year} ${st.truck.make} ${st.truck.model}.`;
  t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 3600); };

/* ---------------- 3D ---------------- */
const T = { ready: false };
(function init3d() {
  const cv = $('#cv');
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x06070a); scene.fog = new THREE.Fog(0x06070a, 60, 150);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const cam = new THREE.PerspectiveCamera(32, 1, 0.5, 400);
  const ctl = new OrbitControls(cam, cv); ctl.enableDamping = true; ctl.dampingFactor = 0.07; ctl.enablePan = false;
  ctl.minDistance = 22; ctl.maxDistance = 110; ctl.maxPolarAngle = Math.PI * 0.495; ctl.autoRotate = true; ctl.autoRotateSpeed = 0.55;
  ctl.addEventListener('start', () => { ctl.autoRotate = false; $('#hint').classList.add('gone'); });

  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.75, 0.55, 0.82); composer.addPass(bloom); composer.addPass(new OutputPass());

  // ground: wet-looking dark asphalt + faint ring grid
  const ground = new THREE.Mesh(new THREE.CircleGeometry(120, 96), new THREE.MeshStandardMaterial({ color: 0x08090c, roughness: 0.42, metalness: 0.25 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const ring = new THREE.Mesh(new THREE.RingGeometry(34, 34.15, 128), new THREE.MeshBasicMaterial({ color: 0x0f3a55, transparent: true, opacity: 0.6 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.01; scene.add(ring);

  scene.add(new THREE.HemisphereLight(0x5577aa, 0x050505, 0.18));
  const rim = new THREE.DirectionalLight(0x6fb6ff, 1.1); rim.position.set(-30, 40, -50); scene.add(rim);
  const key = new THREE.DirectionalLight(0xffffff, 0.32); key.position.set(40, 60, 30); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40 }); scene.add(key);

  // a soft white pool texture for the light on the ground
  const pc = document.createElement('canvas'); pc.width = pc.height = 256; const px = pc.getContext('2d');
  const gr = px.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(235,245,255,.55)'); gr.addColorStop(0.6, 'rgba(200,225,255,.14)'); gr.addColorStop(1, 'rgba(200,225,255,0)');
  px.fillStyle = gr; px.fillRect(0, 0, 256, 256); const poolTex = new THREE.CanvasTexture(pc);

  const S = 0.1;   // 1 unit = 10 inches
  let truck = null, pods = [], pools = [], plights = [], paintMats = [], tweenStart = 0;
  const M = {
    paint: () => new THREE.MeshPhysicalMaterial({ color: st.color, metalness: 0.55, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x0a0e14, metalness: 0.2, roughness: 0.05, clearcoat: 1 }),
    trim: new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.6, metalness: 0.3 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xdfe4ea, roughness: 0.15, metalness: 1 }),
    tire: new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.92 }),
    rim: new THREE.MeshStandardMaterial({ color: 0x2b2f36, roughness: 0.3, metalness: 0.9 }),
    frame: new THREE.MeshStandardMaterial({ color: 0x0a0b0d, roughness: 0.8 }),
    head: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 2.2 }),
    drl: new THREE.MeshStandardMaterial({ color: 0xffb23f, emissive: 0xffa020, emissiveIntensity: 1.6 }),
    tail: new THREE.MeshStandardMaterial({ color: 0x400000, emissive: 0xff1a1a, emissiveIntensity: 1.4 }),
    pod: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 3 }),
    podOff: new THREE.MeshStandardMaterial({ color: 0x222428, roughness: 0.4, metalness: 0.6 }),
  };
  const box = (w, h, d, m, r = 0.25, seg = 3) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, r), m); o.castShadow = true; return o; };
  const extrude = (shape, depth, m, bevel = 0.35) => { const gm = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 8 });
    gm.translate(0, 0, -depth / 2); const o = new THREE.Mesh(gm, m); o.castShadow = true; return o; };

  function wheel(t, r, w) {
    const g = new THREE.Group();
    const tg = new THREE.CylinderGeometry(r, r, w, 40, 1); tg.rotateX(Math.PI / 2);
    const tyre = new THREE.Mesh(tg, M.tire); tyre.castShadow = true; g.add(tyre);
    const sw = new THREE.TorusGeometry(r - w * 0.12, w * 0.16, 10, 40); for (const s of [-1, 1]) { const tor = new THREE.Mesh(sw, M.tire); tor.position.z = s * w * 0.42; g.add(tor); }
    const rg = new THREE.CylinderGeometry(r * 0.58, r * 0.58, w * 1.02, 32); rg.rotateX(Math.PI / 2); g.add(new THREE.Mesh(rg, M.rim));
    for (let i = 0; i < 6; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(r * 0.5, r * 0.1, w * 1.05), M.chrome); sp.rotation.z = i * Math.PI / 3; sp.position.set(Math.cos(i * Math.PI / 3) * r * 0.26, Math.sin(i * Math.PI / 3) * r * 0.26, 0); g.add(sp); }
    return g;
  }

  function makeTruck(t) {
    const g = geo(t), grp = new THREE.Group(); paintMats = [];
    const P = () => { const m = M.paint(); paintMats.push(m); return m; };
    const X = x => (t.L / 2 - x) * S;                         // front of the truck toward +X
    const W = t.W * S, Wr = g.Wr * S, r = g.tr * S, lift = r * 2 + 0.25;   // body sits above the tire tops: a lifted stance
    const beltY = lift + 2.9, roofY = lift + 5.6;
    // wheels
    const tw = 1.25, wz = (t.W / 2 - 5.5) * S;
    for (const s of [-1, 1]) {
      const f = wheel(t, r, tw); f.position.set(X(g.fa), r, s * wz); grp.add(f);
      if (t.drw) for (const k of [0.52, 1.82]) { const w2 = wheel(t, r, tw); w2.position.set(X(g.ra), r, s * (Wr / 2 - k)); grp.add(w2); }
      else { const b = wheel(t, r, tw); b.position.set(X(g.ra), r, s * wz); grp.add(b); }
    }
    // frame, axles, suspension blocks
    for (const s of [-1, 1]) { const rl = box((t.L - 30) * S, 0.7, 0.35, M.frame, 0.08); rl.position.set(0, lift - 0.55, s * RAIL * S); grp.add(rl); }
    for (const ax of [g.fa, g.ra]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, (t.drw && ax === g.ra ? g.Wr : t.W) * S - 1.2, 12), M.frame); a.rotation.x = Math.PI / 2; a.position.set(X(ax), r, 0); grp.add(a);
      for (const s of [-1, 1]) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, lift - r, 8), M.chrome); sp.position.set(X(ax), r + (lift - r) / 2, s * (RAIL - 3) * S); grp.add(sp); } }
    // lower body: front clip + cab (doors) at full width
    const front = box((g.cabEnd - 4) * S, beltY - lift, W, P(), 0.45); front.position.set(X((g.cabEnd + 4) / 2), (lift + beltY) / 2, 0); grp.add(front);
    // hood bulge
    const hood = box((g.ws - 8) * S, 0.5, W * 0.7, P(), 0.2); hood.position.set(X((g.ws + 8) / 2), beltY + 0.1, 0); grp.add(hood);
    // greenhouse: side profile extruded across the truck (sloped windshield)
    const sh = new THREE.Shape(); const x0 = X(g.ws), x1 = X(g.ws + 22), x2 = X(g.cabEnd - 5), x3 = X(g.cabEnd - 1);
    sh.moveTo(x0, beltY); sh.lineTo(x1, roofY - 0.2); sh.lineTo(x2, roofY - 0.2); sh.lineTo(x3, beltY); sh.lineTo(x0, beltY);
    const gh = extrude(sh, W - 1.4, M.glass, 0.3); grp.add(gh);
    const rsh = new THREE.Shape(); rsh.moveTo(x1 - 0.25, roofY - 0.45); rsh.lineTo(x2 + 0.1, roofY - 0.45); rsh.lineTo(x2 + 0.1, roofY); rsh.lineTo(x1 - 0.1, roofY); rsh.lineTo(x1 - 0.25, roofY - 0.45);
    const roof = extrude(rsh, W - 1.3, P(), 0.32); grp.add(roof);
    // pillars (B and C) so the glass reads as doors
    const bx = X(g.ws + 22 + (g.cabEnd - g.ws - 27) * 0.5);
    for (const px of [bx, X(g.cabEnd - 3)]) { const pl = box(0.42, roofY - beltY, W - 1.1, P(), 0.12); pl.position.set(px, (roofY + beltY) / 2, 0); grp.add(pl); }
    // mirrors
    for (const s of [-1, 1]) { const mi = box(0.9, 0.7, 0.9, P(), 0.15); mi.position.set(X(g.ws + 6), beltY + 0.6, s * (W / 2 + 0.5)); grp.add(mi); }
    // grille, headlights, amber marker
    const gril = box(0.3, beltY - lift - 0.6, W * 0.62, M.trim, 0.1); gril.position.set(X(0.5), (lift + beltY) / 2 + 0.15, 0); grp.add(gril);
    for (const s of [-1, 1]) { const hl = box(0.2, 0.32, W * 0.16, M.head, 0.08); hl.position.set(X(0.2), beltY - 0.55, s * W * 0.37); grp.add(hl);
      const dr = box(0.18, 0.12, W * 0.2, M.drl, 0.05); dr.position.set(X(0.25), beltY - 0.95, s * W * 0.36); grp.add(dr); }
    const fb = box(0.9, 1.0, W + 0.2, M.trim, 0.25); fb.position.set(X(1.5), lift + 0.3, 0); grp.add(fb);
    // bed (walls + floor) or SUV rear
    if (t.bed) { const bw = (t.drw ? Wr : W), bl = (t.L - g.cabEnd - 5) * S, bc = X((g.cabEnd + 3 + t.L - 2) / 2), bh = beltY - lift + 0.2;
      const floor = box(bl, 0.3, bw - 0.6, M.trim, 0.1); floor.position.set(bc, lift + 0.6, 0); grp.add(floor);
      for (const s of [-1, 1]) { const wall = box(bl, bh, 0.45, P(), 0.15); wall.position.set(bc, lift + bh / 2, s * (bw / 2 - 0.22)); grp.add(wall); }
      const fw = box(0.45, bh, bw, P(), 0.15); fw.position.set(bc + bl / 2, lift + bh / 2, 0); grp.add(fw);
      const tg = box(0.45, bh, bw, P(), 0.15); tg.position.set(bc - bl / 2, lift + bh / 2, 0); grp.add(tg);
      for (const s of [-1, 1]) { const tl = box(0.2, bh * 0.5, 0.5, M.tail, 0.06); tl.position.set(bc - bl / 2 - 0.2, lift + bh * 0.62, s * (bw / 2 - 0.4)); grp.add(tl); }
      const rb = box(0.9, 0.9, bw, M.trim, 0.25); rb.position.set(X(t.L - 1.5), lift + 0.2, 0); grp.add(rb);
    } else {
      const back = box((t.L - g.cabEnd + 2) * S, beltY - lift, W, P(), 0.45); back.position.set(X((g.cabEnd + t.L) / 2), (lift + beltY) / 2, 0); grp.add(back);
      for (const s of [-1, 1]) { const tl = box(0.2, 0.9, 0.5, M.tail, 0.06); tl.position.set(X(t.L) - 0.1, beltY - 0.9, s * (W / 2 - 0.4)); grp.add(tl); }
    }
    grp.userData = { X, lift, r };
    return grp;
  }

  /* the real truck: one generated crew cab model (crew.glb), stretched to each truck's wheelbase and width.
     Measured in Blender: front axle +1.2215, rear axle -1.400, body half-width 0.89, rocker underside 0.645, tire radius ~0.43 */
  const MOD = { fa: 1.2215, ra: -1.400, hw: 0.89, rocker: 0.645, r: 0.43 };
  let base = null;
  const draco = new DRACOLoader().setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/');
  const loader = new GLTFLoader().setDRACOLoader(draco);
  loader.load('crew.glb?v=1', g => { base = g.scene;
    base.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; const m = o.material;
      if (m) { m.roughness = 0.38; m.metalness = 0.35; m.envMapIntensity = 1.2; } } });
    T.build(true); }, undefined, () => {});
  function modelTruck(t) {
    const g = geo(t), grp = new THREE.Group(), X = x => (t.L / 2 - x) * S;
    const kx = (t.WB * S) / (MOD.fa - MOD.ra), kz = (t.W * S / 2) / MOD.hw;
    const m = base.clone(); m.scale.set(kx, kx, kz); m.position.x = X(g.fa) - MOD.fa * kx; grp.add(m);
    const r = MOD.r * kx;
    if (t.drw) {   // add the outer dual on each side of the rear axle
      for (const s of [-1, 1]) { const w = wheel(t, r, 1.2); w.position.set(X(g.ra), r, s * (MOD.hw * kz + 0.55)); grp.add(w); }
    }
    grp.userData = { X, lift: MOD.rocker * kx, r, kx, model: true };
    return grp;
  }

  function placePods(t, intro) {
    for (const o of [...pods, ...pools, ...plights]) truck.remove(o); pods = []; pools = []; plights = [];
    const { X, lift, r, model } = truck.userData, pg = new THREE.CylinderGeometry(0.2, 0.2, 0.12, 16), g = geo(t);
    PODS.forEach((p, i) => {
      let x = X(p.x), y = lift - 0.08, z = p.y * S, px = x, pz = z;
      if (p.zone.includes('wheel well')) { const ax = X(p.zone[0] === 'F' ? g.fa : g.ra); x = ax + (p.place.includes('front edge') ? 1 : -1) * r * 0.8; y = model ? r * 1.75 : lift + 0.05; px = x; }
      else if (p.zone === 'Grille') { y = model ? lift * 1.65 : lift + 1.2; px = x + 2.2; }
      else if (p.zone === 'Front bumper') { y = model ? lift * 1.05 : lift; px = x + 1.2; }
      else if (p.zone === 'Rear bumper') { y = model ? lift * 1.05 : lift; px = x - 1.2; }
      else if (p.zone === 'Side') pz = z * 1.08;
      const m = new THREE.Mesh(pg, M.pod); m.position.set(x, y, z); m.userData.i = i; truck.add(m); pods.push(m); m.userData.px = px; m.userData.pz = pz;
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 7.5), new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
      pool.rotation.x = -Math.PI / 2; pool.position.set(m.userData.px, 0.02 + i * 0.0005, m.userData.pz); truck.add(pool); pools.push(pool);
      m.userData.t0 = intro ? 0.3 + i * 0.07 : i * 0.025;
    });
    // a few real lights so the tires, rails and body underside pick up the glow
    const groups = {}; PODS.forEach(p => { const k = p.zone.includes('well') ? p.zone + (p.y < 0) : p.zone + (p.y < 0); (groups[k] ||= []).push(p); });
    Object.values(groups).slice(0, 8).forEach(arr => { const cx = arr.reduce((a, p) => a + p.x, 0) / arr.length, cy = arr.reduce((a, p) => a + p.y, 0) / arr.length;
      const L = new THREE.PointLight(0xeaf4ff, 0, 14, 1.6); L.position.set(X(cx), lift * 0.6, cy * S * 1.05); L.userData.max = 9 + arr.length * 4; truck.add(L); plights.push(L); });
    tweenStart = performance.now() / 1000;
  }

  T.build = (newTruck) => {
    const t = st.truck;
    if (newTruck || !truck || (base && !truck.userData.model)) { if (truck) scene.remove(truck); truck = base ? modelTruck(t) : makeTruck(t); scene.add(truck); }
    placePods(t, newTruck);
    ring.scale.setScalar(t.L / 232);
  };
    T.highlight = i => pods.forEach((m, k) => m.scale.setScalar(k === i ? 2.2 : 1));
  T.resize = () => { const r = cv.parentElement.getBoundingClientRect(); if (!r.width) return;
    renderer.setSize(r.width, r.height, false); composer.setSize(r.width, r.height); bloom.resolution.set(r.width, r.height);
    cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); if (!T.sized) { T.sized = 1; camTo = new THREE.Vector3(...CAMS.hero).multiplyScalar(far()); } };
  new ResizeObserver(T.resize).observe(cv.parentElement);

  const CAMS = { hero: [27, 8.5, 30], side: [0, 5.5, 40], under: [20, 1.3, 17], top: [0.01, 52, 0] };
  let camTo = null;
  $('#cams').onclick = e => { const b = e.target.closest('button'); if (!b) return;
    $$('#cams button').forEach(x => x.classList.toggle('on', x === b));
    camTo = new THREE.Vector3(...CAMS[b.dataset.cam]).multiplyScalar(far()); ctl.autoRotate = b.dataset.cam === 'hero'; };
  const far = () => Math.max(1, 1.35 / cam.aspect);
  cam.position.set(58, 22, 58); camTo = new THREE.Vector3(...CAMS.hero); ctl.target.set(0, 4.2, 0);

  $('#lightsBtn').onclick = e => { st.on = !st.on; e.currentTarget.setAttribute('aria-pressed', st.on); e.currentTarget.textContent = st.on ? 'Lights On' : 'Lights Off';
    tweenStart = performance.now() / 1000; pods.forEach((m, i) => m.userData.t0 = i * 0.03); };

  // pointer picking on pods
  const ray = new THREE.Raycaster(), mv = new THREE.Vector2();
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mv.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(mv, cam); ray.params.Mesh = {}; const hit = ray.intersectObjects(pods.map(p => { p.scale.setScalar(p.scale.x); return p; }), false)[0];
    const sr = $('.stage').getBoundingClientRect();
    if (hit) hot(hit.object.userData.i, e.clientX - sr.left, e.clientY - sr.top); else if (st.hot >= 0) hot(-1); });

  const clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    if (st.view !== '3d') return;
    const now = performance.now() / 1000, el = now - tweenStart;
    if (camTo) { cam.position.lerp(camTo, 0.06); if (cam.position.distanceTo(camTo) < 0.3) camTo = null; }
    pods.forEach((m, i) => { const k = Math.min(1, Math.max(0, (el - m.userData.t0) / 0.25)), v = st.on ? k : 1 - k;
      m.material = v > 0.5 ? M.pod : M.podOff; pools[i].material.opacity = v * 0.8; });
    const on = st.on ? Math.min(1, el / (0.4 + pods.length * 0.05)) : Math.max(0, 1 - el / 0.4);
    plights.forEach(L => L.intensity = L.userData.max * on);
    ctl.update(clock.getDelta()); composer.render();
  })();
  T.ready = true; T.resize(); T.build(true);
})();

fitMakes();
