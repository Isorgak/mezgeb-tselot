const icons = {
  home: 'M3 10l9-7 9 7v10h-6v-6H9v6H3z',
  library: 'M4 20V4h4v16zm7 0V4h4v16zm7-15 3-1 3 15-3 1z',
  search: 'M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0zm-1 5 5 5',
  saved: 'M6 4h12v17l-6-4-6 4z',
  cross: 'M12 2v20M5 8h14M8 5h8M9 17h6',
  book: 'M12 6C8 3 4 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v14',
  candle: 'M10 10h4l2 10H8zM5 20h14m-7-18c-4 4-2 6 0 6s4-2 0-6z',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2m-3 5a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
  theme: 'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  panel: 'M3 4h18v16H3zm6 0v16',
  focus: 'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5',
};
const icon = name => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="' + icons[name] + '"/></svg>';
const destinations = [
  ['home', 'home', 'መበገሲ', 'Home'],
  ['library', 'library', 'ጸሎታት', 'Library'],
  ['search', 'search', 'ድለ', 'Search'],
  ['saved', 'saved', 'ዝተዓቀቡ', 'Saved'],
];
const categoryGroups = [
  ['Prayer & Devotion', ['daily', 'novena', 'marian', 'rosary', 'intentions', 'family']],
  ['Liturgy & Church Life', ['liturgy', 'sacraments', 'saints', 'season']],
  ['Library & Heritage', ['books', 'literature', 'archive', 'bible', 'resources', 'images']],
  ['Listen & Pray', ['audio', 'video']],
];
const categoryIcon = id => ({daily:'sun', novena:'candle', marian:'cross', rosary:'cross'})[id] || 'book';
const brand = '<a class="brand" href="#home"><span class="logo">'+icon('cross')+'</span><span><strong>መዝገብ ጸሎት</strong><small lang="en">Mezgeb Tselot</small></span></a>';
const categoryLink = c => '<a href="#library/'+esc(c.id)+'">'+icon(categoryIcon(c.id))+'<span>'+esc(c.title)+'</span></a>';
const colorScheme = matchMedia('(prefers-color-scheme: dark)');
let theme = load('theme', load('dark', null) === null ? 'system' : load('dark', false) ? 'dark' : 'light');
let spacing = load('line-spacing', '1.95');

function apply() {
  const dark = theme === 'dark' || (theme === 'system' && colorScheme.matches);
  document.body.classList.toggle('dark', dark);
  document.documentElement.style.setProperty('--fs', size + 'px');
  document.documentElement.style.setProperty('--reader-leading', spacing);
}

function initializeShell() {
  const navigation = destinations.map(([route, symbol, label, english]) =>
    '<a data-destination="'+route+'" href="#'+route+'">'+icon(symbol)+'<span>'+label+
    '<small lang="en">'+english+'</small></span></a>').join('');
  document.getElementById('sidebar').innerHTML = brand +
    '<nav aria-label="Main navigation">'+navigation+'</nav><div class="sidebar-groups">' +
    categoryGroups.map(([title, ids]) => {
      const categories = D.categories.filter(c => ids.includes(c.id));
      return categories.length ? '<details><summary lang="en">'+title+'</summary>'+
        categories.map(categoryLink).join('')+'</details>' : '';
    }).join('') +
    '<a href="#collections">'+icon('library')+' መድብላት</a><a href="#resources">'+icon('book')+' መወከሲታት</a></div>';
  document.getElementById('bottomnav').innerHTML = navigation;
  document.getElementById('topbar').innerHTML = brand +
    '<div class="breadcrumb"><button class="icon-button" id="sidebar-toggle" type="button" aria-label="Toggle sidebar" aria-controls="sidebar" aria-expanded="true">'+icon('panel')+'</button><span id="page-name"></span></div>'+
    '<div class="header-controls"><form id="global-search" role="search"><label class="sr-only" for="global-query">Search the prayer library</label>'+
    icon('search')+'<input id="global-query" type="search" placeholder="ጸሎት ድለ…"><kbd>/</kbd>'+
    '<button class="icon-button" aria-label="Search">'+icon('arrow')+'</button></form>'+
    '<a class="icon-button mobile-search" href="#search" aria-label="Search">'+icon('search')+'</a>'+
    '<label class="theme-control">'+icon('theme')+'<span class="sr-only">Color theme</span><select id="theme"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label></div>';
  const selector = document.getElementById('theme');
  selector.value = theme;
  selector.onchange = () => { theme = selector.value; save('theme', theme); apply(); };
  colorScheme.addEventListener('change', apply);
  document.getElementById('sidebar-toggle').onclick = event => {
    const collapsed = document.body.classList.toggle('sidebar-collapsed');
    event.currentTarget.setAttribute('aria-expanded', String(!collapsed));
  };
  const input = document.getElementById('global-query');
  input.form.onsubmit = event => {
    event.preventDefault();
    route('search?'+new URLSearchParams({q:input.value.trim()}));
  };
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && document.body.classList.contains('reading-focus')) setFocus(false);
    if (event.key === '/' && !event.altKey && !event.ctrlKey && !event.metaKey &&
      !event.target.closest('input,textarea,select,[contenteditable]') && !document.body.classList.contains('reading-focus')) {
      event.preventDefault();
      if (input.offsetWidth) input.focus(); else if (document.getElementById('search')) document.getElementById('search').focus(); else route('search');
    }
  });
  apply();
}

function updateShell(routeName) {
  const reader = main.querySelector('.reader');
  if (!reader) setFocus(false);
  const current = reader || ['collection','collections','resources'].includes(routeName) ? 'library' : routeName || 'home';
  for (const link of document.querySelectorAll('[data-destination]')) {
    if (link.dataset.destination === current) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  const heading = main.querySelector('h1');
  document.getElementById('page-name').textContent = reader ? 'ንባብ' : destinations.find(item => item[0] === current)?.[2] || 'መዝገብ ጸሎት';
  document.title = current === 'home' || !heading ? 'መዝገብ ጸሎት | Mezgeb Tselot' : heading.textContent + ' | Mezgeb Tselot';
  const focusButton = main.querySelector('[data-focus]');
  if (focusButton) focusButton.setAttribute('aria-pressed', String(document.body.classList.contains('reading-focus')));
}

function setFocus(active) {
  const wasActive = document.body.classList.toggle('reading-focus', active);
  const button = main.querySelector('[data-focus]');
  if (button) button.setAttribute('aria-pressed', String(wasActive));
}

function tools(entry) {
  return '<div class="toolbar reader-tools"><a href="#library/'+esc(entry.category)+'">← '+esc(cat(entry.category))+'</a>'+
    '<div class="actions">'+favBtn(entry)+'<button class="icon-button" data-focus aria-label="Focus mode" aria-pressed="false">'+icon('focus')+'</button>'+
    '<details class="reading-settings"><summary>ንባብ · Reading</summary><div class="actions">'+
    '<button data-size="-2" aria-label="Decrease font size">A−</button><button data-size="2" aria-label="Increase font size">A+</button>'+
    '<label>Line spacing <select data-spacing><option value="1.7"'+(spacing==='1.7'?' selected':'')+'>Compact</option>'+
    '<option value="1.95"'+(spacing==='1.95'?' selected':'')+'>Comfortable</option>'+
    '<option value="2.25"'+(spacing==='2.25'?' selected':'')+'>Spacious</option></select></label>'+
    '<button data-share>Share</button><button data-print>Print</button></div></details></div></div>';
}

main.addEventListener('change', event => {
  if (!event.target.matches('[data-spacing]')) return;
  spacing = event.target.value;
  save('line-spacing', spacing);
  apply();
});

function missingPage() {
  main.innerHTML = '<h1>ገጽ ኣይተረኽበን · Page unavailable</h1><p><a href="#library">Browse the library →</a></p>';
}


function home() {
  const devotion = D.entries.find(entry => entry.type === 'novena');
  const companion = D.entries.find(entry => entry.readerId === devotion?.id);
  const featured = devotion && collectionOf(devotion);
  const point = devotion && resume[devotion.id];
  const progress = devotion ? completed(devotion).length : 0;
  const resumeURL = point && !completed(devotion).includes(point.day)
    ? novenaURL(devotion, point.day + (point.step ? '/step/' + point.step : ''))
    : devotion && novenaURL(devotion, nextDay(devotion) + '/step/1');
  const quick = ['daily','novena','books','marian','rosary'].map(id => D.categories.find(c => c.id === id))
    .filter(c => c && D.entries.some(entry => entry.category === c.id));
  main.innerHTML = `<section class="home-intro"><div class="kicker" lang="en">Eritrean Catholic prayer library</div>
    <h1>ጸሎት ንነፍሲ ወከፍ መዓልቲ</h1><p class="muted" lang="en">A moment with God.</p></section>
    ` + (devotion ? `<section class="home-hero">
      <div class="hero-copy"><div class="kicker" lang="en">`+icon('candle')+`Featured devotion</div>
      <h2>`+esc(devotion.title)+`</h2><p class="hero-title" lang="en">`+esc(devotion.englishTitle)+`</p>
      <p lang="en">`+esc(devotion.detail?.description || '')+`</p>
      <div class="hero-meta" lang="en">`+devotion.days.length+` days · Guided novena</div>
      <div class="actions">`+aBtn(novenaURL(devotion,'1/step/1'),'ጀምር · Begin novena')+
      (companion ? aBtn(link(companion),'መጽሓፍ · Open book','secondary') : aBtn('#library','Explore library','secondary'))+`</div></div>
      <div class="hero-art">`+(assetImage(featured?.artwork || devotion.detail?.artwork,'','') || icon('cross'))+`</div></section>` :
      `<section class="card">`+aBtn('#library','ጸሎታት · Explore the library')+`</section>`)+
    `<section><div class="section-head"><h2>ጸሎት ድለ <small lang="en">Find your prayer</small></h2>
      <a href="#library">All categories →</a></div>
      <div class="quick-grid">`+quick.map(c => `<a class="quick-card" href="#library/`+esc(c.id)+`">
      <span class="tile-icon">`+icon(categoryIcon(c.id))+`</span><strong>`+esc(c.title)+`</strong>
      <small lang="en">`+esc(c.englishTitle)+`</small></a>`).join('')+`</div></section>
    <div class="home-lower">`+(featured ? `<section><div class="section-head"><h2>መድብል <small lang="en">Featured collection</small></h2>
      <a href="#collections">All collections →</a></div><div class="result-list">`+
      all().filter(e => e.collectionId === featured.id).map(entry).join('')+`</div></section>` : '')+
    `<section><div class="section-head"><h2>ጉዕዞ ጸሎት <small lang="en">Your prayer journey</small></h2></div>
      <div class="card">`+(point || progress ? `<p lang="en">`+progress+` of `+devotion.days.length+` days completed</p>`+
      aBtn(resumeURL,'ቀጽል · Continue novena') : `<p lang="en">Begin at your own pace. Your saved prayers and progress stay on this device.</p>`)+
      (companion && bookPositions[companion.id] ? aBtn(bookURL(companion,bookPositions[companion.id]),'ቀጽል · Resume book','secondary') : '')+
      aBtn('#saved','ዝተዓቀቡ · Saved','secondary')+`</div></section></div>`;
}

const bookPositions = load('book-positions', {});
const chapterMarks = load('chapter-marks', {});
const bookURL = (book, chapter) => link(book) + '?' + new URLSearchParams({chapter});
function bookReader(archive, params) {
  const book = D.entries.find(e => e.type === 'book' && e.readerId === archive.id) || archive;
  const selection = new URLSearchParams(params).get('chapter');
  const blocks = archive.archive;
  const headings = blocks.filter(block => block.kind === 'heading');
  const index = headings.findIndex(block => block.id === selection);
  const chapter = headings[index];
  const next = headings[index + 1];
  const previous = headings[index - 1];
  const shown = chapter ? blocks.slice(blocks.indexOf(chapter), next ? blocks.indexOf(next) : blocks.length) : blocks;
  if (chapter) { bookPositions[book.id] = chapter.id; save('book-positions', bookPositions); }
  main.innerHTML = `<div class="reader">`+tools(book)+`
    <header class="book-heading"><span class="tag">መጽሓፍ · Prayer book</span>
    <h1>`+esc(book.title)+`</h1><p class="muted" lang="en">`+esc(book.englishTitle || '')+`</p>
    <div class="actions">`+(archive.type === 'novena' ? aBtn(link(archive),'ጸሎተ ታስዕቲ','secondary') : '')+
    (!chapter && bookPositions[book.id] ? aBtn(bookURL(book,bookPositions[book.id]),'Resume chapter','secondary') : '')+`</div></header>
    <details class="book-contents"><summary>መደብ ትሕዝቶ · Contents &amp; search</summary>
    <label>Search the book <input type="search" id="book-search" placeholder="ጸሎት ድለ…"></label>
    <p><a href="`+esc(link(book))+`">Read the complete book</a></p>
    <ol>`+headings.map(h => `<li><a href="`+esc(bookURL(book,h.id))+`"`+(h===chapter?' aria-current="page"':'')+`>`+esc(h.text)+`</a></li>`).join('')+`</ol>
    <p id="book-search-status" role="status"></p></details>
    <article class="reader-panel">` +(chapter ? '<p><button data-chapter-mark="'+esc(book.id)+'" data-chapter="'+esc(chapter.id)+'" aria-pressed="'+(chapterMarks[book.id]||[]).includes(chapter.id)+'">'+
      ((chapterMarks[book.id]||[]).includes(chapter.id) ? 'Remove chapter bookmark' : 'Bookmark chapter')+'</button></p>' : '')+`<div class="reader-text" lang="`+esc(book.language || D.primaryLanguage || 'ti')+`">
    `+shown.map(block => '<'+(block.kind==='heading'?'h2':'p')+' id="'+esc(block.id)+'">'+esc(block.text)+'</'+(block.kind==='heading'?'h2':'p')+'>').join('')+
    `</div><nav class="actions" aria-label="Chapters">`+(previous ? aBtn(bookURL(book,previous.id),'← Previous chapter','secondary') : '')+
    (chapter && next ? aBtn(bookURL(book,next.id),'Next chapter →') : '')+`</nav>`+related(archive)+credits(book)+`</article></div>`;
  document.getElementById('book-search').oninput = event => {
    const term = normalize(event.target.value.trim());
    const items = main.querySelectorAll('.book-contents li');
    let matches = 0;
    headings.forEach((heading, position) => {
      const end = headings[position + 1];
      const section = blocks.slice(blocks.indexOf(heading), end ? blocks.indexOf(end) : blocks.length);
      const matched = section.some(block => normalize(block.text).includes(term));
      items[position].hidden = !matched;
      matches += Number(matched);
    });
    document.getElementById('book-search-status').textContent = term ? matches + ' matching sections' : '';
  };
}

function highlightTitle(title) {
  const needle = query.trim();
  if (!needle) return esc(title);
  const start = title.toLowerCase().indexOf(needle.toLowerCase());
  if (start < 0) return esc(title);
  const end = start + needle.length;
  return esc(title.slice(0,start))+'<mark>'+esc(title.slice(start,end))+'</mark>'+esc(title.slice(end));
}

function resetDeviceData() {
  if (!window.confirm('Clear saved items, progress and preferences on this device?')) return;
  for (const key of ['favorites','progress','size','dark','theme','line-spacing','novena-resume','book-positions','chapter-marks']) {
    try { localStorage.removeItem('mt-'+key); } catch {}
  }
  fav = [];
  done = {};
  for (const key of Object.keys(resume)) delete resume[key];
  for (const key of Object.keys(bookPositions)) delete bookPositions[key];
  for (const key of Object.keys(chapterMarks)) delete chapterMarks[key];
  size = 20;
  spacing = '1.95';
  theme = 'system';
  document.getElementById('theme').value = theme;
  apply();
  render(false);
  main.focus();
}
main.addEventListener('change', event => {
  if (event.target.matches('[data-step-url]')) location.hash = event.target.value;
});

function savedChapters() {
  const links = D.entries.filter(book => book.type === 'book').flatMap(book => {
    const archive = D.entries.find(entry => entry.id === book.readerId);
    return (archive?.archive || []).filter(block => (chapterMarks[book.id] || []).includes(block.id))
      .map(block => '<li><a href="'+esc(bookURL(book,block.id))+'">'+esc(block.text)+'</a></li>');
  });
  return links.length ? '<section class="subsection"><h2>Bookmarked chapters</h2><ul>'+links.join('')+'</ul></section>' : '';
}

main.addEventListener('click', event => {
  const marker = event.target.closest('[data-chapter-mark]');
  if (marker) {
    const {chapterMark, chapter} = marker.dataset;
    const current = chapterMarks[chapterMark] || [];
    const saved = !current.includes(chapter);
    chapterMarks[chapterMark] = saved ? [...current, chapter] : current.filter(id=>id!==chapter);
    save('chapter-marks', chapterMarks);
    marker.setAttribute('aria-pressed', String(saved));
    marker.textContent = saved ? 'Remove chapter bookmark' : 'Bookmark chapter';
  }
  const reset = event.target.closest('[data-reset-novena]');
  if (reset && window.confirm('Clear the saved position and completed days for this novena?')) {
    const id = reset.dataset.resetNovena;
    delete done[id];
    delete resume[id];
    save('progress', done);
    save('novena-resume', resume);
    render(false);
    main.querySelector('h1')?.setAttribute('tabindex','-1');
    main.querySelector('h1')?.focus({preventScroll:true});
  }
});
