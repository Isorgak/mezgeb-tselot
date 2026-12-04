const NOVENA_SECTIONS = [
  ['history', 'ታሪኽ'],
  ['prayers', 'ጸሎታት'],
  ['preparation', 'ኣደጋግማ'],
  ['days', 'ጸሎተ ታስዕቲ'],
  ['sources', 'መወከሲታት'],
];
const novenaURL = (entry, part = '') => '#novena/' + entry.id + (part ? '/' + part : '');
const resume = load('novena-resume', {});
const archiveRange = (entry, start, end) => {
  const first = start ? entry.archive.findIndex(block => block.id === start) : 0;
  const last = entry.archive.findIndex(block => block.id === end);
  return first < 0 || last < first ? [] : entry.archive.slice(first, last + 1);
};
const nestedPrayers = entry => (entry.detail?.prayers || []).map(prayer => {
  const [heading, ...blocks] = archiveRange(entry, prayer.start, prayer.end);
  return { ...prayer, title: heading.text, blocks, href: novenaURL(entry, 'prayer/' + prayer.id) };
});
const renderArchiveBlocks = (blocks, heading = 'h3') => blocks.map(block =>
  block.kind === 'heading'
    ? '<' + heading + '>' + esc(block.text) + '</' + heading + '>'
    : '<p>' + esc(block.text) + '</p>'
).join('');

function dayChooser(entry, current) {
  return `<nav class="day-buttons novena-days" aria-label="Choose a novena day">
    ${entry.days.map(day => `<a href="${novenaURL(entry, day.day + (location.hash.includes('/step/') ? '/step/1' : ''))}" aria-label="${esc(day.title)}${completed(entry).includes(day.day) ? ', completed' : ''}"${day.day === current ? ' aria-current="page"' : ''}>${day.day}${completed(entry).includes(day.day) ? ' ✓' : ''}</a>`).join('')}
  </nav>`;
}

function novenaDetail(entry, part, prayerId) {
  const detail = entry.detail;
  const prayers = nestedPrayers(entry);
  const chosen = prayers.find(prayer => prayer.id === prayerId);
  const section = chosen ? 'prayers' : NOVENA_SECTIONS.some(([key]) => key === part) ? part : 'history';
  const point = resume[entry.id];
  const resumed = !completed(entry).includes(point?.day) && entry.days.some(day => day.day === point?.day)
    ? point.day + (point.step ? '/step/' + point.step : '')
    : nextDay(entry);
  const content = {
    history: () => `<h2>ታሪኻዊ መበቆል</h2>
      <p class="muted" lang="en">History and testimonies from the original booklet.</p>
      <div class="reader-text">${paras(detail.origin)}</div>
      ${detail.cover ? `<details class="source"><summary>Original cover and attribution</summary>${assetImage(detail.cover,'cover','Original booklet cover')}</details>` : ''}
      <div class="reader-text">${renderArchiveBlocks(archiveRange(entry, null, detail.historyEnd))}</div>`,
    prayers: () => `<h2>${esc(detail.prayerHeading)}</h2>
      <nav class="novena-sections" aria-label="Introductory prayers">${prayers.map(prayer =>
        `<a href="${prayer.href}"${chosen?.id === prayer.id ? ' aria-current="page"' : ''}>${esc(prayer.title)}</a>`).join('')}</nav>
      <div class="reader-text">${(chosen ? [chosen] : prayers).map(prayer => `<section>
        <h3>${esc(prayer.title)}</h3>${renderArchiveBlocks(prayer.blocks)}</section>`).join('')}</div>`,
    preparation: () => `<h2>ኣደጋግማ</h2><aside class="note" lang="en"><strong>Guide for this reader</strong>
      <p>Prepare with the Sign of the Cross and an act of contrition. You may quietly bring one intention to prayer. Pray the first two Mysteries of the Rosary, then the common supplication. Pray the third and fourth Mysteries, then read the day’s meditation and reflection. Finish the Rosary with the fifth Mystery and its remaining prayers, say the concluding prayer, and close with the Sign of the Cross.</p>
      <p>The guided days follow the expanded document. The original booklet places meditation after the third repetition.</p></aside>
      <div class="reader-text">${renderArchiveBlocks(archiveRange(entry, ...detail.preparation))}</div>
      ${dayChooser(entry)}`,
    days: () => `<h2>ጸሎተ ታስዕቲ</h2><p><a href="${novenaURL(entry, 'preparation')}">ኣደጋግማ</a></p>${dayChooser(entry)}`,
    sources: () => {
      const [first, last, attribution] = detail.credits;
      return `<h2>መወከሲታት</h2>${related(entry)}
        <p><a href="#archive/${entry.id}">ምሉእ መጽሓፍ</a></p>
        <div class="reader-text">${renderArchiveBlocks(archiveRange(entry, first, last))}
        ${renderArchiveBlocks(archiveRange(entry, attribution, attribution))}
        <h3 lang="en">Expanded document attribution</h3>${paras([detail.wordCredit])}</div>
        `;
    },
  };
  main.innerHTML = `<div class="reader">${tools(entry)}
    <header class="reader-panel novena-intro">${assetImage(detail.artwork,'',entry.title)}
      <div><p class="tag">${entry.days.length} መዓልታት</p><h1>${esc(entry.title)}</h1>
      <p lang="en">${esc(entry.englishTitle)}</p><p lang="en">${esc(detail.description)}</p>
      <div class="actions">${aBtn(novenaURL(entry, entry.days[0].day + '/step/1'), 'ጀምር · Start')}
      ${point || completed(entry).length ? aBtn(novenaURL(entry, resumed), 'ቀጽል · Continue', 'secondary') : ''}
      ${point || completed(entry).length ? '<button data-reset-novena="'+esc(entry.id)+'">Reset novena progress</button>' : ''}</div></div></header>
    <nav class="novena-sections" aria-label="Novena sections">${NOVENA_SECTIONS.map(([key, label]) =>
      `<a href="${novenaURL(entry, key)}"${key === section ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
    <article class="reader-panel" id="novena-section" tabindex="-1">${content[section]()}</article></div>`;
}

function prayerStep(entry, day, step, index) {
  const blocks = step.blocks.map(key => {
    const text = day.blocks[key] ?? entry.guide.shared[key] ?? [];
    return `<div class="novena-block${key === 'reflection' ? ' novena-reflection' : ''}">${paras(text)}</div>`;
  }).join('');
  const icon = step.kind === 'cross' ? '✝' : step.kind === 'rosary' ? '<span class="rosary-beads"></span>' : '';
  return `<section class="step novena-step ${esc(step.kind || '')}" data-prayer-step="${index}">
    <h2 tabindex="-1">${icon ? `<span aria-hidden="true" class="novena-icon">${icon}</span>` : ''}${esc(step.title)}</h2>
    ${blocks}${step.guidance ? `<p class="note" lang="en">${esc(step.guidance)}</p>` : ''}</section>`;
}

function guidedNovena(entry, dayNumber, mode, stepNumber) {
  const day = entry.days.find(item => item.day === Number(dayNumber));
  if (!day) return novenaDetail(entry, 'days');
  const steps = entry.guide.steps;
  const guided = mode === 'step';
  const index = Number.isInteger(Number(stepNumber)) && Number(stepNumber) > 0
    ? Math.min(Number(stepNumber), steps.length) : 1;
  const dayURL = novenaURL(entry, day.day);
  const stepURL = step => dayURL + '/step/' + step;
  const previous = entry.days[entry.days.indexOf(day) - 1];
  const next = entry.days[entry.days.indexOf(day) + 1];
  const done = completed(entry).includes(day.day);

  resume[entry.id] = { day: day.day, step: guided ? index : null };
  save('novena-resume', resume);

  main.innerHTML = `<div class="reader">${tools(entry)}
    <header class="reader-panel novena-day-header"><a href="${novenaURL(entry)}">${esc(entry.title)}</a>
    <h1 tabindex="-1">${esc(day.title)}</h1>${dayChooser(entry, day.day)}
    <label class="day-progress"><span lang="en">${completed(entry).length} of ${entry.days.length} days completed</span>
      <progress value=${completed(entry).length} max=${entry.days.length}></progress></label>
    <div class="actions">${aBtn(novenaURL(entry, 'preparation'), 'ኣደጋግማ', 'secondary')}
    ${aBtn(guided ? dayURL : stepURL(1), guided ? 'Continuous reading' : 'Prayer Mode', 'secondary')}<button data-share>Share</button></div></header>
    <article class="reader-panel novena-day">
    ${guided ? `<div class="step-navigation">
      <label>Step ${index} of ${steps.length} <select data-step-url>
        ${steps.map((step, position) => `<option value="${stepURL(position + 1)}"${position + 1 === index ? ' selected' : ''}>${position + 1}. ${esc(step.title)}</option>`).join('')}
      </select></label><progress value="${index}" max="${steps.length}" aria-label="Prayer step"></progress>
      </div>` : ''}
    <div class="reader-text">${guided ? prayerStep(entry, day, steps[index - 1], index) : steps.map((step, i) => prayerStep(entry, day, step, i + 1)).join('')}</div>
    ${guided ? `<nav class="actions" aria-label="Prayer steps">
      ${index > 1 ? aBtn(stepURL(index - 1), '← ዝሓለፈ', 'secondary') : ''}
      ${index < steps.length ? aBtn(stepURL(index + 1), 'ቀጻሊ →') : ''}</nav>` : ''}
    ${!guided || index === steps.length ? `<div class="actions novena-completion">
      ${previous ? aBtn(novenaURL(entry, previous.day), '← Previous day', 'secondary') : ''}
      <button class="primary" data-complete="${day.day}" data-id="${esc(entry.id)}" aria-pressed="${done}">${done ? '✓ ተዛዚሙ · ምልክት ኣልዕል' : 'ጸሎት ዛዝም'}</button>
      ${next ? aBtn(novenaURL(entry, next.day + (guided ? '/step/1' : '')), 'Next day →', 'secondary') : ''}</div>
      ${completed(entry).length === entry.days.length ? '<p role="status" lang="en">All nine days completed.</p>' : ''}
      <p class="muted" lang="en">Progress is saved on this device.</p>` : ''}
      <details class="source"><summary>መወከሲታት · Sources</summary>
      <p><a href="${novenaURL(entry,'sources')}">Novena source and artwork acknowledgements</a></p></details>
    </article></div>`;
}

async function shareNovena() {
  const url = location.href;
  try {
    if (navigator.share) {
      await navigator.share({ url });
    } else if (navigator.clipboard && !url.startsWith('file:')) {
      await navigator.clipboard.writeText(url);
      window.alert('Link copied.');
    } else {
      window.prompt('Copy this link for use on the same site.', location.hash);
    }
  } catch (error) {
    if (error.name !== 'AbortError') window.prompt('Copy this link.', url);
  }
}
