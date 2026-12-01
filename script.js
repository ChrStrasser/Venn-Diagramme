/* ---------- Hilfsfunktionen ---------- */
const $ = s => document.querySelector(s);
const ov = x => `<span class="ov">${x}</span>`;
const nt = x => `<span class="nt">${x}</span>`;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const R = ['a','ab','b','n'];               // a = nur A, ab = A und B, b = nur B, n = weder noch
const keyOf = set => R.filter(r => set.has(r)).join(',');
const shuffle = a => { for (let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const pick = a => a[Math.floor(Math.random()*a.length)];

/* ---------- Alle möglichen Ereignisse (16 Teilmengen der 4 Bereiche) ---------- */
const INFO = {
  '':        {nota:'∅', speak:'leere Menge', gen:'Unmögliches Ereignis: Es kann nie eintreten.', ctx:()=>'Dieses Ereignis kann bei diesem Experiment nie eintreten.'},
  'a,ab,b,n':{nota:'Ω', speak:'Omega', gen:'Sicheres Ereignis: Es tritt immer ein.', ctx:()=>'Dieses Ereignis tritt immer ein.'},
  'a,ab':    {nota:'A', speak:'A', gen:'A tritt ein.', ctx:c=>cap(c.aT)+'.',
              tip:'Typischer Fehler: nur die „Mondsichel“ färben. Zu A gehört der <b>ganze Kreis</b>, also auch die Schnittfläche mit B!'},
  'ab,b':    {nota:'B', speak:'B', gen:'B tritt ein.', ctx:c=>cap(c.bT)+'.',
              tip:'Typischer Fehler: nur die „Mondsichel“ färben. Zu B gehört der <b>ganze Kreis</b>, also auch die Schnittfläche mit A!'},
  'b,n':     {nota:ov('A'), speak:'A quer („nicht A“)', gen:'A tritt nicht ein (Gegenereignis von A).', ctx:c=>cap(c.aF)+'.',
              tip:'Nicht vergessen: Auch der Bereich <b>außerhalb beider Kreise</b> gehört zu '+nt(ov('A'))+'!'},
  'a,n':     {nota:ov('B'), speak:'B quer („nicht B“)', gen:'B tritt nicht ein (Gegenereignis von B).', ctx:c=>cap(c.bF)+'.',
              tip:'Nicht vergessen: Auch der Bereich <b>außerhalb beider Kreise</b> gehört zu '+nt(ov('B'))+'!'},
  'ab':      {nota:'A ∩ B', speak:'A geschnitten B', gen:'A und B treten beide ein.', ctx:c=>`${cap(c.aT)} und ${c.bT}.`,
              tip:'Schnitt = „und“ = nur die Fläche, die zu <b>beiden</b> Kreisen gehört.'},
  'a,ab,b':  {nota:'A ∪ B', speak:'A vereinigt B', gen:'A oder B tritt ein, also mindestens eines der beiden (beide zusammen sind auch erlaubt).', ctx:c=>`${cap(c.aT)} oder ${c.bT} (oder beides).`,
              tip:'„Oder“ ist in der Mathematik <b>nicht ausschließend</b>: Die Schnittfläche gehört dazu!'},
  'a':       {nota:'A ∩ '+ov('B'), alt:['A \\ B'], speak:'A geschnitten B quer („A ohne B“)', gen:'Nur A tritt ein: A ja, B nein.', ctx:c=>`${cap(c.aT)}, aber ${c.bF}.`},
  'b':       {nota:ov('A')+' ∩ B', alt:['B \\ A'], speak:'A quer geschnitten B („B ohne A“)', gen:'Nur B tritt ein: B ja, A nein.', ctx:c=>`${cap(c.bT)}, aber ${c.aF}.`},
  'n':       {nota:ov('A')+' ∩ '+ov('B'), alt:[ov('A ∪ B')], speak:'A quer geschnitten B quer', gen:'Weder A noch B tritt ein (keines der beiden).', ctx:c=>`${cap(c.aF)} und ${c.bF}.`,
              tip:'Gesetz von De Morgan: '+nt(ov('A')+' ∩ '+ov('B')+' = '+ov('A ∪ B'))+' („weder … noch“). Achtung: '+nt(ov('A')+' ∩ '+ov('B'))+' ist <b>nicht</b> dasselbe wie '+nt(ov('A ∩ B'))+'!'},
  'a,b,n':   {nota:ov('A')+' ∪ '+ov('B'), alt:[ov('A ∩ B')], speak:'A quer vereinigt B quer', gen:'Höchstens eines der beiden tritt ein (nicht beide zugleich).', ctx:c=>`Nicht beides zugleich: ${c.aF} oder ${c.bF}.`,
              tip:'Gesetz von De Morgan: '+nt(ov('A')+' ∪ '+ov('B')+' = '+ov('A ∩ B'))+' („höchstens eines“, „nicht beide“).'},
  'a,b':     {nota:'(A ∩ '+ov('B')+') ∪ ('+ov('A')+' ∩ B)', speak:'A geschnitten B quer, vereinigt mit A quer geschnitten B', gen:'Genau eines der beiden tritt ein.', ctx:c=>`Entweder ${c.aT} oder ${c.bT}, aber nicht beides.`,
              tip:'„Genau eines“ = beide Mondsicheln, aber <b>ohne</b> die Schnittfläche.'},
  'ab,n':    {nota:'(A ∩ B) ∪ ('+ov('A')+' ∩ '+ov('B')+')', speak:'A geschnitten B, vereinigt mit A quer geschnitten B quer', gen:'Entweder treten beide ein oder keines von beiden.', ctx:c=>`Entweder gilt beides (${c.aT} und ${c.bT}) oder keines von beiden.`},
  'a,ab,n':  {nota:'A ∪ '+ov('B'), speak:'A vereinigt B quer', gen:'A tritt ein oder B tritt nicht ein (oder beides).', ctx:c=>`${cap(c.aT)} oder ${c.bF} (oder beides).`},
  'ab,b,n':  {nota:ov('A')+' ∪ B', speak:'A quer vereinigt B', gen:'A tritt nicht ein oder B tritt ein (oder beides).', ctx:c=>`${cap(c.aF)} oder ${c.bT} (oder beides).`}
};

/* ---------- Folien ---------- */
const FOL = {
  A:    {set:['a','ab'],     n:'A',                s:'A',                 txt:'A'},
  nA:   {set:['b','n'],      n:ov('A'),            s:'A quer',            txt:'Ā'},
  B:    {set:['ab','b'],     n:'B',                s:'B',                 txt:'B'},
  nB:   {set:['a','n'],      n:ov('B'),            s:'B quer',            txt:'B̄'},
  AcapB:{set:['ab'],         n:'A ∩ B',            s:'A geschnitten B',   comp:true},
  AcupB:{set:['a','ab','b'], n:'A ∪ B',            s:'A vereinigt B',     comp:true},
  AnB:  {set:['a'],          n:'A ∩ '+ov('B'),     s:'A geschnitten B quer', comp:true},
  nAB:  {set:['b'],          n:ov('A')+' ∩ B',     s:'A quer geschnitten B', comp:true},
  nAcupnB:{set:['a','b','n'], n:ov('A')+' ∪ '+ov('B'), s:'A quer vereinigt B quer', comp:true}
};
const LIB = [
  {g:'', items:[
    {type:'single', f1:'A'}, {type:'single', f1:'B'},
    {type:'single', f1:'nA', sub:'nicht A'}, {type:'single', f1:'nB', sub:'nicht B'},
    {type:'not', f1:'nA', direct:true, sub:'Gegenereignis<br>von nicht A',
      gen:'Das Gegenereignis von „nicht A“ ist wieder A, d. h. A tritt ein.',
      tip:'Doppelte Verneinung: Das Gegenereignis von „nicht A“ ist wieder A. Es gilt '+nt(ov(ov('A'))+' = A')+'.'},
    {type:'not', f1:'nB', direct:true, sub:'Gegenereignis<br>von nicht B',
      gen:'Das Gegenereignis von „nicht B“ ist wieder B, d. h. B tritt ein.',
      tip:'Doppelte Verneinung: Das Gegenereignis von „nicht B“ ist wieder B. Es gilt '+nt(ov(ov('B'))+' = B')+'.'} ]}
];
const SYM = {cap:' ∩ ', cup:' ∪ ', minus:' \\ '};
const WORD = {cap:' geschnitten ', cup:' vereinigt ', minus:' ohne '};
const OPTXT = {cap:'∩', cup:'∪', minus:'\\'};
function innerNota(o){ const w = f => FOL[f].comp ? '('+FOL[f].n+')' : FOL[f].n; return w(o.f1) + SYM[o.op] + w(o.f2); }
function notaOf(o){
  if (o.type==='single') return FOL[o.f1].n;
  if (o.type==='not') return ov(FOL[o.f1].n);
  return o.neg ? ov(innerNota(o)) : innerNota(o);
}
function speakOf(o){
  const k = keyOf(resultOf(o));
  if (INFO[k] && INFO[k].nota === notaOf(o)) return INFO[k].speak;
  if (o.type==='single') return FOL[o.f1].s;
  if (o.type==='not') return 'Gegenereignis von „'+FOL[o.f1].s+'“';
  const inner = FOL[o.f1].s + WORD[o.op] + FOL[o.f2].s;
  return o.neg ? 'Gegenereignis von „'+inner+'“' : inner;
}
function innerOf(o){
  const s1 = new Set(FOL[o.f1].set), s2 = new Set(FOL[o.f2].set);
  return new Set(R.filter(r => o.op==='cap' ? (s1.has(r)&&s2.has(r)) : o.op==='cup' ? (s1.has(r)||s2.has(r)) : (s1.has(r)&&!s2.has(r))));
}
const compl = set => new Set(R.filter(r => !set.has(r)));
function resultOf(o){
  const s1 = new Set(FOL[o.f1].set);
  if (o.type==='single') return s1;
  if (o.type==='not') return compl(s1);
  return o.neg ? compl(innerOf(o)) : innerOf(o);
}
function tipFor(o, inf){
  if (o.tip) return o.tip;
  if (o.type!=='bin') return inf.tip;
  const n1 = FOL[o.f1].n, n2 = FOL[o.f2].n, inner = innerNota(o), simp = inf.nota;
  const dbl = ' Ein doppelter Querstrich hebt sich auf.';
  if (!o.neg){
    if (o.op==='minus') return '„Ohne“ heißt: im 1. Ereignis, aber <b>nicht</b> im 2. Ereignis. Es gilt '+nt(inner+' = '+n1+' ∩ '+ov(n2))+(simp!==n1+' ∩ '+ov(n2)&&simp!==inner?nt(' = '+simp):'')+'.';
    return inf.tip;
  }
  if (o.op==='minus')
    return 'Weil '+nt(inner+' = '+n1+' ∩ '+ov(n2))+' gilt, folgt mit De Morgan: '+nt(ov(inner)+' = '+ov(n1)+' ∪ '+ov(ov(n2))+' = '+simp)+'.'+dbl;
  const op2 = o.op==='cap' ? ' ∪ ' : ' ∩ ';
  return 'Gesetz von De Morgan: '+nt(ov(inner)+' = '+ov(n1)+op2+ov(n2)+' = '+simp)+'. Aus '+SYM[o.op].trim()+' wird '+op2.trim()+', und jedes Ereignis wird verneint.'+(o.f1[0]==='n'||o.f2[0]==='n'?dbl:'');
}

/* ---------- Beispiele (Kontexte) ---------- */
const CTX = {
  abstrakt:{name:'Allgemein (ohne konkretes Beispiel)', abstract:true,
    aT:'A tritt ein', aF:'A tritt nicht ein', bT:'B tritt ein', bF:'B tritt nicht ein'},
  wuerfel:{name:'Würfelwurf', desc:'Ein Würfel wird einmal geworfen.',
    omega:['1','2','3','4','5','6'], A:['2','4','6'], B:['4','5','6'],
    Ad:'„Die Augenzahl ist gerade.“', Bd:'„Die Augenzahl ist größer als 3.“',
    aT:'die Augenzahl ist gerade', aF:'die Augenzahl ist ungerade', bT:'die Augenzahl ist größer als 3', bF:'die Augenzahl ist höchstens 3'},
  muenze:{name:'Zweifacher Münzwurf', desc:'Eine Münze wird zweimal geworfen (K = Kopf, Z = Zahl).',
    omega:['KK','KZ','ZK','ZZ'], A:['KK','KZ'], B:['KZ','ZZ'],
    Ad:'„Im ersten Wurf fällt Kopf.“', Bd:'„Im zweiten Wurf fällt Zahl.“',
    aT:'im ersten Wurf fällt Kopf', aF:'im ersten Wurf fällt Zahl', bT:'im zweiten Wurf fällt Zahl', bF:'im zweiten Wurf fällt Kopf'},
  gluecksrad:{name:'Glücksrad (1 bis 12)', desc:'Ein Glücksrad mit den Zahlen 1 bis 12 wird einmal gedreht.',
    omega:['1','2','3','4','5','6','7','8','9','10','11','12'], A:['2','3','5','7','11'], B:['3','6','9','12'],
    Ad:'„Die Zahl ist eine Primzahl.“', Bd:'„Die Zahl ist durch 3 teilbar.“',
    aT:'die Zahl ist eine Primzahl', aF:'die Zahl ist keine Primzahl', bT:'die Zahl ist durch 3 teilbar', bF:'die Zahl ist nicht durch 3 teilbar'},
  eigen:{name:'Eigenes Beispiel …', custom:true}
};
let ctx = CTX.wuerfel;
function regionOf(c, w){ const a=c.A.includes(w), b=c.B.includes(w); return a&&b?'ab':a?'a':b?'b':'n'; }
function elemsIn(c, set){ return c.omega.filter(w => set.has(regionOf(c,w))); }
const fmtSet = arr => arr.length ? '{ '+arr.join('; ')+' }' : '∅';

/* ---------- Venn-Diagramm (SVG) ---------- */
const POS = {
  a: [[115,105],[115,140],[115,175],[88,125],[88,160],[140,82]],
  ab:[[200,100],[200,130],[200,160],[200,190]],
  b: [[285,105],[285,140],[285,175],[312,125],[312,160],[260,82]],
  n: [[38,234],[362,234],[362,36],[200,238],[60,185],[340,185]]
};
let vid = 0;
function makeVenn(svg){
  const p = 'v'+(vid++)+'_';
  const CA = 'cx="155" cy="135" r="85"', CB = 'cx="245" cy="135" r="85"';
  const pat = (id,col,rot) => `<pattern id="${p}${id}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(${rot})"><line x1="0" y1="0" x2="0" y2="9" stroke="${col}" stroke-width="2.6"/></pattern>`;
  svg.setAttribute('viewBox','0 0 400 260');
  svg.innerHTML = `<defs>
    <clipPath id="${p}cA"><circle ${CA}/></clipPath>
    <mask id="${p}mNA" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="260"><rect width="400" height="260" fill="white"/><circle ${CA} fill="black"/></mask>
    <mask id="${p}mNB" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="260"><rect width="400" height="260" fill="white"/><circle ${CB} fill="black"/></mask>
    <mask id="${p}mN" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="260"><rect width="400" height="260" fill="white"/><circle ${CA} fill="black"/><circle ${CB} fill="black"/></mask>
    ${pat('h1','#2563eb',45)}${pat('h2','#ea580c',-45)}${pat('hE','#dc2626',45)}
  </defs>
  <g class="regions">
    <rect data-r="n" x="10" y="10" width="380" height="240" rx="6" mask="url(#${p}mN)" fill="none"/>
    <circle data-r="a" ${CA} mask="url(#${p}mNB)" fill="none"/>
    <circle data-r="b" ${CB} mask="url(#${p}mNA)" fill="none"/>
    <circle data-r="ab" ${CB} clip-path="url(#${p}cA)" fill="none"/>
  </g>
  <rect x="10" y="10" width="380" height="240" rx="6" fill="none" stroke="#334155" stroke-width="2.5"/>
  <circle ${CA} fill="none" stroke="#334155" stroke-width="2.5"/>
  <circle ${CB} fill="none" stroke="#334155" stroke-width="2.5"/>
  <text x="80" y="58" font-size="24" font-weight="700" fill="#0f172a" font-family="Times New Roman,serif" text-anchor="middle">A</text>
  <text x="320" y="58" font-size="24" font-weight="700" fill="#0f172a" font-family="Times New Roman,serif" text-anchor="middle">B</text>
  <text x="26" y="36" font-size="22" fill="#0f172a" font-family="Times New Roman,serif" text-anchor="middle">Ω</text>
  <g class="elems"></g>`;
  const reg = {};
  svg.querySelectorAll('[data-r]').forEach(el => reg[el.dataset.r] = el);
  const FILL = {none:'none', h1:`url(#${p}h1)`, h2:`url(#${p}h2)`, hE:`url(#${p}hE)`, res:'rgba(22,163,74,.5)', err:'rgba(220,38,38,.45)'};
  return {
    svg,
    fill(r, mode){ reg[r].setAttribute('fill', FILL[mode] || mode); },
    paint(set, mode){ R.forEach(r => this.fill(r, set.has(r) ? mode : 'none')); },
    elems(c, hi){
      const g = svg.querySelector('.elems');
      if (!c || c.abstract){ g.innerHTML=''; return; }
      const used = {a:0,ab:0,b:0,n:0};
      let h = '';
      c.omega.forEach(w => {
        const r = regionOf(c,w), pos = POS[r][used[r]++];
        if (!pos) return;
        const on = hi ? hi.has(r) : true;
        const fs = w.length > 2 ? 13 : 16;
        h += `<text x="${pos[0]}" y="${pos[1]}" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="${hi&&on?800:600}" fill="${hi ? (on?'#14532d':'#94a3b8') : '#0f172a'}">${w}</text>`;
      });
      g.innerHTML = h;
    },
    regionAt(evt){
      const pt = svg.createSVGPoint(); pt.x = evt.clientX; pt.y = evt.clientY;
      const q = pt.matrixTransform(svg.getScreenCTM().inverse());
      if (q.x<10||q.x>390||q.y<10||q.y>250) return null;
      const inA = (q.x-155)**2+(q.y-135)**2 <= 85*85, inB = (q.x-245)**2+(q.y-135)**2 <= 85*85;
      return inA&&inB?'ab':inA?'a':inB?'b':'n';
    }
  };
}

/* ---------- Beispiel-Leiste ---------- */
function renderCtx(){
  const d = $('#ctxDef');
  if (ctx.abstract){ d.innerHTML = '<span>Ω ist der Ergebnisraum, A und B sind beliebige Ereignisse.</span>'; }
  else {
    d.innerHTML = `<span>${ctx.desc}</span><span><b>Ω</b> = ${fmtSet(ctx.omega)}</span>
      <span><b>A</b>: ${ctx.Ad} = ${fmtSet(ctx.A)}</span><span><b>B</b>: ${ctx.Bd} = ${fmtSet(ctx.B)}</span>`;
  }
}
const ctxSel = $('#ctxSel');
Object.entries(CTX).filter(([k]) => k === 'wuerfel').forEach(([k,c]) => ctxSel.insertAdjacentHTML('beforeend', `<option value="${k}">${c.name}</option>`));
ctxSel.value = 'wuerfel';
ctxSel.onchange = () => {
  const c = CTX[ctxSel.value];
  $('#customBox').classList.toggle('on', !!c.custom);
  if (c.custom){ if (CTX.eigen.omega) { ctx = CTX.eigen; refreshAll(); } return; }
  ctx = c; refreshAll();
};
const toks = s => s.split(/[\s,;{}]+/).map(x=>x.trim()).filter(Boolean);
$('#cuOk').onclick = () => {
  const om = toks($('#cuOm').value), A = toks($('#cuA').value), B = toks($('#cuB').value), err = $('#cuErr');
  if (!om.length) { err.textContent = 'Ω ist leer.'; return; }
  if (new Set(om).size !== om.length) { err.textContent = 'Ω enthält doppelte Elemente.'; return; }
  const bad = [...A,...B].filter(x => !om.includes(x));
  if (bad.length) { err.textContent = 'Nicht in Ω: ' + bad.join(', '); return; }
  const tmp = {omega:om, A, B}, cnt = {a:0,ab:0,b:0,n:0};
  om.forEach(w => cnt[regionOf(tmp,w)]++);
  const lim = {a:6,ab:4,b:6,n:6};
  const over = R.filter(r => cnt[r] > lim[r]);
  if (over.length) { err.textContent = 'Zu viele Ergebnisse in einem Bereich (max. 6, in der Schnittfläche max. 4).'; return; }
  err.textContent = '';
  const ad = $('#cuAd').value.trim().replace(/[.!]$/,''), bd = $('#cuBd').value.trim().replace(/[.!]$/,'');
  CTX.eigen = Object.assign(CTX.eigen, {desc:$('#cuDesc').value, omega:om, A, B,
    Ad:'„'+ad+'.“', Bd:'„'+bd+'.“',
    aT:'„'+ad+'“ trifft zu', aF:'„'+ad+'“ trifft nicht zu', bT:'„'+bd+'“ trifft zu', bF:'„'+bd+'“ trifft nicht zu'});
  ctx = CTX.eigen; refreshAll();
};

/* ======================= ANSICHT 1: Folien-Methode ======================= */
const STAGE_HTML = `
  <div class="stagehead"><div class="goal"></div><div class="stepdots dots"></div></div>
  <div class="stage">
    <div class="sheet sheet1"><div class="lab lab1"></div><svg class="svg1"></svg></div>
    <div class="opsym"></div>
    <div class="sheet sheet2"><div class="lab lab2"></div><svg class="svg2"></svg></div>
    <div class="sheet sheetR"><div class="lab">.</div><svg class="svgR"></svg><div class="rlab"></div></div>
  </div>`;
const STAGE_BOTTOM = `
  <div class="controls">
    <button class="btn bBack" title="Zurück">◀<span class="t"> Zurück</span></button>
    <button class="btn pri bNext">Weiter ▶</button>
    <button class="btn bPlay" title="Automatisch abspielen">▶▶<span class="t"> Automatisch abspielen</span></button>
    <button class="btn bReset" title="Von vorn">↺<span class="t"> Von vorn</span></button>
    <button class="btn bInfo">ⓘ Erklärung</button>
    <label style="margin-left:auto;font-size:.92rem"><input type="checkbox" class="chkHide"> Folien im Ergebnis ausblenden</label>
  </div>
  <div class="info"></div>`;
const stages = [];
function maxStepOf(o){ return o.type==='bin' ? (o.neg ? 3 : 2) : 1; }
function stopPlay(st){ if (st.timer) { clearInterval(st.timer); st.timer = null; } }
function makeStage(root, bot, init){
  root.innerHTML = STAGE_HTML; bot.innerHTML = STAGE_BOTTOM;
  const q = c => root.querySelector(c) || bot.querySelector(c);
  const st = {root, bot, q, V1:makeVenn(q('.svg1')), V2:makeVenn(q('.svg2')), VR:makeVenn(q('.svgR')), cur:init, step:0, timer:null};
  st.show = o => { stopPlay(st); st.cur = o; st.step = o.direct ? maxStepOf(o) : 0; renderStage(st); };
  q('.bNext').onclick = () => { stopPlay(st); if (st.step < maxStepOf(st.cur)) { st.step++; renderStage(st); } };
  q('.bBack').onclick = () => { stopPlay(st); if (st.step > 0) { st.step--; renderStage(st); } };
  q('.bReset').onclick = () => { stopPlay(st); st.step = 0; renderStage(st); };
  q('.chkHide').onchange = () => renderStage(st);
  q('.bInfo').onclick = () => { const on = bot.classList.toggle('showinfo'); q('.bInfo').textContent = on ? 'ⓘ Ausblenden' : 'ⓘ Erklärung'; };
  q('.bPlay').onclick = () => {
    stopPlay(st); st.step = 0; renderStage(st);
    st.timer = setInterval(() => { if (st.step < maxStepOf(st.cur)) { st.step++; renderStage(st); } else stopPlay(st); }, 1900);
  };
  stages.push(st);
  return st;
}
// Geometrie der Folien (Angaben in % der Bühnenbreite)
function geom(st){
  if (!document.body.classList.contains('compact')) return {ws:44, l1:2, l2:54, wt:44, c:28};
  const G = {ws:43, l1:0, l2:57, wt:72, c:14};
  if (st && st === stages[0] && stages[1]){
    // Einzelnes Ereignis: gleiche absolute Größe wie eine einzelne Folie in Spalte 2
    const ref = stages[1].root.querySelector('.stage').clientWidth * G.ws / 100;
    const own = st.root.querySelector('.stage').clientWidth || 1;
    const w = Math.min(100, ref / own * 100);
    return {ws:w, l1:(100-w)/2, l2:(100-w)/2, wt:w, c:(100-w)/2};
  }
  return G;
}
function fitStage(st){
  const G = geom(st), stage = st.root.querySelector('.stage');
  const lab = st.root.querySelector('.sheet1 .lab').offsetHeight, rl = st.root.querySelector('.rlab').offsetHeight;
  stage.style.height = Math.ceil(stage.clientWidth * Math.max(G.ws, G.wt) / 100 * 0.65 + lab + rl + 8) + 'px';
}
// Übersicht: Überschriften und Auswahlbereiche aller Spalten auf gleiche Höhe bringen
function alignCols(){
  const groups = [[...document.querySelectorAll('#v1 .secside h2')], [$('#libBox'), $('#row1'), $('#row2')]];
  groups.forEach(g => g.forEach(el => el.style.minHeight = ''));
  if (!document.body.classList.contains('compact')) return;
  if (window.matchMedia('(max-width:700px)').matches) return;
  groups.forEach(g => { const m = Math.max(...g.map(el => el.offsetHeight)); g.forEach(el => el.style.minHeight = m + 'px'); });
}
const fitAll = () => { alignCols(); stages.forEach(fitStage); };
const renderAll = () => { alignCols(); stages.forEach(renderStage); };
window.addEventListener('resize', () => { document.body.classList.add('notrans'); renderAll(); setTimeout(() => document.body.classList.remove('notrans'), 50); });

const stS = makeStage($('#stageS'), $('#stageSb'), {type:'single', f1:'A'});
const stB = makeStage($('#stageB'), $('#stageBb'), {type:'bin', f1:'A', op:'cap', f2:'B', neg:false});
const stN = makeStage($('#stageN'), $('#stageNb'), {type:'bin', f1:'A', op:'cap', f2:'B', neg:true});

// 1) Einzelne Ereignisse
const libBox = $('#libBox');
const libButtons = [];
LIB.forEach(grp => {
  const wrap = document.createElement('div'); wrap.className = 'lib';
  grp.items.forEach(o => {
    const b = document.createElement('button');
    b.innerHTML = nt(notaOf(o)) + (o.sub ? `<small>${o.sub}</small>` : '');
    if (o.sub) b.title = o.sub.replace('<br>',' ');
    b.onclick = () => { libButtons.forEach(x => x.classList.remove('on')); b.classList.add('on'); stS.show(o); };
    libButtons.push(b); wrap.appendChild(b);
  });
  libBox.appendChild(wrap);
});
libButtons[0].classList.add('on');

// 2) und 3) Auswahl-Zeilen
[[1,stB],[2,stN]].forEach(([n,st]) => {
  ['A','nA','B','nB'].forEach(f => { $('#r'+n+'f1').add(new Option(FOL[f].txt, f)); $('#r'+n+'f2').add(new Option(FOL[f].txt, f)); });
  (n === 2 ? ['cap','cup'] : ['cap','cup','minus']).forEach(k => $('#r'+n+'op').add(new Option(OPTXT[k], k)));
  $('#r'+n+'f2').value = 'B';
  const go = () => st.show({type:'bin', f1:$('#r'+n+'f1').value, op:$('#r'+n+'op').value, f2:$('#r'+n+'f2').value, neg:n===2});
  ['f1','op','f2'].forEach(x => $('#r'+n+x).addEventListener('change', go));
});

function renderStage(st){
  const $ = sel => st.q(sel.replace('#','.'));
  const step = st.step, V1 = st.V1, V2 = st.V2, VR = st.VR, cur = st.cur;
  const maxStep = () => maxStepOf(cur);
  const o = cur, last = step === maxStep(), res = resultOf(o), key = keyOf(res), inf = INFO[key];
  const s1 = new Set(FOL[o.f1].set);
  const isB = (o.type==='single' || o.type==='not') && (o.f1==='B' || o.f1==='nB');
  V1.paint(s1, isB ? 'h2' : 'h1'); V1.elems(ctx);
  $('#lab1').style.color = isB ? 'var(--orange)' : '';
  if (o.type==='bin'){ V2.paint(new Set(FOL[o.f2].set), 'h2'); V2.elems(ctx); }
  const bin = o.type==='bin', midStep = bin && o.neg && step===2;
  const shown = midStep ? innerOf(o) : res;
  VR.paint(shown, 'res'); VR.elems(ctx, shown);
  const showR = bin ? step >= 2 : last;

  const sh1 = $('#sheet1'), sh2 = $('#sheet2'), shR = $('#sheetR'), op = $('#opsym');
  $('#lab1').innerHTML = (o.type==='bin' ? 'Folie 1:&nbsp;' : 'Folie:&nbsp;') + nt(FOL[o.f1].n);
  $('#lab2').innerHTML = o.type==='bin' ? 'Folie 2:&nbsp;' + nt(FOL[o.f2].n) : '';
  $('#rlab').innerHTML = midStep ? 'Zwischenergebnis: ' + nt(innerNota(o))
                                 : 'Ergebnis: ' + nt(notaOf(o) + (inf.nota !== notaOf(o) ? ' = ' + inf.nota : ''));
  op.textContent = bin ? SYM[o.op].trim() : '';

  const G = geom(st);
  const place = (el, tog, l) => { el.style.left = (tog ? G.c : l) + '%'; el.style.width = (tog ? G.wt : G.ws) + '%'; };
  const hide = $('#chkHide').checked;
  if (o.type==='bin'){
    const together = step >= 1;
    place(sh1, together, G.l1); place(sh2, together, G.l2);
    sh2.style.opacity = showR && (hide || (o.neg && last)) ? .08 : 1;
    op.style.opacity = together ? 0 : 1;
  } else {
    place(sh1, true); place(sh2, true); sh2.style.opacity = 0; op.style.opacity = 0;
  }
  sh1.style.opacity = showR && (hide || o.type==='not' || (o.neg && last)) ? .08 : 1;
  place(shR, true);
  shR.style.opacity = showR ? 1 : 0;
  sh1.classList.toggle('hideel', showR); sh2.classList.toggle('hideel', showR || !bin);

  // Ziel & Schritte
  $('#goal').innerHTML = 'Gesucht: ' + nt(notaOf(o));
  $('#dots').innerHTML = Array.from({length:maxStep()+1}, (_,i) => `<span class="${i<=step?'on':''}"></span>`).join('');
  $('#bBack').disabled = step === 0; $('#bNext').disabled = last;

  const F = f => nt(FOL[f].n);
  let t = '';
  if (o.type==='bin'){
    if (step===0) t = `<b>Schritt 1 – Zwei Folien zeichnen:</b> Folie 1 zeigt ${F(o.f1)} (blau schraffiert), Folie 2 zeigt ${F(o.f2)} (orange schraffiert).`;
    if (step===1) t = `<b>Schritt 2 – Folien übereinanderlegen:</b> Jetzt sieht man, wo eine, beide (Kreuzschraffur ✕) oder keine Schraffur liegt.`;
    if (step===2) t = (o.op==='cap'
      ? `<b>Schritt 3 – Schnitt ∩ („und“):</b> Markiert wird nur, wo <b>beide</b> Schraffuren liegen, also die Kreuzschraffur ✕.`
      : o.op==='cup'
      ? `<b>Schritt 3 – Vereinigung ∪ („oder“):</b> Markiert wird alles, wo <b>mindestens eine</b> Schraffur liegt.`
      : `<b>Schritt 3 – Differenz \\ („ohne“):</b> Markiert wird nur, wo <b>ausschließlich Folie 1</b> (blau) schraffiert ist. Überall, wo auch Folie 2 (orange) liegt, fällt der Bereich weg.`)
      + (o.neg ? ` Das ist erst das <b>Zwischenergebnis</b> ${nt(innerNota(o))}.` : '');
    if (step===3) t = `<b>Schritt 4 – Gegenereignis des ganzen Ausdrucks:</b> Der Querstrich steht über allem. Markiert wird also alles, was im Zwischenergebnis <b>nicht</b> grün war, auch der Bereich außerhalb der Kreise in Ω.`;
  } else if (o.type==='not'){
    t = step===0 ? `<b>Schritt 1 – Folie zeichnen:</b> Schraffiere ${F(o.f1)} (${isB ? 'orange' : 'blau'})` + (FOL[o.f1].comp ? ` (wie bei den Verknüpfungen: Folien übereinanderlegen).` : '.') + (o.f1==='nA' ? ' Achtung: '+F('nA')+' ist alles <b>außerhalb</b> von Kreis A.' : o.f1==='nB' ? ' Achtung: '+F('nB')+' ist alles <b>außerhalb</b> von Kreis B.' : '')
                 : `<b>Schritt 2 – Gegenereignis:</b> Markiert wird alles, was <b>nicht</b> schraffiert war, auch der Bereich außerhalb der Kreise in Ω! Der schraffierte Bereich gehört gerade <b>nicht</b> dazu.`;
  } else {
    const neg = o.f1==='nA' || o.f1==='nB', base = o.f1==='nA' ? 'A' : 'B';
    if (neg) t = step===0 ? `<b>Schritt 1 – Folie zeichnen:</b> ${F(o.f1)} heißt „nicht ${base}“. Schraffiert wird alles in Ω, was <b>nicht</b> im Kreis ${base} liegt, also auch der Bereich außerhalb beider Kreise.`
                          : `<b>Schritt 2 – Ergebnis:</b> ${F(o.f1)} ist alles außerhalb des Kreises ${base}. Der Kreis ${base} selbst bleibt komplett leer.`;
    else t = step===0 ? `<b>Schritt 1 – Folie zeichnen:</b> Schraffiere den Kreis ${F(o.f1)}.`
                      : `<b>Schritt 2 – Ergebnis:</b> Das Ereignis ${F(o.f1)} ist der <b>ganze Kreis</b>, inklusive Schnittfläche.`;
  }

  // Info-Kasten (erst im letzten Schritt)
  const info = $('#info');
  info.classList.toggle('on', last);
  if (last){
    const main = notaOf(o);
    const eq = [inf.nota, ...(inf.alt||[])].filter(x => x !== main);
    let h = `<table>
      <tr><td>Schreibweise</td><td class="big">${nt(main)}${eq.length ? ' &nbsp;=&nbsp; ' + eq.map(nt).join(' &nbsp;=&nbsp; ') : ''}</td></tr>
`;
    if (!ctx.abstract){
      h += `<tr><td>Im Beispiel</td><td>${inf.ctx(ctx)}</td></tr>
            <tr><td>Als Menge</td><td>${nt(main)} = ${nt(fmtSet(elemsIn(ctx,res)))}</td></tr>`;
    }
    h += '</table>';
    const tip = tipFor(o, inf);
    if (tip) h += `<div class="tip">💡 ${tip}</div>`;
    info.innerHTML = h;
  }
  fitStage(st);
}

/* ---------- Start ---------- */
function refreshAll(){ renderCtx(); renderAll(); }
refreshAll();
window.addEventListener('load', fitAll);
$('#vtoggle').onclick = () => {
  const c = document.body.classList.toggle('compact');
  $('#vtoggle').textContent = c ? '⇄ Ausführliche Ansicht' : '⇄ Übersicht (3 Diagramme)';
  document.body.classList.add('notrans'); renderAll();
  setTimeout(() => { document.body.classList.remove('notrans'); fitAll(); }, 50);
};
