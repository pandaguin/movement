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
  modal(`<div class="modalhead"><h2>Log an activity</h2><button class="iconbtn" data-close aria-label="Close">${ico('close')}</button></div><input id="log-search" type="search" placeholder="Search exercises, muscles or benefits…" aria-label="Search exercises" value="${esc(logPicker.search)}" autocomplete="off"><div class="chips log-chips">${['All', ...Object.keys(CATEGORIES), 'Yoga'].map(c => `<button type="button" class="chip ${logPicker.category === c ? 'active' : ''}" data-log-cat="${c}">${c}</button>`).join('')}</div><div id="log-list" class="log-list"></div>`);
  const draw = () => {
    const q = logPicker.search.trim().toLowerCase(), cat = logPicker.category;
    const match = e => (cat === 'All' || (cat === 'Yoga' ? e.style === 'Yoga' : e.category === cat)) && (!q || `${e.name} ${e.muscles} ${e.benefits} ${e.category} ${e.style || ''}`.toLowerCase().includes(q));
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

const PENCIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/></svg>';
const TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>';
const localInput = d => `${dateKey(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const whenText = at => new Date(at).toLocaleString('en-GB', {weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'});
const dayLabel = day => day === dateKey() ? 'Today' : new Date(day + 'T12:00:00').toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long'});
// The exercise behind a log; logs of deleted custom exercises still open.
const logExercise = l => get(l.id) || {id: l.id, name: l.name, category: l.category, muscles: l.muscles || [], benefits: l.benefits || [], equipment: 'None', motion: ''};

// Save step for a timed session (manual false), a new manual log (manual true),
// or an existing log (opts.edit). opts.back reopens the screen this came from.
function feedback(e, seconds, mode, manual, opts = {}) {
  const edit = opts.edit, rating = exerciseRating(e), level = intensityLabel(rating), goal = scoreGoals().daily;
  const startEffort = edit ? edit.effort : mode === 'Gentle' ? 2 : 4, startMin = seconds / 60, startWhen = localInput(edit ? new Date(edit.at) : new Date());
  const whenField = `<div class="field"><label class="label" for="log-when">When</label><input id="log-when" type="datetime-local" value="${startWhen}" max="${localInput(new Date())}" required></div>`;
  modal(`<div class="modalhead">${manual ? `<button class="iconbtn" id="log-back" type="button" aria-label="${edit ? 'Back to the list' : 'Back to the exercise list'}">‹</button>` : ''}<h2>${edit ? 'Edit activity' : manual ? 'Log your movement' : 'Save break'}</h2><button class="iconbtn" data-close aria-label="Close">${ico('close')}</button></div>
<div class="log-head"><span class="mini-art">${art(e)}</span><div><h3>${esc(e.name)}</h3><p><span style="color:${CATEGORIES[e.category]}">${e.category}</span> · <span class="intensity-${level.toLowerCase()}">${level} · ${rating.toFixed(1)} pts/min</span></p></div></div>
<form id="feedback">
${edit ? whenField : ''}
${manual ? `<div class="field"><label class="label" for="log-min">How long?</label><div class="chips log-time">${LOG_MINUTES.map(m => `<button type="button" class="chip" data-min="${m}">${m < 1 ? '30 sec' : m + ' min'}</button>`).join('')}</div><div class="log-min-input"><input id="log-min" type="number" min="0.25" max="240" step="0.25" value="${minutesText(startMin)}" required inputmode="decimal"><span>minutes</span></div></div>` : `<p class="muted">${timeText(seconds)} of movement recorded.</p>`}
<div class="field"><label class="label" for="effort">How hard did it feel? <span id="effort-value">${startEffort}</span>/10 · <span id="effort-word">${effortWord(startEffort)}</span></label><input id="effort" type="range" min="1" max="10" value="${startEffort}" class="wide"><p class="hint">1–3 easy · 4–6 moderate · 7–8 vigorous · 9–10 near maximum</p></div>
<div class="points-breakdown" aria-live="polite"><div class="pb-eq"><span><b id="pb-min"></b><small>minutes</small></span><i>×</i><span><b>${rating.toFixed(1)}</b><small>pts/min · ${level}</small></span><i>×</i><span><b id="pb-factor"></b><small>felt <span id="pb-effort"></span>/10</small></span><i>=</i><span class="pb-total"><b id="pb-total"></b><small>points</small></span></div><div class="pb-today"><div class="row between"><span id="pb-day">Today</span><span><span class="muted" id="pb-before"></span> <b id="pb-after"></b> / ${goal} pts</span></div><div class="track"><i class="pb-before" id="pb-bar"></i><i id="pb-add" class="pb-add"></i></div><small id="pb-note"></small></div></div>
<details class="log-more" ${edit && (edit.vigorous || edit.notes) ? 'open' : ''}><summary>More details <span class="muted">(optional)</span></summary>${manual && !edit ? whenField.replace('>When<', '>When did you do it?<') : ''}<div class="field"><label class="label" for="vigorous">Minutes actually spent at vigorous aerobic effort</label><input id="vigorous" type="number" min="0" step="any" value="${edit ? edit.vigorous : 0}" required><p class="hint" id="vigorous-hint"></p></div><div class="field"><label class="label" for="session-notes">How did your body feel?</label><textarea id="session-notes" rows="2" maxlength="1000" placeholder="Energy, discomfort, what to change next time…">${edit ? esc(edit.notes) : ''}</textarea></div></details>
<button class="btn primary wide" type="submit">${ico('check')} ${edit ? 'Save changes' : 'Save break'}</button></form>`);

  const secs = () => manual ? Math.round(Number($('#log-min').value) * 60) : seconds;
  const when = () => { const v = $('#log-when') && $('#log-when').value; const d = v ? new Date(v) : new Date(); return Number.isFinite(d.getTime()) ? d : null; };
  const update = () => {
    const s = secs(), eff = +$('#effort').value, pts = s > 0 ? breakPoints(s, rating, eff) : 0;
    const d = when(), day = d ? dateKey(d) : dateKey(), before = sumPoints(state.logs.filter(l => l.day === day && (!edit || l.uid !== edit.uid))), after = before + pts;
    $('#effort-value').textContent = eff; $('#effort-word').textContent = effortWord(eff);
    $('#pb-min').textContent = s > 0 ? minutesText(s / 60) : '–';
    $('#pb-factor').textContent = '×' + effortFactor(eff).toFixed(1); $('#pb-effort').textContent = eff;
    $('#pb-total').textContent = showPoints(pts); $('#pb-after').textContent = showPoints(after);
    $('#pb-day').textContent = dayLabel(day); $('#pb-before').textContent = showPoints(before) + ' →';
    $('#pb-bar').style.width = Math.min(100, before / goal * 100) + '%';
    $('#pb-add').style.width = Math.max(0, Math.min(100, after / goal * 100) - Math.min(100, before / goal * 100)) + '%';
    $('#pb-note').textContent = before >= goal ? 'Daily goal already reached that day.' : after >= goal ? 'This break completes the daily goal.' : `${Math.ceil(goal - after)} pts left that day after this break.`;
    $('#vigorous').max = (s / 60).toFixed(4); $('#vigorous-hint').textContent = `Time breathing hard enough that only a few words are comfortable. Max ${(s / 60).toFixed(2)} min.`;
    document.querySelectorAll('[data-min]').forEach(b => b.classList.toggle('active', Math.abs(+b.dataset.min * 60 - s) < 1));
  };
  $('#effort').oninput = update;
  if ($('#log-when')) $('#log-when').oninput = update;
  if (manual) {
    $('#log-min').oninput = update;
    document.querySelectorAll('[data-min]').forEach(b => b.onclick = () => { $('#log-min').value = b.dataset.min; update(); });
    $('#log-back').onclick = () => opts.back ? opts.back() : manualLog();
  }
  update();
  $('#feedback').onsubmit = ev => {
    ev.preventDefault();
    const s = secs(), v = Number($('#vigorous').value), d = when();
    if (manual && (!Number.isFinite(s) || s < 15 || s > 14400)) { toast('Enter a time between 15 seconds and 240 minutes.'); return; }
    if (!Number.isFinite(v) || v < 0 || v > s / 60 + .00001) { toast('Vigorous minutes must fit within the recorded time.'); return; }
    if (!d || d.getTime() > Date.now() + 120000 || d.getFullYear() < 2000) { toast('Choose a date and time that is not in the future.'); return; }
    const fields = {at: d.toISOString(), day: dateKey(d), seconds: s, effort: +$('#effort').value, vigorous: Math.round(v * 100) / 100, notes: $('#session-notes').value.trim()};
    if (edit) {
      const updated = updateLog(edit.uid, fields); render();
      toast(lastSaveError ? 'Change kept in memory. Export a backup now.' : `Activity updated · ${showPoints(logPoints(updated))} points`);
      if (opts.back) opts.back(); else $('#modal').close();
      return;
    }
    const record = {uid: crypto.randomUUID(), id: e.id, name: e.name, category: e.category, muscles: e.muscles, benefits: e.benefits, ...fields, mode};
    state.logs.push(record); if (typeof nextUp !== 'undefined' && nextUp === record.id) setNext(null); save(); clearSession(); $('#modal').close(); render();
    toast(lastSaveError ? 'Break recorded in memory. Export a backup now.' : `Break saved · +${showPoints(logPoints(record))} points`);
  };
}

// Replace (never mutate) a log so sync sees the change and uploads it.
function updateLog(uid, fields) {
  let updated = null;
  state.logs = state.logs.map(l => l.uid === uid ? (updated = {...l, ...fields}) : l);
  save();
  return updated;
}

// Remove a log. Sync records the removal as a tombstone, so it disappears on
// every device and can't be revived by a device that still has an old copy.
function deleteLog(uid) {
  state.logs = state.logs.filter(l => l.uid !== uid);
  save();
}

function editLog(uid, back) {
  const l = state.logs.find(x => x.uid === uid);
  if (!l) { toast('That activity no longer exists.'); return back ? back() : $('#modal').close(); }
  feedback(logExercise(l), l.seconds, l.mode, true, {edit: l, back});
}

// Activity lists behind the stat cards: today, this week, vigorous minutes, variety.
const ACTIVITY_VIEWS = {
  today: {title: 'Today’s activities', logs: () => todayLogs(), empty: 'Nothing logged today yet.'},
  week: {title: 'This week’s activities', logs: () => weekLogs(), byDay: true, empty: 'Nothing logged this week yet.'},
  vigorous: {title: 'Vigorous minutes this week', logs: () => weekLogs().filter(l => l.vigorous > 0), byDay: true, empty: 'No vigorous minutes logged this week. Add them under “More details” when you log or edit a break.'},
  variety: {title: 'This week by category', logs: () => weekLogs(), byCategory: true, empty: 'Nothing logged this week yet.'},
};

function activityRow(l) {
  const e = logExercise(l);
  return `<div class="activity-row" data-row="${esc(l.uid)}"><span class="mini-art">${art(e)}</span><div class="activity-text"><strong>${esc(l.name)}</strong><small>${whenText(l.at)}</small><small><span style="color:${CATEGORIES[l.category]}">${l.category}</span> · ${minutesText(l.seconds / 60)} min · felt ${l.effort}/10 · <b class="pts">${showPoints(logPoints(l))} pts</b>${l.vigorous ? ` · ${l.vigorous} vigorous min` : ''}</small>${l.notes ? `<small class="activity-note">${esc(l.notes)}</small>` : ''}</div><div class="activity-actions"><button type="button" class="iconbtn" data-edit-row="${esc(l.uid)}" aria-label="Edit ${esc(l.name)}" title="Edit">${PENCIL}</button><button type="button" class="iconbtn danger" data-delete-row="${esc(l.uid)}" aria-label="Delete ${esc(l.name)}" title="Delete">${TRASH}</button></div></div>`;
}

function activityList(kind) {
  const v = ACTIVITY_VIEWS[kind] || ACTIVITY_VIEWS.week, logs = v.logs().slice().sort((a, b) => b.at.localeCompare(a.at));
  const reopen = () => activityList(kind), pts = sumPoints(logs), mins = logs.reduce((s, l) => s + l.seconds, 0) / 60, vig = logs.reduce((s, l) => s + l.vigorous, 0);
  const summary = logs.length ? `${logs.length} ${logs.length === 1 ? 'activity' : 'activities'} · ${minutesText(mins)} min · ${showPoints(pts)} pts${kind === 'vigorous' ? ` · ${Math.round(vig * 100) / 100} vigorous min` : ''}` : '';
  let body;
  if (!logs.length) body = `<div class="empty">${v.empty}</div>`;
  else if (v.byCategory) body = Object.keys(CATEGORIES).map(c => { const g = logs.filter(l => l.category === c); return `<h4><span style="color:${CATEGORIES[c]}">${c}</span> <span class="muted">${g.length ? `${g.length} · ${showPoints(sumPoints(g))} pts` : 'not yet this week'}</span></h4>${g.map(activityRow).join('')}`; }).join('');
  else if (v.byDay) body = [...new Set(logs.map(l => l.day))].map(d => { const g = logs.filter(l => l.day === d); return `<h4>${dayLabel(d)} <span class="muted">${showPoints(sumPoints(g))} pts</span></h4>${g.map(activityRow).join('')}`; }).join('');
  else body = logs.map(activityRow).join('');
  modal(`<div class="modalhead"><h2>${v.title}</h2><button class="iconbtn" data-close aria-label="Close">${ico('close')}</button></div>${summary ? `<p class="muted log-sub">${summary}</p>` : ''}<div class="activity-list">${body}</div><button class="btn wide mt" id="activity-add">${ico('plus')} Log an activity</button>`);
  $('#activity-add').onclick = () => manualLog();
  document.querySelectorAll('[data-edit-row]').forEach(b => b.onclick = () => editLog(b.dataset.editRow, reopen));
  document.querySelectorAll('[data-delete-row]').forEach(b => b.onclick = () => {
    const uid = b.dataset.deleteRow, actions = b.closest('.activity-actions');
    actions.innerHTML = `<span class="confirm-text">Delete?</span><button type="button" class="btn small ghost" data-keep>Keep</button><button type="button" class="btn small danger" data-confirm>Delete</button>`;
    actions.querySelector('[data-keep]').onclick = reopen;
    actions.querySelector('[data-confirm]').onclick = () => { deleteLog(uid); render(); toast('Activity deleted'); reopen(); };
  });
}
