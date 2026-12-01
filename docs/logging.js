// "Log an activity": pick an exercise (search, category filter, drawings),
// then record time and effort with a live breakdown of the points it earns.
// feedback() is also the save step after a timed session.

const logPicker = {search: '', category: 'All'};
const LOG_MINUTES = [0.5, 1, 2, 3, 5, 10, 15, 20, 30];
const effortWord = n => n <= 3 ? 'Easy' : n <= 6 ? 'Moderate' : n <= 8 ? 'Vigorous' : 'Near maximum';
const minutesText = m => (Math.round(m * 100) / 100).toString();

function lastSecondsFor(id) {
  const last = state.logs.slice().reverse().find(l => l.id === id);
  return last ? last.seconds : state.settings.duration;
}

function logRow(e) {
  const rating = exerciseRating(e), level = intensityLabel(rating);
  return `<button type="button" class="log-row" data-log-pick="${esc(e.id)}"><span class="mini-art">${art(e)}</span><span class="log-row-text"><strong>${esc(e.name)}</strong><small><span style="color:${CATEGORIES[e.category]}">${e.category}</span> · ${e.equipment === 'None' ? 'No equipment' : esc(e.equipment)}</small><small class="intensity-${level.toLowerCase()}">${level} · ${rating.toFixed(1)} pts/min</small></span><span class="log-row-go" aria-hidden="true">›</span></button>`;
}

function manualLog(id) {
  if (id && get(id)) return feedback(get(id), lastSecondsFor(id), 'Regular', true);
  modal(`<div class="modalhead"><h2>Log an activity</h2><button class="iconbtn" data-close aria-label="Close">${ico('close')}</button></div><p class="muted log-sub">What did you do? You'll add the time and effort next.</p><input id="log-search" type="search" placeholder="Search exercises, muscles or benefits…" aria-label="Search exercises" value="${esc(logPicker.search)}" autocomplete="off"><div class="chips log-chips">${['All', ...Object.keys(CATEGORIES)].map(c => `<button type="button" class="chip ${logPicker.category === c ? 'active' : ''}" data-log-cat="${c}">${c}</button>`).join('')}</div><div id="log-list" class="log-list"></div>`);
  const draw = () => {
    const q = logPicker.search.trim().toLowerCase(), cat = logPicker.category;
    const match = e => (cat === 'All' || e.category === cat) && (!q || `${e.name} ${e.muscles} ${e.benefits} ${e.category}`.toLowerCase().includes(q));
    const list = all().filter(match);
    let html;
    if (!q && cat === 'All') {
      const menu = state.routine.map(get).filter(Boolean);
      const recentIds = [...new Set(state.logs.slice().reverse().map(l => l.id))].filter(x => get(x) && !state.routine.includes(x)).slice(0, 4);
      const shown = new Set([...menu.map(e => e.id), ...recentIds]);
      html = (menu.length ? `<h4>On your menu</h4>${menu.map(logRow).join('')}` : '') + (recentIds.length ? `<h4>Logged recently</h4>${recentIds.map(x => logRow(get(x))).join('')}` : '') + `<h4>All exercises</h4>${list.filter(e => !shown.has(e.id)).map(logRow).join('')}`;
    } else {
      html = list.length ? `<h4>${list.length} ${list.length === 1 ? 'exercise' : 'exercises'}</h4>${list.map(logRow).join('')}` : '<div class="empty">No matching exercises. Try another word or category.</div>';
    }
    $('#log-list').innerHTML = html;
    document.querySelectorAll('[data-log-pick]').forEach(b => b.onclick = () => manualLog(b.dataset.logPick));
  };
  $('#log-search').oninput = ev => { logPicker.search = ev.target.value; draw(); };
  document.querySelectorAll('[data-log-cat]').forEach(b => b.onclick = () => {
    logPicker.category = b.dataset.logCat;
    document.querySelectorAll('[data-log-cat]').forEach(x => x.classList.toggle('active', x === b));
    draw();
  });
  draw();
  if (matchMedia('(min-width: 601px)').matches) $('#log-search').focus();
}

function feedback(e, seconds, mode, manual) {
  const rating = exerciseRating(e), level = intensityLabel(rating), goal = scoreGoals().daily, before = sumPoints(todayLogs());
  const startEffort = mode === 'Gentle' ? 2 : 4, startMin = seconds / 60;
  modal(`<div class="modalhead">${manual ? `<button class="iconbtn" id="log-back" type="button" aria-label="Back to the exercise list">‹</button>` : ''}<h2>${manual ? 'Log your movement' : 'A little movement, done.'}</h2><button class="iconbtn" data-close aria-label="Close">${ico('close')}</button></div>
<div class="log-head"><span class="mini-art">${art(e)}</span><div><h3>${esc(e.name)}</h3><p><span style="color:${CATEGORIES[e.category]}">${e.category}</span> · <span class="intensity-${level.toLowerCase()}">${level} · ${rating.toFixed(1)} pts/min</span></p></div></div>
<form id="feedback">
${manual ? `<div class="field"><label class="label" for="log-min">How long?</label><div class="chips log-time">${LOG_MINUTES.map(m => `<button type="button" class="chip" data-min="${m}">${m < 1 ? '30 sec' : m + ' min'}</button>`).join('')}</div><div class="log-min-input"><input id="log-min" type="number" min="0.25" max="240" step="0.25" value="${minutesText(startMin)}" required inputmode="decimal"><span>minutes</span></div></div>` : `<p class="muted">${timeText(seconds)} of movement recorded.</p>`}
<div class="field"><label class="label" for="effort">How hard did it feel? <span id="effort-value">${startEffort}</span>/10 · <span id="effort-word">${effortWord(startEffort)}</span></label><input id="effort" type="range" min="1" max="10" value="${startEffort}" class="wide"><p class="hint">1–3 easy · 4–6 moderate · 7–8 vigorous · 9–10 near maximum. You do not need to aim for maximum effort.</p></div>
<div class="points-breakdown" aria-live="polite"><div class="pb-eq"><span><b id="pb-min"></b><small>minutes</small></span><i>×</i><span><b>${rating.toFixed(1)}</b><small>pts/min · ${level}</small></span><i>×</i><span><b id="pb-factor"></b><small>felt <span id="pb-effort"></span>/10</small></span><i>=</i><span class="pb-total"><b id="pb-total"></b><small>points</small></span></div><div class="pb-today"><div class="row between"><span>Today</span><span><span class="muted">${showPoints(before)} →</span> <b id="pb-after"></b> / ${goal} pts</span></div><div class="track"><i class="pb-before" style="width:${Math.min(100, before / goal * 100)}%"></i><i id="pb-add" class="pb-add"></i></div><small id="pb-note"></small></div></div>
<details class="log-more"><summary>More details <span class="muted">(optional)</span></summary><div class="field"><label class="label" for="vigorous">Minutes actually spent at vigorous aerobic effort</label><input id="vigorous" type="number" min="0" step="any" value="0" required><p class="hint" id="vigorous-hint"></p></div><div class="field"><label class="label" for="session-notes">How did your body feel?</label><textarea id="session-notes" rows="2" maxlength="1000" placeholder="Energy, discomfort, what to change next time…"></textarea></div></details>
<button class="btn primary wide" type="submit">${ico('check')} Save break</button></form>`);

  const secs = () => manual ? Math.round(Number($('#log-min').value) * 60) : seconds;
  const update = () => {
    const s = secs(), eff = +$('#effort').value, pts = s > 0 ? breakPoints(s, rating, eff) : 0, after = before + pts;
    $('#effort-value').textContent = eff; $('#effort-word').textContent = effortWord(eff);
    $('#pb-min').textContent = s > 0 ? minutesText(s / 60) : '–';
    $('#pb-factor').textContent = '×' + effortFactor(eff).toFixed(1); $('#pb-effort').textContent = eff;
    $('#pb-total').textContent = showPoints(pts); $('#pb-after').textContent = showPoints(after);
    $('#pb-add').style.width = Math.max(0, Math.min(100, after / goal * 100) - Math.min(100, before / goal * 100)) + '%';
    $('#pb-note').textContent = before >= goal ? 'Daily goal already reached. Every break still counts toward your week.' : after >= goal ? 'This break completes your daily goal.' : `${Math.ceil(goal - after)} pts left for today after this break.`;
    $('#vigorous').max = (s / 60).toFixed(4); $('#vigorous-hint').textContent = `Leave at 0 for gentle movement, mobility, or strength effort alone. Vigorous aerobic effort means breathing hard enough that only a few words are comfortable. Maximum for this break: ${(s / 60).toFixed(2)} min.`;
    document.querySelectorAll('[data-min]').forEach(b => b.classList.toggle('active', Math.abs(+b.dataset.min * 60 - s) < 1));
  };
  $('#effort').oninput = update;
  if (manual) {
    $('#log-min').oninput = update;
    document.querySelectorAll('[data-min]').forEach(b => b.onclick = () => { $('#log-min').value = b.dataset.min; update(); });
    $('#log-back').onclick = () => manualLog();
  }
  update();
  $('#feedback').onsubmit = ev => {
    ev.preventDefault();
    const s = secs(), v = Number($('#vigorous').value);
    if (manual && (!Number.isFinite(s) || s < 15 || s > 14400)) { toast('Enter a time between 15 seconds and 240 minutes.'); return; }
    if (!Number.isFinite(v) || v < 0 || v > s / 60 + .00001) { toast('Vigorous minutes must fit within the recorded time.'); return; }
    const record = {uid: crypto.randomUUID(), id: e.id, name: e.name, category: e.category, muscles: e.muscles, benefits: e.benefits, at: new Date().toISOString(), day: dateKey(), seconds: s, effort: +$('#effort').value, vigorous: Math.round(v * 100) / 100, notes: $('#session-notes').value.trim(), mode};
    state.logs.push(record); save(); clearSession(); $('#modal').close(); render();
    toast(lastSaveError ? 'Break recorded in memory. Export a backup now.' : `Break saved · +${showPoints(logPoints(record))} points`);
  };
}
