// Movement points: a daily score built from what you log.
//
//   points = minutes × exercise rating × effort factor
//
// Exercise rating: points per minute, set to the exercise's approximate energy
// cost in METs (multiples of resting energy use), taken from the closest entries
// in the Compendium of Physical Activities (Ainsworth et al., 2011; Herrmann et
// al., 2024: https://pacompendium.com). These are population estimates for
// guidance, not a measurement of your own energy use.
//
// Effort factor: how hard the break felt (1–10) nudges the rating up or down,
// 0.6 + 0.1 × effort, so effort 4 counts as-is, effort 2 as ×0.8, effort 8 as ×1.4.

const EXERCISE_RATING = {
  // Cardio
  march: 4.0, step: 3.5, walk: 4.3, heels: 3.5, box: 4.0, stepjack: 4.5, stairs: 6.0, knees: 3.8, seatedmarch: 2.5,
  // Strength
  sitstand: 3.5, squat: 3.5, calf: 2.8, wallpush: 3.8, hinge: 3.0, abduct: 2.8, hamcurl: 2.8, legext: 2.3,
  bridge: 3.0, deadbug: 2.8, row: 3.5, curlband: 3.5, toe: 2.3, scap: 2.0,
  // Mobility
  shoulder: 2.3, turn: 1.5, chin: 1.5, chest: 2.3, twist: 2.0, ankle: 1.8, wrist: 1.5, hands: 1.5, reach: 2.3, pelvic: 2.0, wallslide: 2.3,
  // Balance
  single: 2.3, tandem: 2.0, weight: 2.3, linewalk: 2.5,
  // Recovery
  breath: 1.3, stroll: 2.8,
  // Seven-minute workout (Klika & Jordan, ACSM Health & Fitness Journal, 2013) and burpees
  jumpjack: 7.7, highknees: 8.0, burpee: 8.0, stepup: 5.0, airsquat: 5.0, lunge: 4.0, wallsit: 3.5,
  pushup: 3.8, pushrot: 4.0, dips: 3.8, crunch: 3.8, plank: 3.8, sideplank: 3.5,
  // Yoga (Compendium: hatha yoga about 2.5 METs; held standing poses a little higher, restorative poses lower)
  mountain: 1.8, treepose: 2.3, warrior3: 3.0, chairpose: 3.3, warrior1: 3.0, warrior2: 3.0, boat: 3.0, catcow: 2.3, downdog: 2.8, triangle: 2.5, lowlunge: 2.5, cobra: 2.3, forwardfold: 2.3, seatedfold: 2.3, childpose: 1.5, legsupwall: 1.3, corpse: 1.3,
};
// Custom exercises (and logs of deleted ones) fall back to a typical value for their category.
const CATEGORY_RATING = {Cardio: 4.0, Strength: 3.0, Mobility: 2.0, Balance: 2.2, Recovery: 1.5};
const SCORE_DEFAULTS = {dailyPoints: 15, weeklyPoints: 90};
const RING_COLORS = {today: '#ffb766', week: '#8eacff', variety: '#72d6c1'};

function exerciseRating(e) { return EXERCISE_RATING[e.id] ?? CATEGORY_RATING[e.category] ?? 2; }
function intensityLabel(rating) { return rating >= 6 ? 'Vigorous' : rating >= 3 ? 'Moderate' : 'Light'; }
function effortFactor(effort) { return .6 + .1 * Math.min(10, Math.max(1, Number(effort) || 4)); }
function breakPoints(seconds, rating, effort) { return seconds / 60 * rating * effortFactor(effort); }
function logPoints(l) { return breakPoints(l.seconds, exerciseRating(l), l.effort); }
const sumPoints = logs => logs.reduce((s, l) => s + logPoints(l), 0);
const showPoints = n => n < 10 && n % 1 ? (Math.round(n * 10) / 10).toString() : String(Math.round(n));
function scoreGoals() { const s = state.settings; return {daily: s.dailyPoints || SCORE_DEFAULTS.dailyPoints, weekly: s.weeklyPoints || SCORE_DEFAULTS.weeklyPoints}; }

// Three concentric progress rings. Past 100% a ring stays full and the label shows the real total.
function ringsSVG(rings) {
  const size = 150, c = size / 2, width = 13, gap = 4;
  const arcs = rings.map((r, i) => {
    const rad = c - width / 2 - 2 - i * (width + gap), len = 2 * Math.PI * rad, f = Math.max(0, Math.min(1, r.value / r.goal || 0));
    return `<circle cx="${c}" cy="${c}" r="${rad}" fill="none" stroke="${r.color}" stroke-opacity=".18" stroke-width="${width}"/>` +
      (f > 0 ? `<circle cx="${c}" cy="${c}" r="${rad}" fill="none" stroke="${r.color}" stroke-width="${width}" stroke-linecap="round" stroke-dasharray="${(len * f).toFixed(1)} ${len.toFixed(1)}" transform="rotate(-90 ${c} ${c})"/>` : '');
  }).join('');
  return `<svg class="rings" viewBox="0 0 ${size} ${size}" role="img" aria-label="${rings.map(r => `${r.label}: ${r.text}`).join('; ')}">${arcs}</svg>`;
}

function scoreRings() {
  const goals = scoreGoals(), today = sumPoints(todayLogs()), week = sumPoints(weekLogs());
  const variety = Object.keys(CATEGORIES).filter(c => counts(weekLogs(), c) > 0).length;
  const rings = [
    {label: 'Today', value: today, goal: goals.daily, color: RING_COLORS.today, text: `${showPoints(today)} / ${goals.daily} pts`, note: today >= goals.daily ? 'Daily goal reached' : `${Math.ceil(goals.daily - today)} pts to go`},
    {label: 'This week', value: week, goal: goals.weekly, color: RING_COLORS.week, text: `${showPoints(week)} / ${goals.weekly} pts`, note: week >= goals.weekly ? 'Weekly goal reached' : `${Math.ceil(goals.weekly - week)} pts to go`},
    {label: 'Variety this week', value: variety, goal: 5, color: RING_COLORS.variety, text: `${variety} / 5 categories`, note: ''},
  ];
  return `<section class="panel score-panel">${ringsSVG(rings)}<div class="ring-legend"><div class="sectionhead"><h3>Movement points</h3><button class="btn small primary score-log" data-log>${ico('plus')} Log activity</button></div>${rings.map(r => `<div class="ring-row"><i style="background:${r.color}"></i><div><span class="label">${r.label}</span><strong>${r.text}</strong>${r.note ? `<small>${r.note}</small>` : ''}</div></div>`).join('')}<button class="linkbtn" id="score-help">How points work</button></div></section>`;
}

// Settings: goals, the formula, and every exercise's rating.
function scoreSettings() {
  const g = scoreGoals(), groups = ['Vigorous', 'Moderate', 'Light'].map(level => [level, all().filter(e => intensityLabel(exerciseRating(e)) === level).sort((a, b) => exerciseRating(b) - exerciseRating(a))]);
  return `<section class="panel" id="score"><h3>Movement points</h3><div class="field"><label class="label" for="daily-points">Daily points goal</label><input id="daily-points" type="number" min="1" max="500" value="${g.daily}"></div><div class="field"><label class="label" for="weekly-points">Weekly points goal</label><input id="weekly-points" type="number" min="1" max="3500" value="${g.weekly}"></div>
<div class="notice">Points = <strong>minutes × exercise rating × effort factor</strong></div>
<table class="score-table"><tr><th>Felt effort</th><td>2/10</td><td>4/10</td><td>6/10</td><td>8/10</td><td>10/10</td></tr><tr><th>Effort factor</th><td>×0.8</td><td>×1.0</td><td>×1.2</td><td>×1.4</td><td>×1.6</td></tr></table>
<details class="mt"><summary>Ratings for every exercise (points per minute)</summary>${groups.map(([level, list]) => list.length ? `<h4>${level} <span class="muted small">${level === 'Vigorous' ? '6+ per minute' : level === 'Moderate' ? '3–6 per minute' : 'under 3 per minute'}</span></h4><ul class="rating-list">${list.map(e => `<li><span style="color:${CATEGORIES[e.category]}">●</span> ${esc(e.name)}<b>${exerciseRating(e).toFixed(1)}</b></li>`).join('')}</ul>` : '').join('')}</details>
<p class="hint mt">Ratings are approximate energy costs (METs) from the Compendium of Physical Activities. Custom exercises use their category’s typical rating.</p></section>`;
}

// Progress: points per day this week and where they came from.
function scoreProgress() {
  const w = weekLogs(), g = scoreGoals(), days = weekDates().map(d => sumPoints(w.filter(l => l.day === d)));
  const max = Math.max(g.daily, ...days) || 1;
  const byCat = Object.keys(CATEGORIES).map(c => [c, sumPoints(w.filter(l => l.category === c))]), total = sumPoints(w) || 1;
  return `<div class="panel mt"><div class="sectionhead"><h3>Points this week</h3><span class="muted small">${showPoints(sumPoints(w))} / ${g.weekly} pts</span></div><p class="hint" style="margin-top:8px">Dashed line: daily goal (${g.daily} pts)</p><div class="chart points-chart" style="--goal:${(g.daily / max * 110).toFixed(1)}px">${days.map((p, i) => `<div class="bar-col"><span>${p ? showPoints(p) : ''}</span><i style="height:${(p / max * 110).toFixed(1)}px;background:${p >= g.daily ? RING_COLORS.today : ''}"></i><span>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}</span></div>`).join('')}</div><h3 class="mt">Points by category</h3>${byCat.map(([c, p]) => `<div class="coverage-row"><div class="row"><span style="color:${CATEGORIES[c]}">${c}</span><span class="muted">${showPoints(p)} pts</span></div><div class="track"><i style="width:${(p / total * 100).toFixed(1)}%;background:${CATEGORIES[c]}"></i></div></div>`).join('')}</div>`;
}
