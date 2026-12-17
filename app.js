{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmt = m => `${(Math.floor(m / 60) + 11) % 12 + 1}:${pad(m % 60)} ${m < 720 ? 'AM' : 'PM'}`;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('kin_' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('kin_' + k, JSON.stringify(v)); } catch {} },
};

// ---------- Data (sample) ----------
const TYPES = {
  strength:{name:'Strength', color:'#1f3bff', desc:'Barbells, kettlebells and progressive programming in small groups.'},
  hiit:    {name:'HIIT',     color:'#ff3b1f', desc:'Short, hard intervals on rowers, bikes and the floor.'},
  cycle:   {name:'Cycle',    color:'#00a99d', desc:'Rhythm-based indoor rides with live power numbers.'},
  boxing:  {name:'Boxing',   color:'#ffb400', desc:'Pads, bags and footwork. Gloves provided for first-timers.'},
  yoga:    {name:'Yoga',     color:'#8b6cff', desc:'Strong flows and mobility work to balance the hard days.'},
};
const COACHES = {Maya:'Maya Reyes', Dev:'Dev Patel', Jordan:'Jordan Kim', Sam:'Sam Okafor'};
const WEEKDAY = [
  [[360,'strength','Jordan',50,16],[420,'hiit','Sam',45,20],[720,'cycle','Dev',45,24],[1050,'strength','Jordan',50,16],[1110,'boxing','Sam',55,14],[1170,'yoga','Maya',60,20]],
  [[360,'cycle','Dev',45,24],[420,'strength','Jordan',50,16],[720,'yoga','Maya',45,20],[1050,'hiit','Sam',45,20],[1110,'strength','Jordan',50,16],[1170,'boxing','Sam',55,14]],
];
const WEEK = {
  0: [[540,'yoga','Maya',60,20],[600,'cycle','Dev',45,24],[660,'strength','Jordan',50,16]],
  1: WEEKDAY[0], 2: WEEKDAY[1], 3: WEEKDAY[0], 4: WEEKDAY[1],
  5: [[360,'hiit','Sam',45,20],[420,'strength','Jordan',50,16],[720,'yoga','Maya',45,20],[1050,'cycle','Dev',45,24],[1110,'boxing','Sam',55,14]],
  6: [[480,'strength','Jordan',50,16],[540,'hiit','Sam',45,20],[600,'boxing','Sam',55,14],[660,'yoga','Maya',60,20]],
};
const dayClasses = d => (WEEK[d.getDay()] || []).map(([start, type, coach, len, cap], i) => {
  const key = `${ymd(d)}|${i}`;
  let s = [...key].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 1000;
  const taken = Math.min(cap, Math.floor(cap * (0.35 + (s / 1000) * 0.65)));
  return {key, date: new Date(d), start, type, coach, len, cap, taken};
});
let booked = store.get('booked', []);
const today = new Date(); today.setHours(0, 0, 0, 0);
booked = booked.filter(k => k.split('|')[0] >= ymd(today));
const spotsLeft = c => c.cap - c.taken - (booked.includes(c.key) ? 1 : 0);

// ---------- Hero art ----------
const art = $('#art');
if (art) art.innerHTML = `<svg viewBox="0 0 520 480" role="img" aria-label="A heavy kettlebell in front of a barbell plate">
  <circle cx="370" cy="250" r="150" fill="#e9ebf5"/>
  <circle cx="370" cy="250" r="150" fill="none" stroke="#c9cde3" stroke-width="10"/>
  <circle cx="370" cy="250" r="96" fill="none" stroke="#c9cde3" stroke-width="6"/>
  <circle cx="370" cy="250" r="26" fill="#1f3bff"/><circle cx="370" cy="250" r="26" fill="none" stroke="#9aa6ff" stroke-width="4"/>
  <text x="370" y="148" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="28" fill="#9aa1c4">20 KG</text>
  <ellipse cx="220" cy="440" rx="170" ry="22" fill="#0b0b0d" opacity=".35"/>
  <path d="M140 230 V150 Q140 64 220 64 Q300 64 300 150 V230" fill="none" stroke="#0b0b0d" stroke-width="40" stroke-linecap="round"/>
  <path d="M152 222 V152 Q152 80 220 80" fill="none" stroke="#3a3a42" stroke-width="8" stroke-linecap="round"/>
  <path d="M220 190 C330 190 390 250 390 330 C390 400 330 440 220 440 C110 440 50 400 50 330 C50 250 110 190 220 190Z" fill="#0b0b0d"/>
  <path d="M220 440 C330 440 390 400 390 330 C390 280 368 240 330 216 C356 250 362 300 340 350 C315 405 270 430 220 440Z" fill="#000"/>
  <path d="M92 262 C120 222 170 204 220 204" fill="none" stroke="#4a4a55" stroke-width="7" stroke-linecap="round"/>
  <rect x="160" y="300" width="120" height="58" fill="#1f3bff"/>
  <text x="220" y="345" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="40" fill="#fff">24 KG</text>
  <g stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".85"><path d="M18 250 h40"/><path d="M8 290 h30"/><path d="M22 330 h22"/></g>
  <g fill="#ffffff" opacity=".9"><circle cx="440" cy="420" r="5"/><circle cx="462" cy="404" r="3"/><circle cx="428" cy="396" r="3"/></g>
</svg>`;

// ---------- Home: next classes + coaches ----------
const nextEl = $('#next');
if (nextEl) {
  const now = new Date(), nowM = now.getHours() * 60 + now.getMinutes(), list = [];
  for (let i = 0; i < 7 && list.length < 4; i++) {
    const d = new Date(today); d.setDate(d.getDate() + i);
    for (const c of dayClasses(d)) if ((i > 0 || c.start > nowM) && list.length < 4) list.push(c);
  }
  nextEl.innerHTML = list.map(c => `<div><small>${c.date.getTime() === today.getTime() ? 'Today' : c.date.toLocaleDateString('en-US', {weekday:'long'})} · ${fmt(c.start)}</small><b>${TYPES[c.type].name}</b><small>${COACHES[c.coach]} · ${spotsLeft(c)} spots left</small></div>`).join('');
  $('#types').innerHTML = Object.values(TYPES).map(t => `<div><div class="sw" style="background:${t.color}"></div><h3>${t.name}</h3><p class="muted" style="margin:0">${t.desc}</p></div>`).join('');
  const looks = [['#c68b59','#2b1b12','bun'],['#8d5524','#0b0b0d','short'],['#f1c27d','#3b2a1f','side'],['#5a3825','#0b0b0d','fade']];
  const roles = {Maya:'Yoga & mobility', Dev:'Cycle & conditioning', Jordan:'Head of strength', Sam:'Boxing & HIIT'};
  $('#coaches').innerHTML = Object.keys(COACHES).map((k, i) => {
    const [skin, hair, style] = looks[i], bg = Object.values(TYPES)[i].color;
    const hairShape = {bun:'<circle cx="100" cy="46" r="18"/><path d="M62 92 Q62 56 100 56 Q138 56 138 92 Q120 72 100 74 Q80 72 62 92Z"/>', short:'<path d="M64 90 Q60 52 100 52 Q140 52 136 90 Q120 70 100 70 Q80 70 64 90Z"/>', side:'<path d="M60 100 Q56 50 104 52 Q144 56 140 96 Q130 70 96 74 Q76 76 60 100Z"/>', fade:'<path d="M68 82 Q70 56 100 56 Q130 56 132 82 Q116 70 100 70 Q84 70 68 82Z"/>'}[style];
    return `<div class="coach"><svg viewBox="0 0 200 200" role="img" aria-label="Illustrated portrait of ${COACHES[k]}">
      <rect width="200" height="200" fill="${bg}"/>
      <path d="M30 200 Q34 140 100 136 Q166 140 170 200Z" fill="#0b0b0d"/>
      <path d="M86 122 h28 v22 q-14 10 -28 0Z" fill="${skin}"/>
      <ellipse cx="100" cy="96" rx="36" ry="42" fill="${skin}"/>
      <g fill="${hair}">${hairShape}</g>
      <path d="M70 160 h60" stroke="#ffffff" stroke-width="4"/>
    </svg><h3>${COACHES[k]}</h3><div class="muted">${roles[k]}</div></div>`;
  }).join('');
}

// ---------- Schedule ----------
const schedEl = $('#classes');
if (schedEl) {
  let dayIdx = 0, type = 'all';
  const days = [...Array(7)].map((_, i) => { const d = new Date(today); d.setDate(d.getDate() + i); return d; });
  $('#days').innerHTML = days.map((d, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${i === 0 ? 'Today' : d.toLocaleDateString('en-US', {weekday:'short'})}<b>${d.getDate()}</b></button>`).join('');
  $('#typeChips').innerHTML = [['all', 'All'], ...Object.entries(TYPES).map(([k, t]) => [k, t.name])].map(([k, l]) => `<button type="button" data-k="${k}" aria-pressed="${k === 'all'}">${l}</button>`).join('');
  $('#coach').innerHTML = '<option value="all">All coaches</option>' + Object.entries(COACHES).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');

  const allUpcoming = () => days.flatMap(dayClasses);
  function draw() {
    const nowM = new Date().getHours() * 60 + new Date().getMinutes();
    const coach = $('#coach').value;
    const list = dayClasses(days[dayIdx]).filter(c => (type === 'all' || c.type === type) && (coach === 'all' || c.coach === coach));
    schedEl.innerHTML = list.length ? list.map(c => {
      const left = spotsLeft(c), mine = booked.includes(c.key), past = dayIdx === 0 && c.start <= nowM;
      const pct = Math.round((c.cap - left) / c.cap * 100);
      return `<div class="cls">
        <div class="t">${fmt(c.start)}<small>${c.len} min</small></div>
        <div><h3><i style="background:${TYPES[c.type].color}"></i>${TYPES[c.type].name}</h3><div class="muted">${COACHES[c.coach]}</div></div>
        <div class="cap ${left <= 3 ? 'low' : ''}">${left > 0 ? `${left} of ${c.cap} spots left` : 'Full · join waitlist'}<div><span style="width:${pct}%"></span></div></div>
        ${past ? '<span class="muted">Started</span>' : mine ? `<button class="btn ghost" type="button" data-cancel="${c.key}">Cancel</button>`
          : `<button class="btn ${left > 0 ? 'blue' : 'ghost'}" type="button" data-book="${c.key}" ${left > 0 ? '' : 'disabled'}>${left > 0 ? 'Book spot' : 'Full'}</button>`}
      </div>`;
    }).join('') : '<p class="muted" style="padding:20px 0">No classes match. Try another day or clear the filters.</p>';

    const mineList = allUpcoming().filter(c => booked.includes(c.key));
    $('#mine').innerHTML = mineList.length ? mineList.map(c => `<li><b>${TYPES[c.type].name}</b> · ${c.date.toLocaleDateString('en-US', {weekday:'short', month:'short', day:'numeric'})}, ${fmt(c.start)}<br><span class="muted">${COACHES[c.coach]}</span></li>`).join('')
      : '<li class="muted">No classes booked yet.</li>';
    store.set('booked', booked);
  }
  $('#days').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    dayIdx = +b.dataset.i;
    $('#days').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    draw();
  });
  $('#typeChips').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    type = b.dataset.k;
    $('#typeChips').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    draw();
  });
  $('#coach').addEventListener('change', draw);
  schedEl.addEventListener('click', e => {
    const b = e.target.closest('[data-book]'), c = e.target.closest('[data-cancel]');
    if (b) booked.push(b.dataset.book);
    else if (c) booked = booked.filter(k => k !== c.dataset.cancel);
    else return;
    draw();
  });
  addEventListener('claude:export', e => e.detail.setRows('#classes', allUpcoming().map(c => ({
    Date: ymd(c.date), Time: fmt(c.start), Class: TYPES[c.type].name, Coach: COACHES[c.coach], Minutes: c.len, 'Spots left': spotsLeft(c), Booked: booked.includes(c.key) ? 'Yes' : ''}))));
  draw();
}

// ---------- Pricing ----------
const plansEl = $('#plans');
if (plansEl) {
  let annual = false;
  const PLANS = [
    {name:'Drop-in', m:28, a:28, unit:'per class', feats:['Any class, any day','Book up to 7 days ahead','Towel and locker included'], cta:'Buy a class'},
    {name:'Starter', m:119, a:99, unit:'per month', feats:['8 classes a month','Book up to 14 days ahead','1 guest pass a month','Freeze up to 1 month a year'], cta:'Choose Starter'},
    {name:'Unlimited', m:159, a:132, unit:'per month', pick:true, feats:['Unlimited classes','Book up to 21 days ahead','2 guest passes a month','Quarterly progress check-in','10% off at the shop'], cta:'Go Unlimited'},
  ];
  function draw() {
    plansEl.innerHTML = PLANS.map(p => `<div class="plan ${p.pick ? 'pick' : ''}">
      <h3>${p.name}${p.pick ? ' · most popular' : ''}</h3>
      <div class="amt">$${annual ? p.a : p.m} <small>${p.unit}</small></div>
      <div class="muted">${annual && p.a !== p.m ? `Billed $${p.a * 12} a year, save $${(p.m - p.a) * 12}` : p.unit === 'per class' ? 'No commitment' : 'Billed monthly, cancel any time'}</div>
      <ul>${p.feats.map(f => `<li>${f}</li>`).join('')}</ul>
      <a class="btn" href="#trial">${p.cta}</a>
    </div>`).join('');
  }
  $('#toggle').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    annual = b.dataset.v === 'a';
    $('#toggle').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    draw();
  });
  draw();
  $('#tType').innerHTML = Object.values(TYPES).map(t => `<option>${t.name}</option>`).join('');
  $('#trialForm').addEventListener('submit', e => {
    e.preventDefault();
    if (!e.target.checkValidity()) { $('#tErr').textContent = 'Please fill in your name and a valid email.'; e.target.reportValidity(); return; }
    $('#tErr').textContent = '';
    $('#tOk').hidden = false;
    $('#tOkText').textContent = `You're in, ${$('#tFirst').value.trim()}. Your free ${$('#tType').value} class pass is on its way to ${$('#tEmail').value.trim()}. Arrive 10 minutes early and we'll show you around.`;
    e.target.reset();
    e.target.hidden = true;
  });
  $('#tAgain').addEventListener('click', () => { $('#tOk').hidden = true; $('#trialForm').hidden = false; });
}
}
