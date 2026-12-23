// ═══════════════════════════════════════════════════════════════
// OCR — Tesseract is loaded lazily only when needed; Manual/Snacks
// tabs work with zero network requests.
// ═══════════════════════════════════════════════════════════════
let tesseractLoaded = false;
function loadTesseract(callback){
  if(tesseractLoaded){ callback(); return; }
  const s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
  s.onload = () => { tesseractLoaded = true; callback(); };
  s.onerror = () => {
    document.getElementById('ocr-out').textContent = '⚠ Could not load OCR library (no internet?). Please use the Manual tab to type ingredients.';
    document.getElementById('ocr-box').style.display = 'block';
  };
  document.head.appendChild(s);
}

let camStream = null;
let matchedSnack = null;

// ═══════════════════════════════════════════════════════════════
// TABS
// ═══════════════════════════════════════════════════════════════
function switchTab(t){
  const tabs = ['photo','manual','snacks','history'];
  document.querySelectorAll('.tab').forEach((el,i)=>{
    const active = tabs[i]===t;
    el.classList.toggle('active', active);
    el.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  document.querySelectorAll('.panel').forEach((el,i)=>el.classList.toggle('active', tabs[i]===t));
  document.getElementById('result-area').innerHTML = '';
  document.getElementById('error-box').style.display = 'none';
  if(t==='snacks') buildSnacks(currentFilter);
  if(t==='history') renderHistory();
}

// ═══════════════════════════════════════════════════════════════
// MODALS
// ═══════════════════════════════════════════════════════════════
function openModal(id){
  document.getElementById(id).classList.add('open');
}
function closeModal(id){
  document.getElementById(id).classList.remove('open');
}
document.addEventListener('keydown', e=>{
  if(e.key==='Escape') document.querySelectorAll('.modal-overlay.open').forEach(m=>m.classList.remove('open'));
});
document.addEventListener('click', e=>{
  if(e.target.classList && e.target.classList.contains('modal-overlay')) e.target.classList.remove('open');
});

// ═══════════════════════════════════════════════════════════════
// CAMERA + FILE UPLOAD
// ═══════════════════════════════════════════════════════════════
async function startCam(){
  try{
    camStream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
    const v = document.getElementById('video');
    v.srcObject = camStream; v.style.display = 'block';
    document.getElementById('btn-cam').style.display = 'none';
    document.getElementById('btn-snap').style.display = 'inline-flex';
    document.getElementById('btn-stopcam').style.display = 'inline-flex';
  }catch{ showError('Camera access denied. Please use the upload option.'); }
}
function stopCam(){
  if(camStream){ camStream.getTracks().forEach(t=>t.stop()); camStream=null; }
  document.getElementById('video').style.display = 'none';
  document.getElementById('btn-cam').style.display = 'inline-flex';
  document.getElementById('btn-snap').style.display = 'none';
  document.getElementById('btn-stopcam').style.display = 'none';
}
function snap(){
  const v = document.getElementById('video'), c = document.getElementById('canvas');
  c.width = v.videoWidth; c.height = v.videoHeight;
  c.getContext('2d').drawImage(v,0,0);
  const d = c.toDataURL('image/jpeg',.85);
  stopCam();
  const p = document.getElementById('img-preview'); p.src = d; p.style.display = 'block';
  runOCR(d);
}
function handleFile(e){
  const f = e.target.files[0]; if(!f) return;
  const r = new FileReader();
  r.onload = ev => {
    const p = document.getElementById('img-preview'); p.src = ev.target.result; p.style.display = 'block';
    runOCR(ev.target.result);
  };
  r.readAsDataURL(f);
}
async function runOCR(img){
  const box = document.getElementById('ocr-box'), out = document.getElementById('ocr-out');
  box.style.display = 'block';
  out.textContent = 'Loading OCR engine...';
  document.getElementById('btn-analyze-photo').disabled = true;
  loadTesseract(async () => {
    try{
      out.textContent = 'Reading text from image...';
      const res = await Tesseract.recognize(img, 'eng', {
        logger: m => { if(m.status==='recognizing text') out.textContent = 'Reading... ' + Math.round(m.progress*100) + '%'; }
      });
      const text = res.data.text.trim();
      if(!text || text.length<4){
        out.textContent = '⚠ Could not read text from image. Try a clearer photo or use the Manual tab.';
      }else{
        out.textContent = text;
        document.getElementById('btn-analyze-photo').disabled = false;
      }
    }catch{ out.textContent = '⚠ OCR failed. Please use the Manual tab.'; }
  });
}

// ═══════════════════════════════════════════════════════════════
// SNACK SEARCH (manual tab autofill)
// ═══════════════════════════════════════════════════════════════
function searchSnack(val){
  const key = norm(val);
  matchedSnack = null;
  const card = document.getElementById('snack-match');
  if(key.length<3){ card.style.display='none'; return; }
  let found = null;
  for(const [alias, idx] of Object.entries(DATA.SNACK_ALIASES)){
    if(alias.includes(key) || key.includes(alias)){ found = DATA.SNACKS[idx]; break; }
  }
  if(found){
    matchedSnack = found;
    document.getElementById('match-name').textContent = found.name;
    document.getElementById('match-brand').textContent = found.brand + ' · ' + found.ing.length + ' ingredients';
    card.style.display = 'block';
  }else{
    card.style.display = 'none';
  }
}
function useSnack(){
  if(!matchedSnack) return;
  document.getElementById('manual-in').value = matchedSnack.ing.join(', ');
  document.getElementById('snack-match').style.display = 'none';
  document.getElementById('snack-search').value = '';
}

// ═══════════════════════════════════════════════════════════════
// MAIN ANALYSIS
// ═══════════════════════════════════════════════════════════════
function doAnalyze(source){
  document.getElementById('error-box').style.display = 'none';
  document.getElementById('result-area').innerHTML = '';
  let text = '';
  if(source==='photo'){
    text = document.getElementById('ocr-out').textContent.trim();
    if(!text || text.startsWith('⚠') || text.length<4){ showError('No usable text found. Try a clearer photo or the Manual tab.'); return; }
  }else{
    text = document.getElementById('manual-in').value.trim();
    if(!text){ showError('Please type some ingredients first.'); return; }
  }
  const result = analyse(text);
  if(!result || (!result.found.length && !result.unknown.length)){
    showError('Could not identify any ingredients. Make sure ingredients are separated by commas.');
    return;
  }
  renderResult(result);
  saveHistoryEntry(source, result);
}

// ═══════════════════════════════════════════════════════════════
// RENDER HELPERS
// ═══════════════════════════════════════════════════════════════
function sevStyle(s){
  if(s==='LOW')      return {bg:'var(--green-lt)', color:'var(--green)', bd:'var(--green-bd)'};
  if(s==='MODERATE') return {bg:'var(--amber-lt)', color:'var(--amber)', bd:'var(--amber-bd)'};
  if(s==='HIGH')     return {bg:'var(--red-lt)', color:'var(--red)', bd:'var(--red-bd)'};
  return {bg:'var(--gray-lt)', color:'var(--gray)', bd:'var(--border)'};
}
function dotC(s){ return s==='safe'?'var(--green)':s==='caution'?'var(--amber)':s==='harmful'?'var(--red)':'var(--gray)'; }
function tagSt(s){
  if(s==='safe') return 'background:var(--green-lt);color:var(--green)';
  if(s==='caution') return 'background:var(--amber-lt);color:var(--amber)';
  if(s==='harmful') return 'background:var(--red-lt);color:var(--red)';
  return 'background:var(--gray-lt);color:var(--gray)';
}
function escapeHtml(s){
  return (s||'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function displaySeverityLabel(s, confidence){
  if(confidence==='disputed') return 'disputed';
  return s;
}

function reportIssue(ingredientName){
  const subject = encodeURIComponent('Ingredient Checker — data correction: ' + ingredientName);
  const body = encodeURIComponent(
    'Ingredient: ' + ingredientName + '\n' +
    'Dataset version: ' + (DATA.META.datasetVersion||'?') + '\n\n' +
    'What looks wrong:\n(describe here)\n\n' +
    'Suggested correction / source:\n(describe here)\n'
  );
  window.open('mailto:feedback@example.com?subject=' + subject + '&body=' + body, '_blank');
}

function ingredientRowHTML(i, idx){
  const allergenPills = (i.allergens||[]).map(a=>`<span class="ing-tag allergen">⚠ ${escapeHtml(a)}</span>`).join('');
  const disputedPill = i.confidence==='disputed' ? `<span class="ing-tag disputed">disputed — see source</span>` : '';
  const fuzzyNote = i.matchType==='fuzzy' ? `<div class="ing-why" style="font-style:italic;">Matched to "${escapeHtml(i.matchedName)}" (closest match — check spelling)</div>` : '';
  return `
    <div class="ing-row">
      <div class="ing-dot" style="background:${dotC(i.s)};"></div>
      <div style="flex:1;">
        <div class="ing-name">${escapeHtml(i.name)}</div>
        <div class="ing-why">${escapeHtml(i.r)}</div>
        ${fuzzyNote}
        <div class="ing-tags">
          <span class="ing-tag" style="${tagSt(i.s)}">${displaySeverityLabel(i.s, i.confidence)}</span>
          ${disputedPill}${allergenPills}
        </div>
        ${i.source ? `<details class="ing-source"><summary>Source / reference</summary><p>${escapeHtml(i.source)}</p></details>` : ''}
        <button class="report-btn" onclick="reportIssue('${escapeHtml(i.name).replace(/'/g,"\\'")}')">🚩 Report an issue with this ingredient</button>
      </div>
    </div>`;
}

function renderResult({found, unknown, unreadable, sev, verdict, allergens}){
  const sc = sevStyle(sev);
  const ingsHTML = found.map(ingredientRowHTML).join('');
  const allergenStrip = allergens && allergens.length
    ? `<div class="allergen-strip">⚠️ <strong>Allergen flags:</strong> ${allergens.map(a=>`<span class="allergen-pill">${escapeHtml(a)}</span>`).join('')}</div>`
    : '';
  const unknHTML = unknown.length ? `
    <div class="unknown-box">
      ⚠️ <strong>Not in database:</strong> ${unknown.map(u=>`<em>${escapeHtml(u)}</em>`).join(', ')}<br>
      <span style="font-size:12px;margin-top:3px;display:block;">These couldn't be matched. Look them up separately or retype more clearly.</span>
    </div>` : '';
  const unrHTML = unreadable.length ? `
    <div class="unread-box">🔍 <strong>Unreadable (garbled OCR):</strong> ${unreadable.map(escapeHtml).join(', ')}</div>` : '';

  document.getElementById('result-area').innerHTML = `
    <div class="result-card">
      <div class="result-header" style="background:${sc.bg};border-bottom:1.5px solid ${sc.bd};">
        <div class="verdict-icon">${verdict.icon}</div>
        <div style="flex:1;">
          <div class="verdict-title" style="color:${sc.color};">${verdict.text}</div>
          <div class="verdict-sub" style="color:${sc.color};">
            ${found.length} identified · ${unknown.length} unknown · ${unreadable.length} unreadable
          </div>
        </div>
        <span class="sev-badge" style="background:${sc.bg};color:${sc.color};border:1.5px solid ${sc.bd};">${sev} RISK</span>
      </div>
      ${allergenStrip}
      ${found.length ? `<div class="ing-section"><div class="sec-title">Ingredients breakdown</div>${ingsHTML}</div>` : ''}
      ${unknHTML}${unrHTML}
    </div>`;
}

// ═══════════════════════════════════════════════════════════════
// SNACK BROWSER
// ═══════════════════════════════════════════════════════════════
let currentFilter = 'all';
function filterSnacks(f, el){
  currentFilter = f;
  document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));
  el.classList.add('active');
  buildSnacks(f);
}

function buildSnacks(filter){
  const container = document.getElementById('snack-list');
  const sevSt = s => s==='LOW' ? `background:var(--green-lt);color:var(--green);border-color:var(--green-bd)` :
    s==='HIGH' ? `background:var(--red-lt);color:var(--red);border-color:var(--red-bd)` :
    `background:var(--amber-lt);color:var(--amber);border-color:var(--amber-bd)`;

  const html = DATA.SNACKS.map((snack, si) => {
    const {results, sev, verdict:v} = snackAnalyse(snack);
    if(filter!=='all' && sev!==filter) return '';
    const dots = results.map(r=>`<div class="snack-dot" style="background:${dotC(r.s)};" title="${escapeHtml(r.name)} — ${r.s}"></div>`).join('');
    const rows = results.map(r=>`
      <div class="sng-row">
        <div class="ing-dot" style="background:${dotC(r.s)};margin-top:5px;flex-shrink:0;"></div>
        <div>
          <div class="ing-name" style="font-size:13px;">${escapeHtml(r.name)}</div>
          <div class="ing-why">${escapeHtml(r.r)}</div>
          <span class="ing-tag" style="${tagSt(r.s)};font-size:11px;">${displaySeverityLabel(r.s, r.confidence)}</span>
        </div>
      </div>`).join('');
    return `<div class="snack-card">
      <div class="snack-hdr">
        <div>
          <div class="snack-name">${escapeHtml(snack.name)}</div>
          <div class="snack-brand">${escapeHtml(snack.brand)}</div>
        </div>
        <div style="margin-left:auto;text-align:right;">
          <span class="sev-badge" style="${sevSt(sev)};border:1.5px solid;">${sev}</span>
          <div style="font-size:11px;color:var(--gray);margin-top:4px;">${v.icon} ${v.text}</div>
        </div>
      </div>
      <div class="snack-dots">${dots}</div>
      <details>
        <summary>▸ View all ${results.length} ingredients</summary>
        <div style="margin-top:8px;">${rows}</div>
      </details>
      <button class="btn small" onclick="loadSnackInManual(${si})" style="margin-top:10px;">
        ✏️ Analyse this in Manual tab
      </button>
    </div>`;
  }).join('');
  container.innerHTML = html || '<p style="font-size:13px;color:var(--gray);">No snacks match this filter.</p>';
}

function loadSnackInManual(idx){
  const snack = DATA.SNACKS[idx];
  document.getElementById('manual-in').value = snack.ing.join(', ');
  switchTab('manual');
  document.querySelectorAll('.tab')[1].focus();
  setTimeout(()=>doAnalyze('manual'), 100);
}

// ═══════════════════════════════════════════════════════════════
// HISTORY (localStorage — on-device only, see Privacy Policy)
// ═══════════════════════════════════════════════════════════════
const HISTORY_KEY = 'ingchecker_history_v1';
const HISTORY_MAX = 30;

function loadHistory(){
  try{
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  }catch{ return []; }
}
function saveHistoryEntry(source, result){
  try{
    const list = loadHistory();
    list.unshift({
      ts: Date.now(),
      source,
      sev: result.sev,
      verdictText: result.verdict.text,
      verdictIcon: result.verdict.icon,
      counts: { found: result.found.length, unknown: result.unknown.length, unreadable: result.unreadable.length },
      allergens: result.allergens,
      topIngredients: result.found.slice(0,3).map(f=>f.name)
    });
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, HISTORY_MAX)));
  }catch{ /* storage unavailable — history simply won't persist */ }
}
function clearHistory(){
  try{ localStorage.removeItem(HISTORY_KEY); }catch{}
  renderHistory();
}
function renderHistory(){
  const list = loadHistory();
  const container = document.getElementById('history-list');
  if(!list.length){
    container.innerHTML = `<div class="empty-state"><div class="icon">🕘</div>No scans yet. Results you analyse will show up here.</div>`;
    return;
  }
  container.innerHTML = list.map(item=>{
    const date = new Date(item.ts).toLocaleString();
    const sc = sevStyle(item.sev);
    const allergenNote = item.allergens && item.allergens.length ? ` · ⚠ ${item.allergens.join(', ')}` : '';
    return `<div class="history-item">
      <div class="hist-icon">${item.verdictIcon}</div>
      <div class="hist-meta">
        <div class="hist-summary" style="color:${sc.color}">${escapeHtml(item.verdictText)}</div>
        <div class="hist-date">${date} · ${item.source==='photo'?'📷 Photo':'✏️ Manual'} · ${item.counts.found} identified${allergenNote}</div>
      </div>
    </div>`;
  }).join('');
}

function showError(msg){
  const el = document.getElementById('error-box');
  el.textContent = msg; el.style.display = 'block';
}
