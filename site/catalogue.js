function assetImage(key, classes, alt) {
  return key && Object.hasOwn(FILES,key) ? `<img class="${esc(classes)}" src="${FILES[key]}" alt="${esc(alt)}">` : '';
}
const FILES=JSON.parse(document.getElementById('files').textContent), TYPES={prayer:['ጸሎት','Prayer','✝'],novena:['ጸሎተ ታስዕቲ','Novena','◷'],book:['መጽሓፍ','Book','▤'],pdf:['PDF','PDF','▧'],docx:['Word','DOCX','W'],audio:['ድምጺ','Audio','♫'],video:['ቪድዮ','Video','▷'],image:['ስእሊ','Image','▧'],link:['መላግቦ','Link','↗'],file:['ሰነድ','File','▧']};const mediaTypes=['pdf','docx','audio','video','image','link','file'];let typeFilter='all',sortBy='original',languageFilter='all',viewMode='home';const titleOf=e=>e.displayTitle||e.title;const collectionOf=e=>D.collections.find(c=>c.id===e.collectionId);const normalize=s=>String(s??'').normalize('NFC').toLowerCase().replace(/[ቍቑ]/g,'ቊ');const all=()=>[...D.entries];const typeInfo=e=>TYPES[e.type]||TYPES.file;const fileEntry=e=>mediaTypes.includes(e.type);const fileLabel=e=>fileEntry(e)?'ክፈት':e.type==='book'?'ኣንብብ':'ጸልይ';const match=(e,q)=>normalize([titleOf(e),e.englishTitle,e.author,...(e.topics||[]),...(e.alternativeTitles||[]),cat(e.category),D.categories.find(c=>c.id===e.category)?.englishTitle,typeInfo(e).join(' '),collectionOf(e)?.title,collectionOf(e)?.englishTitle,e.source,...(e.paragraphs||[]),...(e.detail?.origin||[]),...(e.archive||[]).map(b=>b.text)].join(' ')).includes(normalize(q.trim()));
function nestedResults(mode) {
  const term = normalize(query.trim());
  if (mode === 'resources' || (!term && mode !== 'saved')) return [];
  return all().filter(e => e.detail && (filter === 'all' || filter === e.category)
    && (typeFilter === 'all' || typeFilter === 'novena') && (languageFilter === 'all' || languageFilter === e.language)).flatMap(e =>
    nestedPrayers(e).filter(p => (mode !== 'saved' || fav.includes(p.id)) &&
      normalize([p.title, ...p.blocks.map(b => b.text)].join(' ')).includes(term))
      .map(p => `<article class="entry"><span class="entry-icon" aria-hidden="true">${icon('cross')}</span><div><h3><a href="${p.href}">${esc(p.title)}</a></h3><p>${esc(titleOf(e))}</p></div><div class="actions">${favBtn(p)}</div></article>`));
}

function entry(e){let c=collectionOf(e);return `<article class="entry" data-entry="${esc(e.id)}"><span class="entry-icon" aria-hidden="true">${icon(e.type==='novena'?'candle':e.type==='prayer'?'cross':'book')}</span><div><span class="typechip">${esc(typeInfo(e)[1])}</span><h3><a href="${esc(link(e))}">${highlightTitle(titleOf(e))}</a></h3><p>${esc(e.englishTitle||c?.englishTitle||cat(e.category))}${e.type==='novena'?' · '+e.days.length+' መዓልታት':e.type==='pdf'?' · Original source':e.type==='docx'?' · Editable document':''}</p></div><div class="actions"><a class="open-link" href="${esc(link(e))}">${fileLabel(e)} →</a>${favBtn(e)}</div></article>`}
function collectionCard(c){return `<article class="collection-card">${assetImage(c.artwork,'','')||'<span class="entry-icon">▤</span>'}<div><h3><a href="#collection/${esc(c.id)}">${esc(c.title)}</a></h3><p class="muted">${esc(c.englishTitle||'')} · ${all().filter(e=>e.collectionId===c.id).length} items</p><a href="#collection/${esc(c.id)}">መድብል ክፈት →</a></div></article>`}

function catalogue(mode, initial) {
  viewMode = mode;
  if (initial && D.categories.some(c => c.id === initial)) filter = initial;
  const base = all().filter(e => mode === 'saved' ? fav.includes(e.id) : mode === 'resources' ? fileEntry(e) : true);
  const [title, english] = {
    saved:['ዝተዓቀቡ','Saved items'], resources:['መወከሲታት','Spiritual resources'],
    search:['ጸሎት ድለ','Search'], library:['ጸሎታትን መጻሕፍትን','Prayer library']
  }[mode];
  const entries = all();
  const languages = [...new Set(entries.map(e => e.language).filter(Boolean))];
  const publishedFormats = [...new Set(entries.map(e => e.type))];
  const option = (value, label, chosen) => '<option value="'+esc(value)+'"'+(value===chosen?' selected':'')+'>'+esc(label)+'</option>';
  const groups = categoryGroups.map(([heading, ids]) => {
    const categories = D.categories.filter(c => ids.includes(c.id));
    return categories.length ? '<section class="group-card"><h2 lang="en">'+heading+'</h2>'+
      categories.map(categoryLink).join('')+'</section>' : '';
  }).join('');
  main.innerHTML = `<header class="welcome"><div class="kicker" lang="en">`+english+`</div>
    <h1>`+esc(initial && filter === initial ? cat(initial) : title)+`</h1></header>
    `+(mode==='library'&&!initial ? '<div class="group-grid">'+groups+'</div>' : '')+
    `<div class="catalogue-layout"><section class="catalog-main">
    <div class="catalog-head"><p class="muted" id="count" aria-live="polite"></p><a href="#collections">መድብላት · Collections →</a></div>
    <form class="search" id="catalog-search"><input id="search" type="search" aria-label="Search the library" placeholder="ጸሎት ድለ…" value="`+esc(query)+`">
      <button type="submit">Search</button></form>
    <div class="filterbar"><select id="category" aria-label="Category">`+option('all','ኩሉ · All categories',filter)+
      D.categories.map(c=>option(c.id,c.title+' · '+(c.englishTitle||''),filter)).join('')+`</select>
    <select id="type" aria-label="Content type">`+option('all','All formats',typeFilter)+publishedFormats.map(type=>option(type,typeInfo({type})[1],typeFilter)).join('')+`</select>
    <select id="language" aria-label="Prayer language">`+option('all','All languages',languageFilter)+
      languages.map(lang=>option(lang,({'ti':'ትግርኛ','gez':'ግዕዝ','en':'English'})[lang]||lang,languageFilter)).join('')+`</select>
    <select id="sort" aria-label="Sort">`+option('original','Catalogue order',sortBy)+option('az','Title A–Z / ሀ–ፐ',sortBy)+`</select>
    <button id="clearFilters">Clear</button></div>
    <div id="results"></div><button id="more-results" hidden>Show more</button>
    `+(mode==='saved' ? savedChapters()+'<details class="source"><summary>Device data</summary><p>Clear saved items, book positions, novena progress and reading preferences on this browser.</p><button id="reset-data">Clear device data</button></details>' : '')+
    `</section></div>`;
  let limit = 20;
  function results() {
    const matches = base.filter(e => (filter==='all'||e.category===filter) &&
      (typeFilter==='all'||typeFilter===e.type) && (languageFilter==='all'||languageFilter===e.language) && match(e,query));
    if (sortBy==='az') matches.sort((a,b)=>titleOf(a).localeCompare(titleOf(b),'ti'));
    const nested = nestedResults(mode);
    const total = matches.length + nested.length;
    const nestedVisible = nested.slice(0, Math.max(0,limit-matches.length));
    document.getElementById('results').innerHTML = total
      ? (matches.length ? '<div class="result-list">'+matches.slice(0,limit).map(entry).join('')+'</div>' : '') +
        (nestedVisible.length ? '<section class="subsection"><h3>ጸሎታት · Prayers within novenas</h3><div class="result-list">'+nestedVisible.join('')+'</div></section>' : '')
      : '<div class="empty">'+(mode==='saved' && !query ? 'Saved prayers and books will appear here.' : 'No items match. Try a different search or clear the filters.')+'</div>';
    document.getElementById('count').textContent = total+' መዝገባት · Results';
    document.getElementById('more-results').hidden = total <= limit;
  }
  function refresh() { limit=20; results(); }
  const input = document.getElementById('search');
  input.oninput = () => { query=input.value; refresh(); };
  input.form.onsubmit = event => {
    event.preventDefault();
    if (mode==='search') {
      const url = '#search?'+new URLSearchParams({q:query.trim()});
      if (location.hash!==url) history.pushState(null,'',url);
    }
    refresh();
  };
  document.getElementById('category').onchange = e => { filter=e.target.value; refresh(); };
  document.getElementById('type').onchange = e => { typeFilter=e.target.value; refresh(); };
  document.getElementById('language').onchange = e => { languageFilter=e.target.value; refresh(); };
  document.getElementById('sort').onchange = e => { sortBy=e.target.value; refresh(); };
  document.getElementById('clearFilters').onclick = () => {
    query=''; filter=typeFilter=languageFilter='all'; sortBy='original';
    if (mode==='search') history.replaceState(null,'','#search');
    if (mode==='library' && initial) { route('library'); return; }
    catalogue(mode);
    document.getElementById('search').focus();
  };
  document.getElementById('more-results').onclick = () => { limit+=20; results(); };
  const reset = document.getElementById('reset-data');
  if (reset) reset.onclick = resetDeviceData;
  results();
}


function collections(){main.innerHTML=`<section class="welcome"><div class="kicker">Prayer collections</div><h1>መድብላት ጸሎት</h1><p>Browse prayer books and related materials together.</p></section><div class="subsection collections-grid">${D.collections.map(collectionCard).join('')}</div>`}
function collection(id){let c=D.collections.find(x=>x.id===id);if(!c){collections();return}main.innerHTML=`<div class="toolbar"><a href="#collections">← መድብላት</a></div><section class="welcome" style="margin-top:14px"><div class="kicker">Prayer collection</div><h1>${esc(c.title)}</h1><p>${esc(c.englishTitle||'')}</p></section><div class="subsection"><h2>ጸሎታት · Prayers & books</h2><div class="result-list">${all().filter(e=>e.collectionId===id&&!fileEntry(e)).map(entry).join('')}</div></div><div class="subsection"><h2>መወከሲታት · Related resources</h2><div class="result-list">${all().filter(e=>e.collectionId===id&&fileEntry(e)).map(entry).join('')||'<div class="empty">No files yet.</div>'}</div></div>`}
function resource(e){let url=e.type==='link'?e.url:FILES[e.file];const safeLink=e.type==='link'&&/^https:\/\//i.test(url||'');main.innerHTML=`<div class="reader">${tools(e)}<article class="reader-panel"><span class="tag">${esc(typeInfo(e)[1])} · ${esc(cat(e.category))}</span><h1>${esc(titleOf(e))}</h1><p class="muted">${esc(e.englishTitle||e.source||'')}</p>${e.collectionId?`<p><a href="#collection/${esc(e.collectionId)}">${esc(collectionOf(e)?.title||'Collection')} →</a></p>`:''}<div class="actions">${safeLink?`<a class="primary" style="padding:9px 15px;border-radius:8px" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open website ↗</a>`:url?`<a class="primary" style="padding:9px 15px;border-radius:8px;text-decoration:none" href="${esc(url)}" download="${esc(e.filename||'resource')}">Download ${esc(typeInfo(e)[1])} ↓</a>${e.type==='pdf'?'<button id="previewPDF">Read PDF</button>':''}`:'<p>File unavailable.</p>'}</div><div id="preview">${url&&e.type==='image'?`<img class="resource-preview" src="${esc(url)}" alt="${esc(e.title)}">`:url&&e.type==='audio'?`<audio controls preload="none" src="${esc(url)}" style="width:100%;margin-top:16px"></audio>`:url&&e.type==='video'?`<video controls preload="metadata" src="${esc(url)}" style="width:100%;margin-top:16px"></video>`:''}</div>${e.type==='docx'?'<p class="note">Download the Word document to open it in your preferred editor. Online reading requires a text transcription.</p>':''}${credits(e)}</article></div>`;const b=document.getElementById('previewPDF');if(b)b.onclick=()=>{document.getElementById('preview').innerHTML=`<iframe class="resource-frame" title="PDF document" src="${esc(url)}"></iframe>`;b.disabled=true}}
function related(e){const items=all().filter(x=>x.id!==e.id&&fileEntry(x)&&(x.relatedTo===e.id||e.collectionId&&x.collectionId===e.collectionId&&!x.relatedTo));return items.length?`<section class="subsection"><h2>መወከሲታት · Related resources</h2><div class="result-list">${items.map(entry).join('')}</div></section>`:''}
