async function loadJSON(path){
  const res = await fetch(path, {cache:'no-cache'});
  if(!res.ok) throw new Error('Failed to load ' + path + ' (' + res.status + ')');
  return res.json();
}

async function loadData(){
  try{
    const [ingredients, snacks, meta] = await Promise.all([
      loadJSON('data/ingredients.json'),
      loadJSON('data/snacks.json'),
      loadJSON('data/meta.json')
    ]);
    DATA.IDB = ingredients;
    DATA.SNACKS = snacks;
    DATA.META = meta;
    buildAliases();
    onDataReady();
  }catch(err){
    console.error(err);
    document.getElementById('error-box').textContent =
      'Could not load the ingredient database (data/*.json). If you opened this file directly ' +
      '(file://...), your browser is blocking local JSON requests — please run it through a local ' +
      'server instead (see README.md for a one-line command), then reload.';
    document.getElementById('error-box').style.display = 'block';
    document.getElementById('btn-analyze-photo').disabled = true;
  }
}

function onDataReady(){
  document.getElementById('version-label').textContent =
    'Dataset v' + (DATA.META.datasetVersion||'?') + ' · ' + (DATA.META.lastUpdated||'');
  document.getElementById('stat-snacks').textContent = DATA.SNACKS.length;
  document.getElementById('stat-ingredients').textContent = Object.keys(DATA.IDB).length + '+';

  const disputedCount = Object.values(DATA.IDB).filter(i=>i.confidence==='disputed').length;
  document.getElementById('about-content').innerHTML = `
    <p><strong>Version:</strong> ${DATA.META.datasetVersion} &nbsp;·&nbsp; <strong>Last updated:</strong> ${DATA.META.lastUpdated}</p>
    <p><strong>Coverage:</strong> ${Object.keys(DATA.IDB).length} ingredients, ${DATA.SNACKS.length} packaged snacks.</p>
    <p><strong>Disputed ingredients:</strong> ${disputedCount} ingredients are marked "disputed" — meaning health authorities disagree or evidence is still evolving (e.g. MSG, artificial sweeteners, some preservatives and colours).</p>
    <p>${DATA.META.notes||''}</p>
    <p style="font-size:12px;color:var(--gray);">Ingredient verdicts reference general guidance from bodies such as FSSAI, WHO/IARC, and EFSA — tap "Source / reference" under any ingredient in a result for details. This is not a substitute for professional advice.</p>
  `;

  // enable analyze button once OCR text exists, and unlock UI generally
  buildSnacks('all');
  renderHistory();
}

function initFirstVisitDisclaimer(){
  const KEY = 'ingchecker_seen_disclaimer_v1';
  try{
    if(!localStorage.getItem(KEY)){
      openModal('disclaimer-modal');
      localStorage.setItem(KEY, '1');
    }
  }catch{ /* localStorage unavailable — skip first-visit modal, banner still shown */ }
}

function registerServiceWorker(){
  if('serviceWorker' in navigator){
    // Service workers require http(s) or localhost — silently skip on file://
    if(location.protocol==='file:') return;
    navigator.serviceWorker.register('sw.js').catch(()=>{ /* offline install just won't be available */ });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadData();
  initFirstVisitDisclaimer();
  registerServiceWorker();
});
