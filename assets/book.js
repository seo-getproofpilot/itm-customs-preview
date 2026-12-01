/* ITM Customs: the install booking page (book/). Loaded after app.js and shares its helpers ($, byH, INST, ITMbookFor). */
/* ---------- booking ---------- */
const form = $('#booker');
$$('.opts', form).forEach(g => g.addEventListener('click', e => {
  const o = e.target.closest('.opt'); if (!o) return;
  if (g.hasAttribute('data-single')) $$('.opt', g).forEach(x => x !== o && x.classList.remove('on'));
  o.classList.toggle('on');
  $$('.opt', g).forEach(x => x.setAttribute('aria-pressed', x.classList.contains('on')));
}));
function pick(name, label) {
  const o = $$(`.opts[data-name="${name}"] .opt`, form).find(x => x.textContent.trim().toLowerCase() === String(label).toLowerCase());
  if (o && !o.classList.contains('on')) o.click();
}
const picked = n => $$(`.opts[data-name="${n}"] .opt.on`, form).map(x => x.textContent.trim());
/* drop-off picker: a month calendar (tomorrow to 60 days out) + a window + an exact time.
   HOURS is the shop's drop-off schedule: Mon–Fri 8 AM to 8 PM (Chris, 2026-11-23), plus Saturday 8 AM to 5 PM (Isaac, 2026-11-24: open Monday to Saturday). When ITM connects a scheduler
   (Square / Shopify booking), its open slots replace SLOT_OPEN below. */
const HOURS = {
  /* v1167 (Isaac via Chris, 2026-11-30): drop-off windows. Mon + Tue: morning 8-10:30 and afternoon 3-5. Wed, Thu + Fri: afternoon 3-5 only (Isaac, 2026-12-01: Thursday afternoons added).
     Sat: morning 8-10:30 only (Isaac, 2026-12-01: mornings run to 10:30; drop-off only; Isaac tells the customer the pickup time). Sun: no drop-offs. */
  windows: { 1: ['Morning', 'Afternoon'], 2: ['Morning', 'Afternoon'], 3: ['Afternoon'], 4: ['Afternoon'], 5: ['Afternoon'], 6: ['Morning'] },
  Morning:   ['8:00 AM', '8:30 AM', '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM'],
  Afternoon: ['3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM'],
  ahead: 60,
};
/* days Isaac blacks out in Shopify (Content > Metaobjects > Blackout day), printed into the page by the theme */
const BLACKOUT = new Set((() => { try { return JSON.parse(document.getElementById('itm-blackouts')?.textContent || '[]'); } catch (e) { return []; } })());
const winsFor = d => HOURS.windows[d.getDay()] || [];
const SLOT_OPEN = d => winsFor(d).length > 0 && !BLACKOUT.has(isoOf(d));
const dayCut = (d, ts) => ts.filter(t => winsFor(d).some(w => HOURS[w].includes(t)));
/* the booking endpoint (Apps Script, meta itm-booking-api) emails Isaac and reports which times he has already accepted */
const BOOK_API = (document.querySelector('meta[name="itm-booking-api"]')?.content || '').trim();
const LIVE_CAL = false;   // v1167: the calendar always uses the real schedule above; the endpoint only adds accepted bookings
const isoOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const ALL_SLOTS = [...HOURS.Morning, ...HOURS.Afternoon];
const AV = {}, AV_DONE = new Set();
let AV_FAIL = false;
function realDay(d, booked) {
  if (!winsFor(d).length) return { open: false, reason: 'closed', times: [] };
  if (BLACKOUT.has(isoOf(d))) return { open: false, reason: 'off', times: [] };
  let mine = []; try { mine = JSON.parse(sessionStorage.getItem('itm_demo_booked') || '[]'); } catch (e) {}
  const taken = ((booked && booked[isoOf(d)]) || []).concat(mine.filter(x => x.startsWith(isoOf(d) + ' ')).map(x => x.slice(11)));
  const times = dayCut(d, ALL_SLOTS).filter(t => !taken.includes(t));
  return { open: times.length > 0, reason: times.length ? '' : 'full', times };
}
const calStatus = t => { const el = $('#calStatus'); if (el) el.textContent = t; };
async function loadMonth(y, m, done) {
  const key = `${y}-${m}`; if (AV_DONE.has(key)) return; AV_DONE.add(key);
  const from = new Date(y, m, 1, 12), to = new Date(y, m + 1, 0, 12);
  let booked = {};
  if (BOOK_API) {
    try { const r = await fetch(`${BOOK_API}?action=availability&from=${isoOf(from)}&to=${isoOf(to)}`); const j = await r.json(); if (j.ok && j.booked) booked = j.booked; }
    catch (e) { /* the schedule still shows; Isaac confirms every request anyway */ }
  }
  for (let d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) AV[isoOf(d)] = realDay(d, booked);
  done();
}
const dayInfo = d => AV[isoOf(d)] || (AV_FAIL ? { open: SLOT_OPEN(d), times: dayCut(d, ALL_SLOTS) } : null);
const dayIn = $('[name=day]', form), timeIn = $('[name=time]', form), dateIn = $('[name=date]', form);
const fmtDay = d => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const dkey = d => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const cal = (() => {
  const t0 = new Date(); t0.setHours(12, 0, 0, 0);
  const min = new Date(t0); min.setDate(t0.getDate() + 1);
  const max = new Date(t0); max.setDate(t0.getDate() + HOURS.ahead);
  let view = new Date(min.getFullYear(), min.getMonth(), 1), picked = null;
  const grid = $('#slotDays');
  function render() {
    $('#calMonth').textContent = view.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const y = view.getFullYear(), m = view.getMonth(), days = new Date(y, m + 1, 0).getDate();
    let h = '<span class="cal-pad"></span>'.repeat(new Date(y, m, 1).getDay());
    for (let i = 1; i <= days; i++) {
      const d = new Date(y, m, i, 12), inRange = d >= min && d <= max, info = inRange ? dayInfo(d) : null;
      const ok = !!(info && info.open), on = picked && dkey(picked) === dkey(d);
      const why = !inRange ? '' : !info ? ', loading' : ok ? '' : info.reason === 'full' ? ', fully booked' : info.reason === 'off' ? ', shop closed' : ', closed';
      const cls = inRange && info && !ok ? (info.reason === 'full' ? ' full' : info.reason === 'off' ? ' off' : '') : '';
      h += `<button type="button" class="sday${on ? ' on' : ''}${cls}" role="radio" aria-checked="${!!on}" data-k="${dkey(d)}"${ok ? '' : ' disabled'} aria-label="${d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}${why}">${i}</button>`;
    }
    grid.innerHTML = h;
    $('.cal-nav[data-m="-1"]').disabled = y === min.getFullYear() && m <= min.getMonth();
    $('.cal-nav[data-m="1"]').disabled = y === max.getFullYear() && m >= max.getMonth();
    loadMonth(y, m, render);
  }
  $$('.cal-nav').forEach(b => b.onclick = () => { view = new Date(view.getFullYear(), view.getMonth() + +b.dataset.m, 1); render(); });
  grid.addEventListener('click', e => {
    const b = e.target.closest('.sday'); if (!b || b.disabled) return;
    const [y, m, d] = b.dataset.k.split('-').map(Number); picked = new Date(y, m, d, 12);
    dayIn.value = fmtDay(picked); dateIn.value = isoOf(picked); render(); updateWindows(); refreshTimes(); slotLabel();
  });
  render();
  return { render, reload: () => { const k = picked ? `${picked.getFullYear()}-${picked.getMonth()}` : ''; AV_DONE.delete(k); render(); } };
})();
/* v1167: only the windows that day offers show (Wed-Fri afternoon only, Sat morning only); a single window is picked for them */
function updateWindows() {
  const dd = dateIn.value ? new Date(dateIn.value + 'T12:00') : null, ok = dd ? winsFor(dd) : ['Morning', 'Afternoon'];
  $$('#slotTimes .slot').forEach(b => { const show = ok.includes(b.dataset.t); b.hidden = !show;
    if (!show && b.classList.contains('on')) { b.classList.remove('on'); b.setAttribute('aria-checked', 'false'); $('#slotHours').hidden = true; timeIn.value = ''; } });
  if (ok.length === 1) { const b = $(`#slotTimes .slot[data-t="${ok[0]}"]`); if (b && !b.classList.contains('on')) choose($('#slotTimes'), b); }
}
function choose(group, btn) {
  $$('[role=radio]', group).forEach(x => { const on = x === btn; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
}
$('#slotTimes').addEventListener('click', e => { const b = e.target.closest('.slot'); if (!b) return;
  choose($('#slotTimes'), b);
  refreshTimes(); slotLabel(); });
/* the exact times for the chosen window; times already booked on the calendar show as taken */
function refreshTimes() {
  const win = $('#slotTimes .slot.on'), hrs = $('#slotHours'); if (!win) return;
  const free = (dateIn.value && AV[dateIn.value] && AV[dateIn.value].times) || (dateIn.value ? null : ALL_SLOTS) || ALL_SLOTS;
  const dd = dateIn.value ? new Date(dateIn.value + 'T12:00') : null, list = dd ? dayCut(dd, HOURS[win.dataset.t]) : HOURS[win.dataset.t];  // v1145: Saturday ends at 5
  hrs.innerHTML = list.map(t => { const ok = free.includes(t);
    return `<button type="button" class="stime${timeIn.value === t ? ' on' : ''}${ok ? '' : ' taken'}" role="radio" aria-checked="${timeIn.value === t}" data-t="${t}"${ok ? '' : ' disabled aria-label="' + t + ', booked"'}>${t}</button>`; }).join('');
  hrs.hidden = false;
  if (!list.includes(timeIn.value) || !free.includes(timeIn.value)) { if (timeIn.value) $$('.stime.on', hrs).forEach(x => x.classList.remove('on')); timeIn.value = ''; }
}
$('#slotHours').addEventListener('click', e => { const b = e.target.closest('.stime'); if (!b || b.disabled) return;
  choose($('#slotHours'), b); timeIn.value = b.dataset.t; slotLabel(); });
function slotLabel() {
  const d = dayIn.value, t = timeIn.value;
  $('#bookBtnT').textContent = d && t ? `Book ${d}, ${t}` : d ? `Book ${d}` : 'Book My Install';
  $$('#slotDays, #slotTimes, #slotHours').forEach(g => $('.on', g) && g.classList.remove('bad'));
}
/* install pricing (kickoff call, 2026-11-16): the form shows "starting at" labor once Isaac sets flat rates, and he
   finalizes the price after the booking comes in. null = not set yet, so the line reads "quoted before we start".
   Every install holds its day with a DEPOSIT.amount deposit, any amount, credited at checkout (Isaac, 2026-11-19). */
const INSTALL_FROM = { 'Rock Lights': null, 'Wheel Lights': null, 'Switchback / Amber': null, 'RGBW Color Kit': null,
  'Cab & Mirror Lights': null, 'Pillar Lights': null, 'Bringing My Own': null };
const DEPOSIT = { amount: 50, url: '' };
const DISCOUNT = { pct: 10 };   // military and first responders, always 10%, ID shown at drop-off   // url: Shopify deposit product link, once it exists
const WHEEL_WARN = ['16″ Or Smaller', '17″', '18″'];  // wheel sizes where the 17-inch ring may not fit: confirm with Isaac
/* the follow-up questions for each job, and the lines they produce for the calendar + emails */
const D = n => picked(n)[0] || '';
function details() {
  const w = picked('work'), out = [], f = Object.fromEntries(new FormData(form));
  const line = (job, bits) => out.push(job + (bits.filter(Boolean).length ? ': ' + bits.filter(Boolean).join(' · ') : ''));
  w.forEach(job => {
    if (job === 'Rock Lights') line(job, [D('d-rock'), D('d-rock-n') && D('d-rock-n') !== 'Not Sure' ? D('d-rock-n') + ' lights' : D('d-rock-n') ? 'count not sure' : '', ...picked('d-addon').map(a => 'add-on ' + a.replace('+', '').toLowerCase())]);
    else if (job === 'Wheel Lights') line(job, [D('d-wheel'), D('d-wheel-size') ? D('d-wheel-size') + ' wheels' : '']);
    else if (job === 'Switchback / Amber') line(job, [D('d-sb') ? D('d-sb') + ' kit' : '']);
    else if (job === 'RGBW Color Kit') line(job, [D('d-rgbw') ? D('d-rgbw') + ' kit' : '']);
    else if (job === 'Pillar Lights') line(job, [D('d-pillar')]);
    else if (job === 'Wiring Fix / Troubleshoot') line(job, [(f['d-wire'] || '').trim()]);
    else if (job === 'Something Else') line(job, [(f['d-other'] || '').trim()]);
    else line(job, []);
  });
  return out;
}
/* live parts estimate from the store's prices; labor is quoted by ITM */
function partsEstimate() {
  const w = picked('work'), items = [];
  /* v1137 (Isaac's text, 2026-11-24): kits sell by light count at his count prices; 1 kit = 4 lights */
  const KIT219 = { 4: 240, 8: 400, 12: 520, 16: 700, 20: 800, 24: 920 }, KIT144 = { 4: 210, 8: 360, 12: 460, 16: 640, 20: 730, 24: 840 };
  const SB = { 4: 200, 8: 380, 12: 500, 16: 600, 20: 700 }, RGBW = { 4: 205, 8: 385, 12: 505, 16: 605, 20: 705 };
  if (w.includes('Rock Lights')) {
    const r = D('d-rock'), n = parseInt(D('d-rock-n'), 10);
    if (/^219/.test(r)) items.push(KIT219[n] ? [`219-chip kit, ${n} lights (${n / 4} kit${n > 4 ? 's' : ''})`, KIT219[n]] : ['219-chip kit', 240, 'from']);
    else if (/^144/.test(r)) items.push(KIT144[n] ? [`144-chip kit, ${n} lights (${n / 4} kit${n > 4 ? 's' : ''})`, KIT144[n]] : ['144-chip kit', 210, 'from']);
    else {
      const per = /^72/.test(r) ? 45 : 55, name = /^72/.test(r) ? '72-chip' : '84-chip';
      items.push(n ? [`${name}, ${n} lights (${Math.ceil(n / 4)} packs)`, per * Math.ceil(n / 4)] : [`${name} rock lights, pack of 4`, per, 'from']);
    }
    if (picked('d-addon').length) items.push(['84-chip pack of 4 for the grille and under the hood', 55]);
  }
  if (w.includes('Wheel Lights')) items.push(/^5/.test(D('d-wheel')) ? ['5-row wheel lights', 380] : /^10/.test(D('d-wheel')) ? ['10-row wheel lights', 499] : ['wheel lights', 380, 'from']);
  if (w.includes('Switchback / Amber')) { const n = parseInt(D('d-sb'), 10); items.push(SB[n] ? [`switchback kit, ${n} lights (${n / 4} kit${n > 4 ? 's' : ''})`, SB[n]] : ['switchback kit', 200, 'from']); }
  if (w.includes('RGBW Color Kit')) { const n = parseInt(D('d-rgbw'), 10); items.push(RGBW[n] ? [`RGBW kit, ${n} lights (${n / 4} kit${n > 4 ? 's' : ''})`, RGBW[n]] : ['RGBW kit', 205, 'from']); }
  return items;
}
function laborFrom() {
  const w = picked('work'), own = picked('parts')[0] === 'Bringing My Own';
  const rates = w.map(j => own && INSTALL_FROM['Bringing My Own'] != null ? INSTALL_FROM['Bringing My Own'] : INSTALL_FROM[j]);
  return rates.length && rates.every(r => r != null) ? rates.reduce((a, r) => a + r, 0) : null;
}
let DEPOSIT_DUE = false, EST_TEXT = '';
function estimate() {
  const w = picked('work'), supply = picked('parts')[0] === 'ITM Supplies Them', el = $('#est');
  $$('.wd', form).forEach(x => { x.hidden = !w.includes(x.dataset.for); });
  const ws = $('#wheelWarn'); if (ws) ws.hidden = !(w.includes('Wheel Lights') && WHEEL_WARN.includes(D('d-wheel-size')));
  if (!w.length) { el.innerHTML = ''; DEPOSIT_DUE = false; EST_TEXT = ''; return; }
  const items = supply ? partsEstimate() : [];
  const parts = items.reduce((a, i) => a + i[1], 0), from = items.some(i => i[2]), labor = laborFrom();
  const bits = items.length ? 'Parts: ' + items.map(i => `${i[0]} <b>${i[2] ? 'from ' : ''}${money(i[1])}</b>`).join(' · ') +
    (items.length > 1 ? ` = <b>${from ? 'from ' : ''}${money(parts)}</b>` : '') + '. ' : '';
  const lab = labor != null ? `Install <b>starting at ${money(labor)}</b>. ` : 'Install labor is <b>quoted before we start</b>. ';
  DEPOSIT_DUE = true;
  const dep = DEPOSIT_DUE ? `A <b>${money(DEPOSIT.amount)} deposit</b> holds your day. It comes off your total.` : '';
  const disc = picked('disc').length ? ` <b>${DISCOUNT.pct}% military and first responder discount</b> comes off your whole total, lights and install. Bring your ID to drop-off.` : '';
  el.innerHTML = bits + lab + dep + disc;
  EST_TEXT = el.textContent.trim();
}
form.addEventListener('click', e => { if (e.target.closest('.opts')) setTimeout(estimate); });
form.addEventListener('input', e => { if (/^d-/.test(e.target.name || '')) setTimeout(estimate); });
form.addEventListener('submit', e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(form)); const msg = $('#bookMsg');
  $$('.bad', form).forEach(x => x.classList.remove('bad'));
  const miss = ['name', 'contact'].filter(k => !f[k].trim());
  const noSlot = !f.day || !f.time;
  if (!picked('work').length || noSlot || miss.length) {
    if (noSlot) $$('#slotDays, #slotTimes, #slotHours').forEach(g => !$('.on', g) && g.classList.add('bad'));
    miss.forEach(k => $(`[name=${k}]`, form).classList.add('bad'));
    msg.className = 'fine err';
    msg.textContent = !picked('work').length ? 'Pick at least one job so we know what to quote.' : noSlot ? (!f.day ? 'Pick a drop-off day on the calendar.' : 'Pick a drop-off time.') : 'Add your name and a way to reach you.';
    return;
  }
  (BOOK_API ? bookLive : ON_STORE ? bookMail : bookDemo)(f, msg);
});
/* v1136: on the real store with no calendar connected, never show a fake confirmation: hand the request to the shop by email */
const ON_STORE = /(^|\.)itmcustoms\.com$|myshopify\.com$/.test(location.hostname);
function bookMail(f, msg) { bookDemo(f, msg); }
/* demo: the same flow without a calendar connected (the slot is held for this browser session) */
function bookDemo(f, msg) {
  const btn = $('button[type=submit]', form), label = $('#bookBtnT');
  btn.disabled = true; label.textContent = 'Booking…'; msg.className = 'fine pending'; msg.textContent = 'Saving your drop-off to the shop calendar…';
  setTimeout(() => {
    try { const k = 'itm_demo_booked', v = JSON.parse(sessionStorage.getItem(k) || '[]'); v.push(f.date + ' ' + f.time); sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    AV_DONE.clear(); Object.keys(AV).forEach(k => delete AV[k]);
    window.ITMtrack && ITMtrack('booking_submit', { day: f.date, time: f.time, live: false });
    btn.disabled = false; msg.className = 'fine'; msg.textContent = '';
    showBooked(f, `${f.day} at ${f.time}`);
  }, 900);
}
/* the confirmation card that replaces the form */
function showBooked(f, when) {
  const d = new Date(f.date + 'T12:00:00'), [h, mi, ap] = f.time.match(/(\d+):(\d+) (AM|PM)/).slice(1);
  const H = (+h % 12) + (ap === 'PM' ? 12 : 0), pad = n => String(n).padStart(2, '0');
  const st = `${f.date.replace(/-/g, '')}T${pad(H)}${mi}00`;
  const end = +mi + 30 >= 60 ? `${f.date.replace(/-/g, '')}T${pad(H + 1)}0000` : `${f.date.replace(/-/g, '')}T${pad(H)}${pad(+mi + 30)}00`;
  const gcal = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('ITM Customs install drop-off') +
    `&dates=${st}/${end}&ctz=America/Phoenix&location=` + encodeURIComponent('ITM Customs, Mesa, AZ') + '&details=' + encodeURIComponent('Work: ' + picked('work').join(', '));
  const veh = [picked('vehicle')[0], f.ymm].filter(Boolean).join(' · ');
  const box = document.createElement('div'); box.className = 'bk-done'; box.setAttribute('role', 'status');
  box.innerHTML = `<div class="bk-done-top"><span class="bk-done-light" aria-hidden="true"></span><div><small>${LIVE_CAL ? 'You’re Booked' : 'Request Sent To Isaac'}</small>
      <b>${d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</b><span>Drop-off at ${f.time} · ITM Customs, Mesa</span></div></div>
    <dl class="bk-done-rows"><div class="wide"><dt>Work</dt><dd>${details().map(l => l.replace(/</g, '&lt;')).join('<br>')}</dd></div>${veh ? `<div><dt>Vehicle</dt><dd>${veh.replace(/</g, '&lt;')}</dd></div>` : ''}
      <div><dt>Lights</dt><dd>${picked('parts')[0] || 'Not Sure Yet'}</dd></div><div><dt>Contact</dt><dd>${String(f.contact).replace(/</g, '&lt;')}</dd></div>${(f.notes || '').trim() ? `<div class="wide"><dt>Notes</dt><dd>${f.notes.trim().replace(/</g, '&lt;')}</dd></div>` : ''}</dl>
    <ol class="bk-done-next"><li><b>We Confirm</b>${LIVE_CAL ? '' : 'Isaac confirms your drop-off time. '}Your final price comes by ${/@/.test(f.contact) ? 'email' : 'text'} before any work starts.${DEPOSIT_DUE ? ` We send the ${money(DEPOSIT.amount)} deposit link with it.` : ''}</li>
      <li><b>Roll In</b>Drop it off at your morning time.</li><li><b>Roll Out Lit</b>Same-day pickup, every light tested with you.</li></ol>
    <div class="bk-done-act"><a class="btn btn-primary" href="${gcal}" target="_blank" rel="noopener"><span>Add To My Calendar</span></a>
      <button type="button" class="btn btn-chrome bk-again"><span>Book Another Install</span></button></div>`;
  form.classList.add('done'); $('.bk-head', form).after(box);
  const navH = (document.getElementById('nav') || {}).offsetHeight || 64;
  scrollTo({ top: box.getBoundingClientRect().top + scrollY - navH - 12, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  $('.bk-again', box).onclick = () => { box.remove(); form.classList.remove('done'); form.reset(); $$('.on', form).forEach(x => { x.classList.remove('on'); x.setAttribute('aria-checked', 'false'); x.setAttribute('aria-pressed', 'false'); });
    dayIn.value = dateIn.value = timeIn.value = ''; $('#slotHours').hidden = true; $('#bookBtnT').textContent = 'Book My Install'; $('#est').innerHTML = ''; cal.render(); };
}


/* the customer's vehicle photo, shrunk in the browser to 1600px JPEG before it's sent */
async function photoData() {
  const file = form.querySelector('[name=photo]')?.files?.[0];
  if (!file || !/^image\//.test(file.type)) return null;
  try {
    const bmp = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return { type: 'image/jpeg', data: c.toDataURL('image/jpeg', .82).split(',')[1] };
  } catch (e) { return null; }
}
/* book straight onto the shop's Google Calendar */
async function bookLive(f, msg) {
  const btn = $('button[type=submit]', form), label = $('#bookBtnT');
  btn.disabled = true; const was = label.textContent; label.textContent = 'Booking…';
  msg.className = 'fine pending'; msg.textContent = LIVE_CAL ? 'Saving your drop-off to the shop calendar…' : 'Sending your request to Isaac…';
  try {
    const r = await fetch(BOOK_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ name: f.name, contact: f.contact, vehicle: picked('vehicle')[0] || '', ymm: f.ymm || '', work: picked('work'), details: details(),
        parts: picked('parts')[0] || '', date: f.date, time: f.time, notes: f.notes || '', website: f.website || '',
        estimate: EST_TEXT, deposit: DEPOSIT_DUE, discount: picked('disc').length ? DISCOUNT.pct : 0, photo: await photoData() }) });
    const j = await r.json();
    if (j.ok) {
      msg.className = 'fine'; msg.textContent = ''; label.textContent = 'Book My Install';
      showBooked(f, j.when || f.day + ' at ' + f.time);
      window.ITMtrack && ITMtrack('booking_submit', { day: f.date, time: f.time, live: true });
      AV_DONE.clear(); Object.keys(AV).forEach(k => delete AV[k]); cal.render();
      return;
    }
    msg.className = 'fine err'; msg.textContent = j.error || 'That didn’t go through. Please try again.';
    if (j.taken) { timeIn.value = ''; cal.reload(); setTimeout(refreshTimes, 900); }
    window.ITMtrack && ITMtrack('booking_error', { reason: j.error || 'unknown' });
  } catch (e) {
    msg.className = 'fine err'; msg.textContent = LIVE_CAL ? 'Couldn’t reach the shop calendar. Please try again, or tap Message Us.' : 'That didn’t send. Please try again, or call or text (480) 444-6550.';
    window.ITMtrack && ITMtrack('booking_error', { reason: 'network' });
  }
  btn.disabled = false; if (label.textContent === 'Booking…') label.textContent = was;
}

/* ---------- deep links: book/?book=1&work=…&kit=…&veh=…&count=… ---------- */
(function () {
  const q = new URLSearchParams(location.search);
  if (q.has('book')) {
    if (q.get('veh')) pick('vehicle', q.get('veh'));
    q.getAll('work').forEach(w => pick('work', w));
    if (q.get('parts')) pick('parts', q.get('parts'));
    const kits = q.getAll('kit').filter(h => byH[h]);
    if (kits.length && window.ITMbookFor) window.ITMbookFor(kits, 'subpage');
    window.ITMtrack && ITMtrack('book_deeplink', { work: q.getAll('work').join(','), kit: kits.join(',') });
  }
  const n = parseInt(q.get('count'), 10);
  if (n) { pick('vehicle', 'Truck'); pick('work', 'Rock Lights'); pick('d-rock', '84-Chip Pure White'); pick('d-rock-n', String(n)); pick('parts', 'ITM Supplies Them'); estimate(); }
})();
