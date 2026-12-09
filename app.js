'use strict';

/* ============ Constants ============ */
const KEY = 'habits.v1';
const TIPUS = { boolea: 'Sí/No', comptador: 'Comptador', opcions: "Llista d'opcions", nota: 'Fet amb nota' };
const DIES_C = ['dl', 'dt', 'dc', 'dj', 'dv', 'ds', 'dg'];          // dilluns primer
const DIES_L = ['diumenge', 'dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte'];
const MESOS = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];
const MESOS_C = ['gen.', 'febr.', 'març', 'abr.', 'maig', 'juny', 'jul.', 'ag.', 'set.', 'oct.', 'nov.', 'des.'];
const H_COLS = ['id', 'nom', 'tag', 'icona', 'tipus', 'opcions', 'ordre', 'arxivat', 'creat'];
const H_COLS_V1 = ['id', 'nom', 'tag', 'tipus', 'opcions', 'ordre', 'arxivat', 'creat'];   // fitxers exportats abans de les icones

/* Icones d'hàbit (traç, 24×24) */
const ICONES = {
  pastilla: { nom: 'Pastilla', svg: '<rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="M9.5 9.5l5 5"/>' },
  crema: { nom: 'Crema', svg: '<path d="M6 3h12M6.8 3.6 9 15.5h6l2.2-11.9M10 7.5h4"/><rect x="9.3" y="15.5" width="5.4" height="5.2" rx="1.2"/>' },
  dominades: { nom: 'Dominades', svg: '<path d="M3 3.5h18M8 3.5l2.5 8M16 3.5l-2.5 8M10.5 11.5h3M12 11.5V16M12 16l-2 5M12 16l2 5"/><circle cx="12" cy="8.3" r="1.7"/>' },
  estiraments: { nom: 'Estiraments', svg: '<circle cx="8.5" cy="5.5" r="1.8"/><path d="M9.3 7.8Q12 12 11 15.5M9.6 8.4Q14 6 17.5 2.8M9.2 8.8Q7 11 5 11.5M11 15.5l-3 5.5M11 15.5l4.5 5"/>' },
  peses: { nom: 'Peses', svg: '<path d="M7 6.5v11M4.3 9v6M17 6.5v11M19.7 9v6M7 12h10"/>' },
  nedar: { nom: 'Natació', svg: '<circle cx="17" cy="6.5" r="1.8"/><path d="M3 11.5l5-3.5 4.5 3 3-2M2 16c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5M2 20c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5"/>' },
  bici: { nom: 'Bici', svg: '<circle cx="5.5" cy="16" r="3.5"/><circle cx="18.5" cy="16" r="3.5"/><path d="M5.5 16 9.5 9h6.5l2.5 7M9.5 9l2.5 7 4-7M8 7.5h3M16 9l-1-3h2.5"/>' },
  pingpong: { nom: 'Ping-pong', svg: '<circle cx="9.5" cy="9.5" r="6.3" fill="currentColor" fill-opacity=".18"/><rect x="12.6" y="14.9" width="7.8" height="3.2" rx="1.4" transform="rotate(45 16.5 16.5)"/><circle cx="19.3" cy="4.7" r="1.9" fill="currentColor"/>' },
  aigua: { nom: 'Got d\'aigua', svg: '<path d="M5.5 3h13l-1.7 17.1a1 1 0 0 1-1 .9H8.2a1 1 0 0 1-1-.9z"/><path d="M6.4 10.5c1.9-1 3.7 1 5.6 0s3.7-1 5.6 0l-.8 9.6a1 1 0 0 1-1 .9H8.2a1 1 0 0 1-1-.9z" fill="currentColor" fill-opacity=".2"/>' },
};
const svgIcona = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONES[k].svg}</svg>`;
// Cercle identificatiu: la icona si n'hi ha, si no el tag
const marca = h => h.icona && ICONES[h.icona] ? svgIcona(h.icona) : esc(h.tag);

function anell(pct) {
  return `<svg class="anell" viewBox="0 0 24 24" role="img" aria-label="${pct}% fet aquesta setmana">
    <circle cx="12" cy="12" r="9" class="a-fons"/>
    ${pct > 0 ? `<circle cx="12" cy="12" r="9" class="a-ple" pathLength="100" stroke-dasharray="${pct} 100" transform="rotate(-90 12 12)"/>` : ''}</svg>`;
}
const R_COLS = ['data', 'habit_id', 'habit_nom', 'valor'];

/* ============ Dades ============ */
let db = carregar();

function carregar() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && Array.isArray(d.habits)) return { habits: d.habits, records: d.records || {} };
  } catch (e) { /* dades buides o navegador sense emmagatzematge */ }
  return { habits: [], records: {} };
}
function desar() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); }
  catch (e) { toast("No s'han pogut desar les dades"); }
}

/* ============ Dates (sempre text AAAA-MM-DD, hora local) ============ */
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const add = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
const avui = () => ymd(new Date());
const dilluns = s => { const d = parse(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ymd(d); };
const deMes = m => (/^[aeiou]/.test(m) ? "d'" : 'de ') + m;
const dataLlarga = s => { const d = parse(s); return `${DIES_L[d.getDay()]} ${d.getDate()} ${deMes(MESOS[d.getMonth()])}`; };
const dataCurta = s => { const d = parse(s); return `${DIES_C[(d.getDay() + 6) % 7]} ${d.getDate()} ${MESOS_C[d.getMonth()]}`; };
const esData = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && ymd(parse(s)) === s;

/* ============ Registres ============ */
const valor = (dia, id) => db.records[dia] ? db.records[dia][id] : undefined;
const fet = v => v !== undefined && v !== null && v !== '' && v !== false && v !== 0;

function posar(dia, id, v) {
  if (!fet(v)) {
    if (db.records[dia]) {
      delete db.records[dia][id];
      if (!Object.keys(db.records[dia]).length) delete db.records[dia];
    }
  } else {
    (db.records[dia] = db.records[dia] || {})[id] = v;
  }
  desar();
}

const actius = () => db.habits.filter(h => !h.arxivat).sort((a, b) => a.ordre - b.ordre);
const delDia = dia => actius().filter(h => h.creat <= dia);
const habit = id => db.habits.find(h => h.id === id);

function textValor(h, v) {
  if (!fet(v)) return h.tipus === 'comptador' ? '0' : h.tipus === 'opcions' ? 'Sense valor' : 'No fet';
  if (h.tipus === 'boolea') return 'Fet';
  return String(v);
}

function ratxes(h) {
  const t = avui();
  let cur = 0, d = t;
  if (!fet(valor(d, h.id))) d = add(d, -1);
  while (d >= h.creat && fet(valor(d, h.id))) { cur++; d = add(d, -1); }
  let max = 0, run = 0;
  for (let x = h.creat; x <= t; x = add(x, 1)) {
    if (fet(valor(x, h.id))) { run++; if (run > max) max = run; } else run = 0;
  }
  let dies = 0, fets = 0;
  for (let x = add(t, -29); x <= t; x = add(x, 1)) {
    if (x < h.creat) continue;
    dies++; if (fet(valor(x, h.id))) fets++;
  }
  return { cur, max, pct: dies ? Math.round(100 * fets / dies) : 0 };
}

/* ============ Tema clar/fosc ============ */
const KEY_TEMA = 'habits.tema';
const sistemaFosc = () => window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
let tema;
try { tema = localStorage.getItem(KEY_TEMA); } catch (e) { tema = null; }
if (tema !== 'clar' && tema !== 'fosc') tema = sistemaFosc() ? 'fosc' : 'clar';
function aplicarTema() {
  document.documentElement.dataset.tema = tema;
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => { m.content = tema === 'fosc' ? '#262624' : '#FAF9F5'; m.removeAttribute('media'); });
}
aplicarTema();
const ICO_LLUNA = '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
const ICO_SOL = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/></svg>';
const botoTema = () => `<button class="icon" data-act="tema" aria-label="${tema === 'fosc' ? 'Mode clar' : 'Mode fosc'}">${tema === 'fosc' ? ICO_SOL : ICO_LLUNA}</button>`;

/* ============ Estat de la interfície ============ */
const st = {
  tab: 'dia', vista: 'dia',
  dia: avui(), setmana: dilluns(avui()),
  habitId: null, mode: 'setmana', detSetmana: dilluns(avui()), detMes: avui().slice(0, 7), detSel: null,
};

/* ============ Utilitats ============ */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = s => document.querySelector(s);
const ICO_AJUSTOS = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';

let toastT;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2600);
}

/* ============ Pintat ============ */
function render() {
  const v = $('#view');
  if (st.vista === 'dia') v.innerHTML = vistaDia();
  else if (st.vista === 'setmana') v.innerHTML = vistaSetmana();
  else if (st.vista === 'habits') v.innerHTML = vistaHabits();
  else if (st.vista === 'detall') v.innerHTML = vistaDetall();
  document.querySelectorAll('.tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === st.tab));
}

/* ---- Pantalla B: Dia ---- */
function vistaDia() {
  const t = avui(), dia = st.dia, d = parse(dia);
  const hs = delDia(dia);
  const nFets = hs.filter(h => fet(valor(dia, h.id))).length;
  const inici = dilluns(dia);

  let dies = '';
  for (let i = 0; i < 7; i++) {
    const x = add(inici, i), xs = delDia(x);
    const pct = xs.length ? 100 * xs.filter(h => fet(valor(x, h.id))).length / xs.length : 0;
    dies += `<button class="d ${x === dia ? 'sel' : ''} ${x === t ? 'avui' : ''}" data-act="anar-dia" data-dia="${x}" ${x > t ? 'disabled' : ''}
      aria-label="${dataLlarga(x)}"><span class="dn">${DIES_C[i]}</span><span class="dd">${parse(x).getDate()}</span>
      <span class="prog"><i style="width:${pct}%"></i></span></button>`;
  }

  let cos;
  if (!db.habits.length || !actius().length) {
    cos = `<div class="empty"><p>Encara no tens cap hàbit.</p><button class="pill solid" data-act="tab" data-tab="habits">Crea el primer hàbit</button></div>`;
  } else if (!hs.length) {
    cos = `<div class="empty"><p>Cap hàbit actiu aquest dia.</p></div>`;
  } else {
    cos = `<ul class="cards">${hs.map(h => targeta(h, dia)).join('')}</ul>`;
  }

  return `
  <header class="top">
    <h1>${MESOS[d.getMonth()]} ${d.getFullYear()}</h1>
    <div class="top-actions">
      ${dia !== t ? '<button class="pill" data-act="avui">Avui</button>' : ''}
      ${botoTema()}<button class="icon" data-act="ajustos" aria-label="Ajustos">${ICO_AJUSTOS}</button>
    </div>
  </header>
  <div class="strip">
    <button class="nav" data-act="dia-mou" data-n="-1" aria-label="Dia anterior">‹</button>
    <div class="days">${dies}</div>
    <button class="nav" data-act="dia-mou" data-n="1" aria-label="Dia següent" ${dia >= t ? 'disabled' : ''}>›</button>
  </div>
  <p class="subtitle">${dataLlarga(dia)}${hs.length ? ` · <b>${nFets} de ${hs.length}</b> fets` : ''}</p>
  ${cos}`;
}

function targeta(h, dia) {
  const v = valor(dia, h.id), ok = fet(v);
  let ctrl = '';
  if (h.tipus === 'boolea') {
    ctrl = `<button class="chk ${ok ? 'on' : ''}" data-act="toggle" data-id="${h.id}" aria-label="${ok ? 'Desmarcar' : 'Marcar'} ${esc(h.nom)}" aria-pressed="${ok}">${ok ? '✓' : ''}</button>`;
  } else if (h.tipus === 'comptador') {
    ctrl = `${ok ? `<button class="minus" data-act="menys" data-id="${h.id}" aria-label="Restar 1">−</button>` : ''}
      <button class="plus" data-act="mes" data-id="${h.id}" aria-label="Sumar 1 a ${esc(h.nom)}">+</button>`;
  } else {
    // Llista d'opcions i Fet amb nota: el valor es veu sota el nom; el control només mostra si està fet.
    const act = h.tipus === 'opcions' ? 'opcio' : 'nota';
    ctrl = `<button class="chk ${ok ? 'on' : ''}" data-act="${act}" data-id="${h.id}" aria-label="${esc(h.nom)}: ${ok ? 'fet, toca per canviar' : 'marcar'}">${ok ? '✓' : ''}</button>`;
  }
  // Tres estats: no fet (gris), a mig fer (comptador amb valor), fet (accent)
  const estat = !ok ? '' : h.tipus === 'comptador' ? 'mig' : 'fet';
  return `<li class="card ${estat}">
    <span class="tag" aria-hidden="true">${marca(h)}</span>
    <button class="info" data-act="detall" data-id="${h.id}">
      <span class="nom">${esc(h.nom)}</span><span class="estat">${esc(textValor(h, v))}</span>
    </button>
    <div class="ctrl">${ctrl}</div>
  </li>`;
}

/* ---- Pantalla D: Setmana (tots els hàbits) ---- */
function vistaSetmana() {
  const t = avui(), ini = st.setmana, fi = add(ini, 6);
  const hs = actius().filter(h => h.creat <= fi);
  const a = parse(ini), b = parse(fi);
  const rang = a.getMonth() === b.getMonth()
    ? `${a.getDate()}–${b.getDate()} ${MESOS_C[b.getMonth()]}`
    : `${a.getDate()} ${MESOS_C[a.getMonth()]} – ${b.getDate()} ${MESOS_C[b.getMonth()]}`;

  let head = '<th class="hcol"></th>';
  for (let i = 0; i < 7; i++) {
    const x = add(ini, i);
    head += `<th class="${x === t ? 'avui' : ''}">${DIES_C[i]}<b>${parse(x).getDate()}</b></th>`;
  }
  const files = hs.map(h => {
    let tds = '', elegibles = 0, fets = 0;
    for (let i = 0; i < 7; i++) {
      const x = add(ini, i);
      if (x > t || x < h.creat) { tds += '<td><span class="cell buit" aria-hidden="true"></span></td>'; continue; }
      const v = valor(x, h.id);
      elegibles++; if (fet(v)) fets++;
      let txt, cls = '';
      if (!fet(v)) { txt = '·'; cls = 'buit'; }
      else if (h.tipus === 'comptador') txt = v;
      else txt = '<span class="ok">✓</span>';
      tds += `<td><button class="cell ${cls}" data-act="anar-dia" data-dia="${x}" aria-label="${esc(h.nom)}, ${dataLlarga(x)}: ${esc(textValor(h, v))}">${txt}</button></td>`;
    }
    const pct = elegibles ? Math.round(100 * fets / elegibles) : 0;
    return `<tr><th><div class="hcel">${anell(pct)}<button class="hn" data-act="detall" data-id="${h.id}">${esc(h.nom)}</button></div></th>${tds}</tr>`;
  }).join('');

  return `
  <header class="top"><h1>Setmana</h1>
    <div class="top-actions">${ini !== dilluns(t) ? '<button class="pill" data-act="set-avui">Aquesta</button>' : ''}
    ${botoTema()}<button class="icon" data-act="ajustos" aria-label="Ajustos">${ICO_AJUSTOS}</button></div>
  </header>
  <div class="weekhead">
    <button class="nav" data-act="set-mou" data-n="-7" aria-label="Setmana anterior">‹</button>
    <strong>${rang} ${b.getFullYear()}</strong>
    <button class="nav" data-act="set-mou" data-n="7" aria-label="Setmana següent" ${fi >= t ? 'disabled' : ''}>›</button>
  </div>
  ${hs.length ? `<table class="grid"><thead><tr>${head}</tr></thead><tbody>${files}</tbody></table>`
    : '<div class="empty"><p>No hi ha hàbits en aquesta setmana.</p></div>'}`;
}

/* ---- Pantalla A: Hàbits ---- */
function vistaHabits() {
  const act = actius(), arx = db.habits.filter(h => h.arxivat);
  const fila = (h, i, n) => `<li class="row">
    <span class="tag" aria-hidden="true">${marca(h)}</span>
    <button class="info" data-act="detall" data-id="${h.id}"><span class="nom">${esc(h.nom)}</span>
      <span class="estat">${TIPUS[h.tipus]}${h.tipus === 'opcions' ? ' · ' + esc(h.opcions.join(', ')) : ''}</span></button>
    <div class="acts">
      ${h.arxivat
        ? `<button data-act="desarxivar" data-id="${h.id}" aria-label="Recuperar">↺</button>
           <button data-act="esborrar" data-id="${h.id}" aria-label="Esborrar">🗑</button>`
        : `<button data-act="amunt" data-id="${h.id}" aria-label="Amunt" ${i === 0 ? 'disabled' : ''}>↑</button>
           <button data-act="avall" data-id="${h.id}" aria-label="Avall" ${i === n - 1 ? 'disabled' : ''}>↓</button>
           <button data-act="editar" data-id="${h.id}" aria-label="Editar">✎</button>`}
    </div></li>`;
  return `
  <header class="top"><h1>Hàbits</h1>
    <div class="top-actions">${botoTema()}<button class="icon" data-act="ajustos" aria-label="Ajustos">${ICO_AJUSTOS}</button></div>
  </header>
  ${act.length ? `<ul class="list">${act.map((h, i) => fila(h, i, act.length)).join('')}</ul>`
    : '<div class="empty"><p>Encara no tens cap hàbit.</p></div>'}
  <button class="btn-main" data-act="nou">+ Nou hàbit</button>
  ${arx.length ? `<h2 class="sec">Arxivats</h2><ul class="list">${arx.map(h => fila(h)).join('')}</ul>` : ''}`;
}

/* ---- Pantalla C: Detall d'un hàbit ---- */
function nivell(h, v, maxMes) {
  if (!fet(v)) return 0;
  if (h.tipus !== 'comptador') return 4;
  return Math.max(1, Math.ceil(4 * v / Math.max(maxMes, 1)));
}

function vistaDetall() {
  const h = habit(st.habitId);
  if (!h) { st.vista = st.tab; return vistaHabits(); }
  const t = avui(), r = ratxes(h);
  let cos = '';

  if (st.mode === 'setmana') {
    const ini = st.detSetmana, fi = add(ini, 6);
    let max = 0;
    for (let i = 0; i < 7; i++) { const v = valor(add(ini, i), h.id); if (typeof v === 'number' && v > max) max = v; }
    let cel = '';
    for (let i = 0; i < 7; i++) {
      const x = add(ini, i), v = valor(x, h.id);
      const off = x > t || x < h.creat;
      let txt = '';
      if (!off) txt = !fet(v) ? '·' : h.tipus === 'comptador' ? v : h.tipus === 'opcions' ? esc(v) : '✓';
      cel += `<button class="c ${off ? 'off' : 'l' + nivell(h, v, max)} ${x === t ? 'avui' : ''} ${x === st.detSel ? 'sel' : ''}"
        data-act="det-sel" data-dia="${x}" ${off ? 'disabled' : ''}><small>${DIES_C[i]} ${parse(x).getDate()}</small><em>${txt}</em></button>`;
    }
    const a = parse(ini), b = parse(fi);
    cos = `<div class="weekhead">
      <button class="nav" data-act="det-mou" data-n="-7" aria-label="Setmana anterior">‹</button>
      <strong>${a.getDate()} ${MESOS_C[a.getMonth()]} – ${b.getDate()} ${MESOS_C[b.getMonth()]}</strong>
      <button class="nav" data-act="det-mou" data-n="7" aria-label="Setmana següent" ${fi >= t ? 'disabled' : ''}>›</button>
    </div><div class="cal wk">${cel}</div>`;
  } else {
    const [y, m] = st.detMes.split('-').map(Number);
    const primer = `${st.detMes}-01`, nDies = new Date(y, m, 0).getDate();
    let max = 0;
    for (let i = 1; i <= nDies; i++) { const v = valor(`${st.detMes}-${pad(i)}`, h.id); if (typeof v === 'number' && v > max) max = v; }
    let cel = DIES_C.map(d => `<span class="wd">${d}</span>`).join('');
    const buit = (parse(primer).getDay() + 6) % 7;
    for (let i = 0; i < buit; i++) cel += '<span></span>';
    for (let i = 1; i <= nDies; i++) {
      const x = `${st.detMes}-${pad(i)}`, v = valor(x, h.id), off = x > t || x < h.creat;
      cel += `<button class="c ${off ? 'off' : 'l' + nivell(h, v, max)} ${x === t ? 'avui' : ''} ${x === st.detSel ? 'sel' : ''}"
        data-act="det-sel" data-dia="${x}" ${off ? 'disabled' : ''} aria-label="${dataLlarga(x)}: ${esc(textValor(h, v))}">${i}</button>`;
    }
    const seguent = `${st.detMes}-${pad(nDies)}` >= t;
    cos = `<div class="weekhead">
      <button class="nav" data-act="mes-mou" data-n="-1" aria-label="Mes anterior">‹</button>
      <strong style="text-transform:capitalize">${MESOS[m - 1]} ${y}</strong>
      <button class="nav" data-act="mes-mou" data-n="1" aria-label="Mes següent" ${seguent ? 'disabled' : ''}>›</button>
    </div><div class="cal">${cel}</div>`;
  }

  const sel = st.detSel && st.detSel <= t && st.detSel >= h.creat
    ? `<div class="selinfo"><p><b>${dataLlarga(st.detSel)}</b><br>${esc(textValor(h, valor(st.detSel, h.id)))}</p>
       <button class="pill" data-act="anar-dia" data-dia="${st.detSel}">Anar al dia</button></div>` : '';

  // Historial: últims 14 dies
  let hist = '';
  for (let i = 0; i < 14; i++) {
    const x = add(t, -i);
    if (x < h.creat) break;
    hist += `<li><span>${dataCurta(x)}</span><span>${esc(textValor(h, valor(x, h.id)))}</span></li>`;
  }

  // Recompte d'opcions (30 dies)
  let recompte = '';
  if (h.tipus === 'opcions') {
    const c = Object.fromEntries(h.opcions.map(o => [o, 0]));
    for (let i = 0; i < 30; i++) { const v = valor(add(t, -i), h.id); if (v in c) c[v]++; }
    const mx = Math.max(1, ...Object.values(c));
    recompte = `<h2 class="sec">Opcions · últims 30 dies</h2><div class="counts">${h.opcions.map(o =>
      `<div><span>${esc(o)}</span><span class="bar"><i style="width:${100 * c[o] / mx}%"></i></span><b>${c[o]}</b></div>`).join('')}</div>`;
  }

  return `
  <header class="top">
    <button class="icon" data-act="enrere" aria-label="Enrere" style="font-size:1.6rem">‹</button>
    <h1 class="small" style="flex:1">${esc(h.nom)}</h1>
    ${botoTema()}
    <button class="icon" data-act="ajustos" aria-label="Ajustos">${ICO_AJUSTOS}</button>
    <button class="icon" data-act="editar" data-id="${h.id}" aria-label="Editar">✎</button>
  </header>
  <div class="metrics">
    <div class="metric"><b>${r.cur}</b><span>ratxa actual</span></div>
    <div class="metric"><b>${r.max}</b><span>ratxa màxima</span></div>
    <div class="metric"><b>${r.pct}%</b><span>fets (30 dies)</span></div>
  </div>
  <div class="seg" role="tablist">
    <button class="${st.mode === 'setmana' ? 'on' : ''}" data-act="mode" data-mode="setmana">Setmana</button>
    <button class="${st.mode === 'mes' ? 'on' : ''}" data-act="mode" data-mode="mes">Mes</button>
  </div>
  ${cos}
  ${sel}
  ${recompte}
  <h2 class="sec">Últims dies</h2>
  <ul class="hist">${hist}</ul>`;
}

/* ============ Fulls (diàlegs) ============ */
function obrir(html) {
  $('#sheet .sheet').innerHTML = html;
  $('#sheet').hidden = false;
  const f = $('#sheet .sheet input, #sheet .sheet textarea');
  if (f) setTimeout(() => f.focus(), 50);
}
function tancar() { $('#sheet').hidden = true; $('#sheet .sheet').innerHTML = ''; }

let confirmar_cb = null;
function confirmar(titol, text, boto, cb) {
  confirmar_cb = cb;
  obrir(`<h2>${esc(titol)}</h2><p>${text}</p>
    <button class="btn-main" data-act="confirmar-si">${esc(boto)}</button>
    <button class="btn-sec" data-act="tancar">Cancel·la</button>`);
}

function fullNota(id) {
  const h = habit(id), v = valor(st.dia, id);
  obrir(`<h2>${esc(h.nom)}</h2><p style="color:var(--suau)">${dataLlarga(st.dia)}</p>
    <form data-form="nota" data-id="${id}">
      <label class="field"><span>Què has fet?</span><textarea name="text" maxlength="500">${esc(v || '')}</textarea></label>
      <p class="err" id="err"></p>
      <button class="btn-main" type="submit">Desa</button>
      ${fet(v) ? '<button class="btn-sec" type="button" data-act="nota-treu">Desmarca (esborra la nota)</button>' : ''}
      <button class="btn-sec" type="button" data-act="tancar">Cancel·la</button>
    </form>`);
}

function fullOpcions(id) {
  const h = habit(id), v = valor(st.dia, id);
  obrir(`<h2>${esc(h.nom)}</h2><p style="color:var(--suau)">${dataLlarga(st.dia)}</p>
    ${h.opcions.map((o, i) => `<button class="btn-sec ${o === v ? 'on' : ''}" data-act="opcio-tria" data-id="${id}" data-i="${i}">${esc(o)}</button>`).join('')}
    ${fet(v) ? `<button class="btn-sec btn-perill" data-act="opcio-tria" data-id="${id}" data-i="-1">Desmarca</button>` : ''}
    <button class="btn-sec" data-act="tancar">Cancel·la</button>`);
}

const inicials = nom => nom.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase();

function fullHabit(id) {
  const h = id ? habit(id) : null;
  const tipus = Object.entries(TIPUS).map(([k, txt]) => `<label><input type="radio" name="tipus" value="${k}"
    ${(h ? h.tipus : 'boolea') === k ? 'checked' : ''} ${h ? 'disabled' : ''}>${txt}</label>`).join('');
  obrir(`<h2>${h ? 'Edita l’hàbit' : 'Nou hàbit'}</h2>
    <form data-form="habit" data-id="${h ? h.id : ''}" novalidate>
      <label class="field"><span>Nom</span><input name="nom" maxlength="40" value="${h ? esc(h.nom) : ''}" autocomplete="off"></label>
      <label class="field"><span>Tag</span><input name="tag" maxlength="3" value="${h ? esc(h.tag) : ''}" autocomplete="off"
        data-auto="${h ? '0' : '1'}" style="text-transform:uppercase;max-width:120px"><small>Inicials o nemotècnic, fins a 3 caràcters.</small></label>
      <label class="field"><span>Data d'inici</span><input type="date" name="creat" value="${h ? h.creat : avui()}" max="${avui()}" style="max-width:200px">
        <small>Des d'aquest dia l'hàbit apareix i es pot marcar.</small></label>
      <div class="field"><span>Icona</span><div class="icones">
        <label title="Sense icona (es mostra el tag)"><input type="radio" name="icona" value="" ${!h || !h.icona ? 'checked' : ''}><span class="ic-tag">Tag</span></label>
        ${Object.entries(ICONES).map(([k, ic]) => `<label title="${ic.nom}"><input type="radio" name="icona" value="${k}" ${h && h.icona === k ? 'checked' : ''}>${svgIcona(k)}<span class="sr">${ic.nom}</span></label>`).join('')}
      </div><small>Es mostra al cercle de l'hàbit; sense icona, s'hi mostra el tag.</small></div>
      <div class="field"><span>Tipus</span><div class="tipus">${tipus}</div>
        ${h ? '<small>El tipus no es pot canviar un cop creat.</small>' : ''}</div>
      <label class="field" id="f-opcions" ${(h ? h.tipus : 'boolea') === 'opcions' ? '' : 'hidden'}><span>Opcions</span>
        <textarea name="opcions" placeholder="Una opció per línia">${h && h.opcions ? esc(h.opcions.join('\n')) : ''}</textarea>
        <small>Mínim 2, una per línia.</small></label>
      <p class="err" id="err"></p>
      <button class="btn-main" type="submit">${h ? 'Desa els canvis' : 'Crea l’hàbit'}</button>
      ${h ? `<button class="btn-sec" type="button" data-act="${h.arxivat ? 'desarxivar' : 'arxivar'}" data-id="${h.id}">${h.arxivat ? 'Recupera' : 'Arxiva'}</button>
             <button class="btn-sec btn-perill" type="button" data-act="esborrar" data-id="${h.id}">Esborra l’hàbit i els registres</button>` : ''}
      <button class="btn-sec" type="button" data-act="tancar">Cancel·la</button>
    </form>`);
}

function fullAjustos() {
  const nReg = Object.values(db.records).reduce((s, r) => s + Object.keys(r).length, 0);
  obrir(`<h2>Dades</h2>
    <p>${db.habits.length} hàbits · ${nReg} registres, desats en aquest navegador.</p>
    <button class="btn-main" data-act="exportar">Exporta (2 fitxers CSV)</button>
    <button class="btn-sec" data-act="importar">Importa CSV…</button>
    <p style="color:var(--suau);font-size:.85rem;margin-top:8px">Tria alhora <b>habits.csv</b> i <b>registres.csv</b>. Importar substitueix totes les dades actuals.</p>
    <button class="btn-sec btn-perill" data-act="esborrar-tot">Esborra totes les dades</button>
    <button class="btn-sec" data-act="tancar">Tanca</button>`);
}

/* ============ CSV ============ */
const q = v => { v = v == null ? '' : String(v); return /[",;\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
const aCSV = files => '﻿' + files.map(r => r.map(q).join(',')).join('\r\n') + '\r\n';

function llegirCSV(text) {
  text = text.replace(/^﻿/, '');
  const primera = text.split(/\r?\n/, 1)[0];
  const sep = primera.includes(';') && !primera.includes(',') ? ';' : ',';   // Excel en català/castellà desa amb ;
  const rows = []; let row = [], f = '', dins = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (dins) {
      if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else dins = false; }
      else f += c;
    } else if (c === '"') dins = true;
    else if (c === sep) { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(f); rows.push(row); row = []; f = '';
    } else f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(c => c.trim() !== ''));
}

function descarregar(nom, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function exportar() {
  const hs = [H_COLS, ...db.habits.map(h => [h.id, h.nom, h.tag, h.icona || '', h.tipus, (h.opcions || []).join('|'), h.ordre, h.arxivat ? 1 : 0, h.creat])];
  const rs = [R_COLS];
  Object.keys(db.records).sort().forEach(d => {
    Object.entries(db.records[d]).forEach(([id, v]) => {
      const h = habit(id);
      if (h) rs.push([d, id, h.nom, v === true ? 1 : v]);
    });
  });
  const sufix = avui();
  descarregar(`habits-${sufix}.csv`, aCSV(hs));
  setTimeout(() => descarregar(`registres-${sufix}.csv`, aCSV(rs)), 500);
  toast('Exportats 2 fitxers');
}

function validarImport(textos) {
  const errs = [];
  let tH = null, tR = null;
  for (const { nom, rows } of textos) {
    const cap = (rows[0] || []).map(c => c.trim().toLowerCase());
    if (cap.join() === H_COLS.join()) tH = { nom, rows };
    else if (cap.join() === H_COLS_V1.join()) tH = { nom, rows: rows.map((r, i) => [r[0], r[1], r[2], i ? '' : 'icona', ...r.slice(3)]) };
    else if (cap.join() === R_COLS.join()) tR = { nom, rows };
    else errs.push(`${nom}: capçalera no reconeguda.`);
  }
  if (!tH) errs.push('Falta el fitxer d’hàbits (capçalera: ' + H_COLS.join(', ') + ').');
  if (!tR) errs.push('Falta el fitxer de registres (capçalera: ' + R_COLS.join(', ') + ').');
  if (errs.length) return { errs };

  const habits = [], ids = new Set();
  tH.rows.slice(1).forEach((r, i) => {
    const fila = `${tH.nom}, fila ${i + 2}`;
    const [id, nom, tag, icona, tipus, opc, ordre, arx, creat] = r.map(c => (c || '').trim());
    if (!id) return errs.push(`${fila}: falta l’id.`);
    if (ids.has(id)) return errs.push(`${fila}: id repetit (${id}).`);
    if (!nom) return errs.push(`${fila}: falta el nom.`);
    if (!TIPUS[tipus]) return errs.push(`${fila}: tipus "${tipus}" no vàlid (boolea, comptador, opcions, nota).`);
    if (!esData(creat)) return errs.push(`${fila}: data "creat" no vàlida (AAAA-MM-DD).`);
    if (icona && !ICONES[icona]) return errs.push(`${fila}: icona "${icona}" no vàlida (${Object.keys(ICONES).join(', ')} o buida).`);
    const opcions = tipus === 'opcions' ? opc.split('|').map(s => s.trim()).filter(Boolean) : [];
    if (tipus === 'opcions' && opcions.length < 2) return errs.push(`${fila}: calen almenys 2 opcions separades per |.`);
    ids.add(id);
    habits.push({ id, nom, tag: (tag || inicials(nom)).slice(0, 3).toUpperCase(), icona, tipus, opcions,
      frequencia: 'diari', ordre: ordre !== '' && !isNaN(ordre) ? Number(ordre) : i, arxivat: arx === '1' || arx.toLowerCase() === 'true', creat });
  });

  const records = {};
  tR.rows.slice(1).forEach((r, i) => {
    const fila = `${tR.nom}, fila ${i + 2}`;
    const [data, id, , val] = r.map(c => (c || '').trim());
    if (!esData(data)) return errs.push(`${fila}: data "${data}" no vàlida (AAAA-MM-DD).`);
    const h = habits.find(x => x.id === id);
    if (!h) return errs.push(`${fila}: l’hàbit "${id}" no existeix al fitxer d’hàbits.`);
    let v;
    if (h.tipus === 'boolea') {
      if (!['1', 'true', 'sí', 'si'].includes(val.toLowerCase())) return errs.push(`${fila}: valor "${val}" no vàlid per Sí/No (1).`);
      v = true;
    } else if (h.tipus === 'comptador') {
      if (!/^\d+$/.test(val)) return errs.push(`${fila}: el comptador ha de ser un enter ≥ 0.`);
      v = Number(val);
    } else if (h.tipus === 'opcions') {
      if (!h.opcions.includes(val)) return errs.push(`${fila}: "${val}" no és una opció de "${h.nom}".`);
      v = val;
    } else {
      if (!val) return errs.push(`${fila}: la nota no pot estar buida.`);
      v = val;
    }
    if (fet(v)) (records[data] = records[data] || {})[id] = v;
  });
  return { errs, dades: { habits, records } };
}

async function importar(fitxers) {
  try {
    const textos = await Promise.all([...fitxers].map(async f => ({ nom: f.name, rows: llegirCSV(await f.text()) })));
    const { errs, dades } = validarImport(textos);
    if (errs.length) {
      const mostra = errs.slice(0, 8).map(esc).join('<br>') + (errs.length > 8 ? `<br>… i ${errs.length - 8} errors més.` : '');
      obrir(`<h2>No s'ha importat res</h2><p class="err" style="white-space:normal">${mostra}</p>
        <button class="btn-sec" data-act="tancar">D'acord</button>`);
      return;
    }
    const nReg = Object.values(dades.records).reduce((s, r) => s + Object.keys(r).length, 0);
    confirmar('Substituir les dades?', `S’importaran <b>${dades.habits.length} hàbits</b> i <b>${nReg} registres</b>. Les dades actuals s’esborraran.`,
      'Importa i substitueix', () => { db = dades; desar(); st.vista = st.tab = 'dia'; render(); toast('Dades importades'); });
  } catch (e) {
    toast('No s’han pogut llegir els fitxers');
  }
}

/* ============ Accions ============ */
function nouId() { return 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

function moure(id, dir) {
  const a = actius(), i = a.findIndex(h => h.id === id), j = i + dir;
  if (j < 0 || j >= a.length) return;
  [a[i], a[j]] = [a[j], a[i]];
  a.forEach((h, k) => { h.ordre = k; });
  desar(); render();
}

const accions = {
  tab: el => { st.tab = st.vista = el.dataset.tab; if (st.tab === 'setmana') st.setmana = dilluns(st.dia); render(); scrollTo(0, 0); },
  avui: () => { st.dia = avui(); render(); },
  'anar-dia': el => { st.dia = el.dataset.dia; st.tab = st.vista = 'dia'; render(); scrollTo(0, 0); },
  'dia-mou': el => { const n = add(st.dia, +el.dataset.n); if (n <= avui()) { st.dia = n; render(); } },
  'set-mou': el => { st.setmana = add(st.setmana, +el.dataset.n); render(); },
  'set-avui': () => { st.setmana = dilluns(avui()); render(); },
  toggle: el => { const id = el.dataset.id; posar(st.dia, id, fet(valor(st.dia, id)) ? undefined : true); render(); },
  mes: el => { const id = el.dataset.id; posar(st.dia, id, (valor(st.dia, id) || 0) + 1); render(); },
  menys: el => { const id = el.dataset.id; posar(st.dia, id, Math.max(0, (valor(st.dia, id) || 0) - 1)); render(); },
  nota: el => fullNota(el.dataset.id),
  opcio: el => fullOpcions(el.dataset.id),
  'opcio-tria': el => {
    const h = habit(el.dataset.id), i = +el.dataset.i;
    posar(st.dia, h.id, i >= 0 ? h.opcions[i] : undefined); tancar(); render();
  },
  'nota-treu': () => { const id = $('form[data-form="nota"]').dataset.id; posar(st.dia, id, undefined); tancar(); render(); },
  detall: el => {
    st.habitId = el.dataset.id; st.vista = 'detall'; st.detSel = null;
    const base = st.tab === 'dia' ? st.dia : avui();
    st.detSetmana = dilluns(base); st.detMes = base.slice(0, 7);
    render(); scrollTo(0, 0);
  },
  enrere: () => { st.vista = st.tab; render(); },
  mode: el => { st.mode = el.dataset.mode; render(); },
  'det-mou': el => { st.detSetmana = add(st.detSetmana, +el.dataset.n); render(); },
  'mes-mou': el => {
    const [y, m] = st.detMes.split('-').map(Number), d = new Date(y, m - 1 + +el.dataset.n, 1);
    st.detMes = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; render();
  },
  'det-sel': el => { st.detSel = st.detSel === el.dataset.dia ? null : el.dataset.dia; render(); },
  nou: () => fullHabit(null),
  editar: el => fullHabit(el.dataset.id),
  amunt: el => moure(el.dataset.id, -1),
  avall: el => moure(el.dataset.id, 1),
  arxivar: el => { const h = habit(el.dataset.id); h.arxivat = true; desar(); tancar(); if (st.vista === 'detall') st.vista = st.tab; render(); toast('Hàbit arxivat'); },
  desarxivar: el => {
    const h = habit(el.dataset.id); h.arxivat = false; h.ordre = actius().length; desar(); tancar(); render(); toast('Hàbit recuperat');
  },
  esborrar: el => {
    const h = habit(el.dataset.id);
    confirmar('Esborrar l’hàbit?', `S’esborraran <b>${esc(h.nom)}</b> i tots els seus registres. No es pot desfer.`, 'Esborra', () => {
      db.habits = db.habits.filter(x => x.id !== h.id);
      Object.keys(db.records).forEach(d => posar(d, h.id, undefined));
      desar(); if (st.vista === 'detall') st.vista = st.tab; render(); toast('Hàbit esborrat');
    });
  },
  ajustos: () => fullAjustos(),
  tema: () => { tema = tema === 'fosc' ? 'clar' : 'fosc'; try { localStorage.setItem(KEY_TEMA, tema); } catch (e) { /* res */ } aplicarTema(); render(); },
  exportar: () => { tancar(); exportar(); },
  importar: () => { tancar(); $('#fitxers').value = ''; $('#fitxers').click(); },
  'esborrar-tot': () => confirmar('Esborrar totes les dades?', 'S’esborraran tots els hàbits i registres d’aquest navegador. Si vols una còpia, exporta abans.',
    'Esborra-ho tot', () => { db = { habits: [], records: {} }; desar(); render(); toast('Dades esborrades'); }),
  'confirmar-si': () => { const cb = confirmar_cb; confirmar_cb = null; tancar(); if (cb) cb(); },
  tancar: () => tancar(),
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const f = accions[el.dataset.act];
  if (f) { e.preventDefault(); f(el); }
});

document.addEventListener('change', e => {
  const t = e.target;
  if (t.matches('input[name="tipus"]')) $('#f-opcions').hidden = t.value !== 'opcions';
  else if (t.id === 'fitxers' && t.files.length) importar(t.files);
});

document.addEventListener('input', e => {
  const t = e.target, form = t.closest('form[data-form="habit"]');
  if (!form) return;
  const tag = form.elements.tag;
  if (t.name === 'tag') tag.dataset.auto = t.value ? '0' : '1';
  if (t.name === 'nom' && tag.dataset.auto === '1') tag.value = inicials(t.value).slice(0, 3);
});

document.addEventListener('submit', e => {
  const form = e.target; e.preventDefault();
  const err = m => { $('#err').textContent = m; };
  if (form.dataset.form === 'nota') {
    const text = form.elements.text.value.trim();
    if (!text) return err('Escriu què has fet per marcar-lo.');
    posar(st.dia, form.dataset.id, text); tancar(); render();
  } else if (form.dataset.form === 'habit') {
    const id = form.dataset.id, h = id ? habit(id) : null;
    const nom = form.elements.nom.value.trim();
    const tag = (form.elements.tag.value.trim() || inicials(nom)).slice(0, 3).toUpperCase();
    const tipus = h ? h.tipus : form.querySelector('input[name="tipus"]:checked').value;
    const icona = (form.querySelector('input[name="icona"]:checked') || {}).value || '';
    const opcions = [...new Set(form.elements.opcions.value.split('\n').map(s => s.trim()).filter(Boolean))];
    const creat = form.elements.creat.value || avui();
    if (!nom) return err('Posa-hi un nom.');
    if (!esData(creat) || creat > avui()) return err("La data d'inici ha de ser avui o abans.");
    if (h) {
      const primer = Object.keys(db.records).filter(d => db.records[d][h.id] !== undefined).sort()[0];
      if (primer && primer < creat) return err(`Hi ha registres des del ${dataLlarga(primer)}: la data d'inici no pot ser posterior.`);
    }
    if (tipus === 'opcions' && opcions.length < 2) return err('Calen almenys 2 opcions diferents.');
    if (tipus === 'opcions' && opcions.some(o => o.includes('|'))) return err('Les opcions no poden contenir el caràcter |.');
    if (h) {
      if (tipus === 'opcions') {
        const tretes = h.opcions.filter(o => !opcions.includes(o));
        const usades = tretes.filter(o => Object.values(db.records).some(r => r[h.id] === o));
        if (usades.length) return err(`No pots treure opcions que ja tenen registres: ${usades.join(', ')}.`);
      }
      Object.assign(h, { nom, tag, icona, creat, opcions: tipus === 'opcions' ? opcions : [] });
    } else {
      db.habits.push({ id: nouId(), nom, tag, icona, tipus, opcions: tipus === 'opcions' ? opcions : [],
        frequencia: 'diari', ordre: actius().length, arxivat: false, creat });
    }
    desar(); tancar(); render(); toast(h ? 'Canvis desats' : 'Hàbit creat');
  }
});

document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) tancar(); });

/* Lliscar per canviar de dia */
let tx = null, ty = null;
$('#view').addEventListener('touchstart', e => {
  if (st.vista !== 'dia' || e.target.closest('select')) { tx = null; return; }
  tx = e.touches[0].clientX; ty = e.touches[0].clientY;
}, { passive: true });
$('#view').addEventListener('touchend', e => {
  if (tx === null) return;
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  tx = null;
  if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx) * 0.7) return;
  const n = add(st.dia, dx < 0 ? 1 : -1);
  if (n <= avui()) { st.dia = n; render(); }
});

/* Si l'app queda oberta i canvia el dia, tornar a pintar */
let darrerAvui = avui();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && avui() !== darrerAvui) {
    if (st.dia === darrerAvui) st.dia = avui();
    darrerAvui = avui(); render();
  }
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

render();
