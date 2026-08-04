// ═══════════════════════════════════════════════════════════════
// DATA STORE — populated by loadData() in app.js from data/*.json
// ═══════════════════════════════════════════════════════════════
const DATA = {
  IDB: {},          // ingredient name -> {s, r, allergens, confidence, source}
  SNACKS: [],        // array of {name, brand, cat, ing[]}
  SNACK_ALIASES: {}, // alias -> snack index (built at load time)
  META: {}
};

// Build alias map dynamically from snack + brand names (replaces old hardcoded list,
// since data now lives in versioned JSON rather than inline in the HTML).
function buildAliases(){
  DATA.SNACK_ALIASES = {};
  DATA.SNACKS.forEach((snack, idx) => {
    const keys = new Set();
    keys.add(norm(snack.name));
    keys.add(norm(snack.brand));
    keys.add(norm(snack.brand + ' ' + snack.name));
    // also add each significant word (3+ chars) from the snack name
    norm(snack.name).split(' ').forEach(w => { if(w.length>=3) keys.add(w); });
    keys.forEach(k => {
      if(k && !(k in DATA.SNACK_ALIASES)) DATA.SNACK_ALIASES[k] = idx;
    });
  });
}

// ═══════════════════════════════════════════════════════════════
// TEXT HELPERS
// ═══════════════════════════════════════════════════════════════
function norm(s){ return (s||'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim(); }

// Levenshtein distance, capped for performance — used for fuzzy/typo matching
function levenshtein(a, b){
  if(a === b) return 0;
  const al = a.length, bl = b.length;
  if(al === 0) return bl;
  if(bl === 0) return al;
  if(Math.abs(al-bl) > 4) return 99; // short-circuit: too different to bother
  let prev = new Array(bl+1);
  for(let j=0;j<=bl;j++) prev[j]=j;
  for(let i=1;i<=al;i++){
    const cur=[i];
    for(let j=1;j<=bl;j++){
      const cost = a[i-1]===b[j-1] ? 0 : 1;
      cur[j] = Math.min(prev[j]+1, cur[j-1]+1, prev[j-1]+cost);
    }
    prev = cur;
  }
  return prev[bl];
}

// ═══════════════════════════════════════════════════════════════
// INGREDIENT LOOKUP — exact -> substring -> fuzzy (typo tolerant)
// ═══════════════════════════════════════════════════════════════
function lookup(raw){
  const n = norm(raw);
  if(!n) return null;
  if(DATA.IDB[n]) return {...DATA.IDB[n], matchType:'exact', matchedName:n};

  // substring containment match
  for(const k of Object.keys(DATA.IDB)){
    if(n.includes(k) || k.includes(n)) return {...DATA.IDB[k], matchType:'partial', matchedName:k};
  }

  // fuzzy match for OCR noise / typos — only for reasonably short tokens to avoid false positives
  if(n.length <= 28){
    let best=null, bestDist=Infinity;
    for(const k of Object.keys(DATA.IDB)){
      if(Math.abs(k.length - n.length) > 4) continue;
      const d = levenshtein(n, k);
      if(d < bestDist){ bestDist = d; best = k; }
    }
    const threshold = n.length <= 6 ? 1 : (n.length <= 12 ? 2 : 3);
    if(best && bestDist <= threshold){
      return {...DATA.IDB[best], matchType:'fuzzy', matchedName:best};
    }
  }
  return null;
}

function splitTokens(text){
  let chunk = text;
  const lower = text.toLowerCase();
  const idx = lower.search(/ingredient/);
  if(idx >= 0) chunk = text.slice(idx).replace(/ingredients?\s*[:\-]?\s*/i,'');
  return chunk.split(/[,;\n\|]+/)
    .map(s=>s.trim())
    .filter(s=>s.length>1 && s.length<100);
}

function isGarbled(t){
  if(/^\d+$/.test(t)) return true;
  const ratio = (t.match(/[^a-zA-Z0-9 \(\)\.\-]/g)||[]).length / t.length;
  return ratio > 0.4;
}

function severity(results){
  if(results.some(r=>r.s==='harmful')) return 'HIGH';
  if(results.some(r=>r.s==='caution')) return 'MODERATE';
  return 'LOW';
}

function getVerdict(sev, unknownRatio){
  if(sev==='HIGH') return {text:'High-risk ingredients flagged', icon:'🚫'};
  if(sev==='MODERATE'){
    return unknownRatio>0.45
      ? {text:'Some ingredients unverifiable — avoid if possible', icon:'🟠'}
      : {text:'Okay occasionally, not regularly', icon:'⚠️'};
  }
  if(unknownRatio>0.5) return {text:'Insufficient data — verify label', icon:'❓'};
  return {text:'No flagged ingredients found', icon:'✅'};
}

function collectAllergens(found){
  const set = new Set();
  found.forEach(f => (f.allergens||[]).forEach(a=>set.add(a)));
  return [...set].sort();
}

function analyse(text){
  const tokens = splitTokens(text);
  if(!tokens.length) return null;
  const found=[], unknown=[], unreadable=[];
  for(const t of tokens){
    if(isGarbled(t)){ unreadable.push(t); continue; }
    const m = lookup(t);
    if(m) found.push({name:t, ...m});
    else unknown.push(t);
  }
  const sev = severity(found);
  const ur = unknown.length / Math.max(found.length+unknown.length, 1);
  return {
    found, unknown, unreadable, sev,
    verdict: getVerdict(sev, ur),
    allergens: collectAllergens(found)
  };
}

function snackAnalyse(snack){
  const results = snack.ing.map(i=>{
    const m = lookup(i);
    return m ? {name:i, ...m} : {name:i, s:'unknown', r:'Not in database', allergens:[], confidence:'unknown', source:''};
  });
  const known = results.filter(r=>r.s!=='unknown');
  const sev = severity(known);
  const ur = (results.length-known.length) / Math.max(results.length,1);
  return {results, sev, verdict:getVerdict(sev, ur), allergens: collectAllergens(results)};
}
