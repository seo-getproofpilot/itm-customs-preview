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

/* ---------------- state ---------------- */
const st = { both: false, truck: TRUCKS[3], year: 2022, n: 16, color: '#0c0d10', on: true, hot: -1, view: 'photo', angle: 'q34', style: 'white', tint: [1, .12, .1], wheel: 0, zone: null };

/* ---------------- geometry of a truck (inches, x from front bumper, y across: driver side negative) ---------------- */
function geo(t) {
  const fa = t.fo, ra = t.fo + t.WB, Wr = t.Wr || t.W;
  const cabEnd = t.bed ? t.L - t.bed - 7 : t.L - 4;
  const ws = Math.max(fa + 22, cabEnd - (t.bed ? 92 : 120));          // windshield base
  const tr = t.tire / 2;
  return { fa, ra, Wr, cabEnd, ws, tr, mod: { x: t.fo + 14, y: 0 } };
}

function layout(t, n = st.n) {
  const g = geo(t), c = COUNTS[n], P = [];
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

/* where the lights go, grouped the way a buyer thinks about it */
const ZG = z => /wheel well|^w[rf]$/.test(z) ? 'wells' : /^side$/i.test(z) ? 'sides'
  : /Front bumper|Grille|^bf$|^gr$/.test(z) ? 'front' : z === 'Rear bumper' ? 'rear' : z === 'Middle' ? 'under' : 'other';
const ZONES = [['front', 'Front'], ['wells', 'Wheel Wells'], ['sides', 'Sides'], ['rear', 'Rear'], ['under', 'Underneath']];
const ZONE_TXT = {
  front: (n, c) => `${n} up front: ${c.bump} under the front bumper${c.grille ? ` and ${c.grille} in the grille` : ''}.`,
  wells: n => `${n} in the wheel wells, two per well at every count, one at the front edge and one at the back, so the tire and the inside of the fender light up. To light the wells harder, add wheel rings.`,
  sides: n => `${n} down the sides, ${n / 2} under each rocker, so the ground stays lit the whole length of the cab and bed.`,
  rear: n => `${n} under the rear bumper.`,
  under: n => `${n} down the middle, under the frame, so the center of the truck isn't a dark hole.`,
  wheel: () => `Wheel rings on all four wheels, lighting each rim from behind.`,
};
function drawZones() {
  const c = COUNTS[st.n], cnt = {}; PODS.forEach(p => { const g = ZG(p.zone); cnt[g] = (cnt[g] || 0) + 1; });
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
$('#swatches').onclick = e => { const b = e.target.closest('button'); if (!b) return; tintName = b.dataset.c; drawSwatches(); $('#styleNote').textContent = styleNote(); };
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

let PODS = [];
function render(newTruck) {
  const t = st.truck; PODS = layout(t); st.hot = -1;
  $('#spec').innerHTML = `<b>${st.year} ${t.make} ${t.model}</b>, ${t.cab}. ${t.WB}" wheelbase, ${Math.round(t.L)}" long${t.drw ? ', dually rear' : ''}.`;
  $('#where').textContent = `${st.n} lights: ${COUNTS[st.n].txt}.`;
  const cut = PODS.reduce((a, p) => a + p.ft, 0), stock = PODS.length * STOCK_FT, long = PODS.filter(p => p.ft > STOCK_FT).length;
  $('#wStock').textContent = stock + ' ft'; $('#wCut').textContent = cut + ' ft'; $('#wSaved').textContent = Math.max(0, stock - cut) + ' ft';
  $('#longNote').textContent = long ? `${long} of these runs are longer than the stock 17 ft lead, so they're built to reach with no extension.` : '';
  const packs = Math.ceil(st.n / 4);
  const wheelTxt = st.wheel ? ` + ${st.wheel}-row wheel lights, <b>$${st.wheel === 10 ? 499 : 380}</b> (17″ kit)` : '';
  const S = STYLES[st.style];
  $('#price').innerHTML = S.price
    ? `${st.n}-light ${S.name} kit, <b>$${S.price[st.n]}</b> (<a href="${S.page}">kit page</a>) + fitted harness (ITM to set)${wheelTxt}`
    : `${st.n} lights = ${packs} packs of 84-chip, <b>$${packs * PACK_PRICE}</b> + fitted harness (ITM to set)${wheelTxt}`;
  $('#wheelNote').textContent = st.wheel === 10 ? '17″ rings with 10 rows, 5 facing in and 5 facing out, for the brightest rim. Fits 20″ and bigger wheels.'
    : st.wheel ? '17″ rings with 5 rows, a softer glow through the spokes. Fits 20″ and bigger wheels.'
    : 'Rings behind the wheels light the rims from the inside. Most trucks pair them with the two rock lights in each well.';
  $('#bookKit').href = `../book/?book=1&count=${st.n}`;
  $('#cutList').innerHTML = PODS.map((p, i) => `<li data-i="${i}"><span class="n">${i + 1}</span><span class="w">${p.zone}<small>${p.place}</small></span><span class="ft">${p.ft} ft${p.ft > STOCK_FT ? '<small class="up">Made to reach</small>' : `<small>${STOCK_FT} ft</small>`}</span></li>`).join('');
  $('#realImg').src = `img/count-${st.n}-lights.webp`; $('#realImg').alt = `Truck lit by ${st.n} ITM rock lights`;
  $('#realTxt').textContent = `${COUNTS[st.n].txt}. This is a real ITM install at ${st.n} lights, the same layout the builder above draws on your truck.`;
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
    const p = PODS[i]; tip.innerHTML = `<b>Light ${i + 1} · ${p.ft} ft lead</b>${p.zone}, ${p.place.toLowerCase()}`;
    tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.hidden = false;
  }
  P.highlight(i);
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
  $('#tabPhoto').classList.toggle('on', v === 'photo'); $('#tabPhoto').setAttribute('aria-selected', v === 'photo');
  $('#tabMap').classList.toggle('on', v === 'map'); $('#tabMap').setAttribute('aria-selected', v === 'map');
  $('#vPhoto').classList.toggle('on', v === 'photo'); $('#vMap').classList.toggle('on', v === 'map'); hot(-1);
  if (v === 'map') drawMap(); else P.resize();
}
$('#tabPhoto').onclick = () => view('photo'); $('#tabMap').onclick = () => view('map');
$('#addKit').onclick = () => { const t = $('#toast');
  t.textContent = `Demo: this would add ${st.n} lights with a harness cut for a ${st.year} ${st.truck.make} ${st.truck.model}.`;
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
        float g = pow(dx * dx + dy * dy + 0.0045, -1.6);  // soft inverse-distance split, no hard seams
        sg += g; sw += g * L.z;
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
    const c = COUNTS[st.n], sp = Q34[t.ph], t0 = performance.now();
    const keep = new Map(); lights.forEach(L => keep.set(L.k, L));
    const hasBf = sp.some(s => s[2] === 'bf'); let si = 0;
    lights = sp.map(([x, y, z], j) => { if (z === 'gr') y += 0.1;
      let on = z === 'wr' || z === 'wf';
      if (z === 'side') { on = c.side >= 4 || (c.side > 0 && si % 2 === 0); si++; }
      if (z === 'bf') on = c.bump > 0;
      if (z === 'gr') on = c.grille > 0 || (!hasBf && c.bump > 0);
      const k = 'q' + j, old = newTruck ? null : keep.get(k);
      return { k, syn: z === 'bf' || z === 'gr' ? 1 : 0, x, y, w: on ? 1 : 0, v: old ? old.v : 0, t0: old ? 0 : t0 + j * 60, i: -1, zone: z };
    });
    dirty = true;
  }
  function setLights(t, newTruck) {
    if (st.angle === 'q34') return setLightsQ(t, newTruck);
    const pl = placer(t), all = layout(t, 30), now = PODS, t0 = performance.now();
    const keep = new Map(); lights.forEach(L => keep.set(L.k, L));
    const next = [];
    now.forEach((p, i) => { if (!seen(p)) return;
      const k = p.zone + '|' + Math.round(p.x / 6); const old = newTruck ? null : keep.get(k);
      const bp = p.zone === 'Rear bumper' ? BUMP[t.ph].rb : p.zone === 'Front bumper' ? BUMP[t.ph].fb : null;
      next.push({ k, syn: /bumper/.test(p.zone) ? 1 : 0, x: bp ? bp[0] : pl.X(p.x), y: bp ? bp[1] : zoneY(pl.c, p.zone), w: p.zone === 'Middle' ? 0.55 : 1, v: old ? old.v : 0, t0: old ? 0 : t0 + next.length * 55, i, zone: p.zone }); });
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
    if (bi !== st.hot) hot(bi, e.clientX - wrap.closest('.stage').getBoundingClientRect().left, e.clientY - wrap.closest('.stage').getBoundingClientRect().top);
  });
  cv.addEventListener('pointerleave', () => hot(-1));

  $('#lightsBtn').onclick = () => { st.on = !st.on; masterTo = st.on ? 1 : 0;
    $('#lightsBtn').setAttribute('aria-pressed', st.on); $('#lightsBtn').textContent = st.on ? 'Lights On' : 'Lights Off';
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

fitMakes();
