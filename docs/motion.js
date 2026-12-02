// Outline figure renderer for the form guides.
//
// Bodies are built from standard anthropometric segment proportions
// (Drillis & Contini, as tabulated in D. A. Winter, "Biomechanics and Motor
// Control of Human Movement"), so limbs keep realistic lengths in every pose.
// Poses (dist/poses.js) are authored as absolute segment angles read off the
// reference photos listed with each exercise, and drawn as a clean outline.
//
// Angle conventions
//  side view (figure faces +x):  t / h  trunk and head, degrees from vertical-up,
//    positive = leaning forward.  Limbs: degrees from vertical-down, positive =
//    swung forward.  Feet: 90 = flat, toes forward.
//  front view: t / h  degrees from vertical, positive = toward image right.
//    Limbs: degrees from vertical-down, positive = away from the body midline.
//    A limb value may be [angle, lengthScale] to foreshorten a segment that
//    points toward or away from the viewer.

const FIG_H = 150;
const SEG = {trunk:.288, neck:.05, thigh:.245, shank:.246, foot:.152, upper:.186, fore:.146, hand:.108, shoulderX:.118, hipX:.048};
const FIG_INK = '#22303e', FIG_FAR = '#7d8896', FIG_FILL = '#fffdf8', FIG_GHOST = '#9aa4b0';

const rad = d => d * Math.PI / 180;
const dirUp = a => [Math.sin(rad(a)), -Math.cos(rad(a))];
const dirDown = a => [Math.sin(rad(a)), Math.cos(rad(a))];
const vAdd = (p, v, s = 1) => [p[0] + v[0] * s, p[1] + v[1] * s];
const num = n => Math.round(n * 10) / 10;
const ptxt = p => num(p[0]) + ' ' + num(p[1]);
const ang = v => Array.isArray(v) ? v[0] : v;
const lenScale = v => Array.isArray(v) ? v[1] : 1;

// Closed Catmull-Rom spline through the points, as cubic Beziers.
function smoothPath(pts) {
  const n = pts.length;
  let d = 'M' + ptxt(pts[0]);
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += 'C' + ptxt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]) + ' ' + ptxt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]) + ' ' + ptxt(p2);
  }
  return d + 'Z';
}

// Map local points [forward, up] (body-height units) into the drawing.
function place(origin, up, pts) {
  const fwd = [-up[1], up[0]];
  return pts.map(([v, u]) => [origin[0] + (fwd[0] * v + up[0] * u) * FIG_H, origin[1] + (fwd[1] * v + up[1] * u) * FIG_H]);
}

// Tapered limb outline. prof rows: [t along segment, front half-width, back half-width].
function limb(a, b, prof) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = uy, ny = -ux;
  const at = (t, w) => [a[0] + dx * t + nx * w * FIG_H, a[1] + dy * t + ny * w * FIG_H];
  const s = prof[0], e = prof[prof.length - 1];
  const cap = (p, row, dir) => { const r = (row[1] + row[2]) / 2 * FIG_H, off = (row[1] - row[2]) / 2 * FIG_H; return [p[0] + ux * dir * r * .9 + nx * off, p[1] + uy * dir * r * .9 + ny * off]; };
  return [...prof.map(([t, f]) => at(t, f)), cap(b, e, 1), ...prof.slice().reverse().map(([t, , k]) => at(t, -k)), cap(a, s, -1)];
}

const PROF = {
  thigh: [[0, .058, .062], [.3, .06, .054], [.75, .044, .04], [1, .034, .034]],
  shank: [[0, .033, .032], [.28, .031, .046], [.65, .025, .03], [1, .018, .019]],
  upper: [[0, .031, .031], [.35, .031, .028], [1, .023, .022]],
  fore:  [[0, .023, .023], [.25, .026, .025], [1, .016, .016]],
  hand:  [[0, .015, .015], [.45, .019, .018], [.8, .016, .014], [1, .007, .007]],
  fist:  [[0, .016, .016], [.6, .022, .022], [1, .018, .018]],
  neck:  [[0, .03, .032], [1, .027, .028]],
  thighF: [[0, .06, .06], [.35, .053, .053], [1, .035, .035]],
  shankF: [[0, .035, .035], [.25, .039, .039], [.7, .027, .027], [1, .021, .021]],
  upperF: [[0, .034, .034], [.3, .032, .03], [1, .024, .024]],
  foreF:  [[0, .025, .025], [.3, .027, .027], [1, .018, .018]],
  handF:  [[0, .017, .017], [.5, .022, .022], [1, .009, .009]],
};

// Torso in profile: origin at the hip joint, [forward, up].
const TORSO_SIDE = [[-.028, .33], [-.062, .272], [-.064, .19], [-.046, .12], [-.056, .06], [-.072, .0], [-.056, -.052], [-.01, -.07], [.056, -.018], [.072, .05], [.072, .13], [.08, .19], [.084, .238], [.058, .3], [.032, .33]];
// Head in profile: origin at the top of the neck, [forward, up].
const HEAD_SIDE = [[-.026, -.006], [-.047, .04], [-.043, .087], [-.016, .114], [.022, .119], [.056, .1], [.07, .076], [.067, .063], [.083, .046], [.07, .038], [.072, .026], [.067, .01], [.053, -.009], [.018, -.012]];
// Foot in profile: origin at the ankle joint, [along the foot, up from it].
const FOOT_SIDE = [[-.045, -.012], [-.042, -.037], [.02, -.039], [.09, -.037], [.113, -.026], [.104, -.012], [.05, .0], [.022, .024], [-.028, .022]];
// Torso from the front (right half; mirrored): origin between the hip joints, [lateral, up].
const TORSO_FRONT_R = [[.036, .335], [.08, .318], [.128, .296], [.146, .262], [.118, .215], [.104, .16], [.086, .1], [.094, .05], [.104, .0], [.092, -.055], [.0, -.078]];
const HEAD_FRONT_R = [[.0, -.016], [.04, -.006], [.06, .025], [.067, .06], [.06, .095], [.034, .116], [.0, .121]];
const FOOT_FRONT_R = [[-.016, .006], [.022, .006], [.034, -.026], [.03, -.04], [-.022, -.04], [-.026, -.018]];

// Right half traced one way; the left half is its mirror traced back (midline points are shared).
function mirrorHalf(half) { return [...half, ...half.slice().reverse().filter(p => p[0] !== 0).map(([x, u]) => [-x, u])]; }

const SIDE_DEFAULT = {t: 1, h: 0, shrug: [0, 0], n: {th: 1, sh: -1, ft: 90, ua: 3, fa: 7, hd: 6}, f: {th: -2, sh: -3, ft: 90, ua: -3, fa: 3, hd: 3}};
const FRONT_DEFAULT = {t: 0, h: 0, turn: 0, shrug: 0, l: {th: 3, sh: -1, ft: 0, ua: 9, fa: 4, hd: 2}, r: {th: 3, sh: -1, ft: 0, ua: 9, fa: 4, hd: 2}};

function mergePose(def, p) { const o = {...def, ...p}; for (const k of ['n', 'f', 'l', 'r']) if (def[k]) o[k] = {...def[k], ...(p[k] || {})}; return o; }

function handShape(J, key, wrist, a, mode, prof, front) {
  const len = (mode === 'fist' ? .062 : SEG.hand) * lenScale(a);
  const tip = vAdd(wrist, dirFor(a, front), len * FIG_H);
  J[key + 'Hand'] = tip;
  if (mode === 'open') {
    const palmTip = vAdd(wrist, dirFor(a, front), .055 * FIG_H), shapes = [limb(wrist, palmTip, [[0, .016, .016], [1, .024, .024]])];
    const base = ang(a);
    [-34, -14, 2, 16, 30].forEach((spread, i) => {
      const root = vAdd(palmTip, dirFor(base + spread, front), .004 * FIG_H);
      shapes.push(limb(root, vAdd(root, dirFor(base + spread * 1.2, front), (i === 0 ? .035 : .048) * FIG_H), [[0, .0055, .0055], [1, .0045, .0045]]));
    });
    return shapes;
  }
  return [limb(wrist, tip, mode === 'fist' ? PROF.fist : prof)];
}
// Two-link reach: elbow and wrist positions so the wrist lands on target.
function reach(S, T, l1, l2, pick) {
  const dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy) || 1, dm = Math.min(Math.max(d, Math.abs(l1 - l2) + 1), (l1 + l2) * .999);
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + dm * dm - l2 * l2) / (2 * l1 * dm)))), base = Math.atan2(dy, dx);
  const e = pick([S[0] + Math.cos(base + a) * l1, S[1] + Math.sin(base + a) * l1], [S[0] + Math.cos(base - a) * l1, S[1] + Math.sin(base - a) * l1]);
  const ex = T[0] - e[0], ey = T[1] - e[1], el = Math.hypot(ex, ey) || 1;
  return {elbow: e, wrist: [e[0] + ex / el * l2, e[1] + ey / el * l2]};
}
function dirFor(a, front) { return front ? [front * Math.sin(rad(ang(a))), Math.cos(rad(ang(a)))] : dirDown(ang(a)); }

// ---- Side view -------------------------------------------------------------
function buildSide(pose) {
  const P = mergePose(SIDE_DEFAULT, pose), J = {}, groups = {farArm: [], farLeg: [], main: [], nearArm: []};
  const hip = [0, 0], up = dirUp(P.t);
  J.hip = hip;
  const arm = P.arm || [0, 0], shoulder = place(hip, up, [[P.shrug[0] + arm[0] + (P.curve || 0) * Math.sin(Math.PI * .9), SEG.trunk + P.shrug[1] + arm[1]]])[0];
  J.shoulder = shoulder;
  const belly = P.belly || 0, curve = P.curve || 0, bend = u => curve * Math.sin(Math.PI * Math.min(1, Math.max(0, u / .32)));
  const torso = place(hip, up, TORSO_SIDE.map(([v, u]) => u > .25 ? [v + P.shrug[0] * (u - .25) / .08, u + P.shrug[1] * Math.min(1, (u - .25) / .05)] : [(v > 0 && u > .02 ? v + belly * Math.sin(Math.PI * Math.min(1, u / .3)) : v) + bend(u), u]));
  const neckBase = place(hip, up, [[-.004 + P.shrug[0] * .5, SEG.trunk + .022 + P.shrug[1] * .5]])[0];
  const headUp = dirUp(P.h), neckTop = vAdd(neckBase, headUp, SEG.neck * FIG_H);
  J.neck = neckBase; J.head = place(neckTop, headUp, [[.02, .06]])[0]; J.nose = place(neckTop, headUp, [[.083, .046]])[0];
  groups.main.push(torso, limb(neckBase, vAdd(neckTop, headUp, .01 * FIG_H), PROF.neck), place(neckTop, headUp, HEAD_SIDE));
  const details = [];
  const eye = place(neckTop, headUp, [[.052, .066]])[0], ear = place(neckTop, headUp, [[-.004, .045], [.008, .062], [.006, .036]]);
  details.push({k: 'dot', pts: [eye]}, {k: 'curve', pts: ear});
  for (const side of ['f', 'n']) {
    const L = P[side];
    const knee = vAdd(hip, dirDown(ang(L.th)), SEG.thigh * lenScale(L.th) * FIG_H), ankle = vAdd(knee, dirDown(ang(L.sh)), SEG.shank * lenScale(L.sh) * FIG_H);
    J[side + 'Knee'] = knee; J[side + 'Ankle'] = ankle;
    const along = dirDown(L.ft), topN = [along[1], -along[0]];
    const foot = FOOT_SIDE.map(([s, h]) => [ankle[0] + (along[0] * s + topN[0] * h) * FIG_H, ankle[1] + (along[1] * s + topN[1] * h) * FIG_H]);
    J[side + 'Toe'] = foot[4]; J[side + 'Heel'] = foot[1];
    const shapes = [limb(hip, knee, PROF.thigh), limb(knee, ankle, PROF.shank), foot];
    (J.feet = J.feet || {})[side] = foot;
    (side === 'n' ? groups.main : groups.farLeg).push(...shapes);
    let elbow = vAdd(shoulder, dirDown(ang(L.ua)), SEG.upper * lenScale(L.ua) * FIG_H), wrist = vAdd(elbow, dirDown(ang(L.fa)), SEG.fore * lenScale(L.fa) * FIG_H);
    if (L.reach) ({elbow, wrist} = reach(shoulder, L.reach, SEG.upper * FIG_H, SEG.fore * FIG_H, (a, b) => L.bend === 'up' ? (a[1] < b[1] ? a : b) : L.bend === 'back' ? (a[0] < b[0] ? a : b) : (a[1] > b[1] ? a : b)));
    J[side + 'Elbow'] = elbow; J[side + 'Wrist'] = wrist;
    groups[side === 'n' && !P.armsBehind ? 'nearArm' : 'farArm'].push(limb(shoulder, elbow, PROF.upper), limb(elbow, wrist, PROF.fore), ...handShape(J, side, wrist, L.hd, L.hand, PROF.hand, 0));
  }
  return {J, groups, details, view: 'side'};
}

// ---- Front view ------------------------------------------------------------
function buildFront(pose) {
  const P = mergePose(FRONT_DEFAULT, pose), J = {}, groups = {farArm: [], farLeg: [], main: [], nearArm: []};
  const pelvis = [0, 0], up = [Math.sin(rad(P.t)), -Math.cos(rad(P.t))];
  J.hip = pelvis;
  const shrug = u => u > .25 ? P.shrug * Math.min(1, (u - .25) / .05) : 0;
  const rot = Math.abs(Math.sin(rad(P.rot || 0))), narrow = u => 1 - .3 * rot * Math.min(1, Math.max(0, (u - .12) / .14));
  groups.main.push(place(pelvis, up, mirrorHalf(TORSO_FRONT_R).map(([x, u]) => [x * narrow(u), u + shrug(u)])));
  const neckBase = place(pelvis, up, [[0, SEG.trunk + .03 + P.shrug * .6]])[0], headUp = dirUp(P.h);
  const neckTop = vAdd(neckBase, headUp, (SEG.neck - .006) * FIG_H);
  J.neck = neckBase; J.head = place(neckTop, headUp, [[0, .06]])[0];
  const face = place(neckTop, headUp, mirrorHalf(HEAD_FRONT_R));
  groups.main.push(limb(neckBase, vAdd(neckTop, headUp, .01 * FIG_H), [[0, .03, .03], [1, .027, .027]]), face);
  const details = [], turn = Math.sin(rad(P.turn || 0));
  const nose = place(neckTop, headUp, [[turn * .036, .058], [turn * .05, .04], [turn * .036 - .006 * Math.sign(turn || 1), .036]]);
  J.nose = nose[1];
  if (!P.back) details.push({k: 'poly', pts: nose});
  if (!P.back) for (const ex of [-1, 1]) if (!(Math.abs(turn) > .5 && ex * turn < 0)) details.push({k: 'dot', pts: place(neckTop, headUp, [[turn * .036 + ex * .024 * Math.cos(rad(P.turn || 0)), .07]])});
  for (const side of ['l', 'r']) {
    const sgn = side === 'l' ? -1 : 1, L = P[side];
    const hipJ = place(pelvis, up, [[sgn * SEG.hipX, 0]])[0]; J[side + 'Hip'] = hipJ;
    const knee = vAdd(hipJ, dirFor(L.th, sgn), SEG.thigh * lenScale(L.th) * FIG_H), ankle = vAdd(knee, dirFor(L.sh, sgn), SEG.shank * lenScale(L.sh) * FIG_H);
    J[side + 'Knee'] = knee; J[side + 'Ankle'] = ankle;
    const foot = FOOT_FRONT_R.map(([x, u]) => [ankle[0] + sgn * x * FIG_H * (L.ft === 'side' ? 1.6 : 1), ankle[1] - u * FIG_H * (L.ft === 'up' ? .3 : 1)]);
    J[side + 'Toe'] = foot[3]; (J.feet = J.feet || {})[side] = foot;
    groups.main.push(limb(hipJ, knee, PROF.thighF), limb(knee, ankle, PROF.shankF), foot);
    const sh = place(pelvis, up, [[sgn * SEG.shoulderX * narrow(.3), SEG.trunk - .025 + P.shrug]])[0];
    let elbow = vAdd(sh, dirFor(L.ua, sgn), SEG.upper * lenScale(L.ua) * FIG_H), wrist = vAdd(elbow, dirFor(L.fa, sgn), SEG.fore * lenScale(L.fa) * FIG_H);
    if (L.reach) ({elbow, wrist} = reach(sh, L.reach, SEG.upper * FIG_H, SEG.fore * FIG_H, (a, b) => L.bend === 'down' ? (a[1] > b[1] ? a : b) : (sgn * a[0] > sgn * b[0] ? a : b)));
    J[side + 'Shoulder'] = sh; J[side + 'Elbow'] = elbow; J[side + 'Wrist'] = wrist;
    groups.nearArm.push(limb(sh, elbow, PROF.upperF), limb(elbow, wrist, PROF.foreF), ...handShape(J, side, wrist, L.hd, L.hand, PROF.handF, sgn));
  }
  return {J, groups, details, view: 'front'};
}

const buildRaw = pose => pose.view === 'front' ? buildFront(pose) : buildSide(pose);
// Ground offset from the legs and trunk (arms never decide where the floor is).
function groundDy(fig, pose) {
  if (pose.seat != null) return -pose.seat * FIG_H - fig.J.hip[1] - (pose.lift || 0) * FIG_H;
  const pts = pose.groundOn ? fig.J.feet[pose.groundOn] : [...fig.groups.main, ...fig.groups.farLeg].flat();
  return -Math.max(...pts.map(p => p[1])) - (pose.lift || 0) * FIG_H;
}
function buildPose(pose) {
  let p = pose, fig = buildRaw(p), dy = groundDy(fig, p);
  const defs = p.view === 'front' ? FRONT_DEFAULT : SIDE_DEFAULT;
  // Stretch/shorten a shank slightly so that foot lands on the floor (or a step).
  for (const fit of [].concat(p.fit || [])) {
    for (let k = 0; k < 4; k++) {
      const side = fit.leg, target = -(fit.y || 0) * FIG_H, low = Math.max(...fig.J.feet[side].map(q => q[1])) + dy;
      const sh = (p[side] && p[side].sh) ?? defs[side].sh, scale = lenScale(sh);
      p = {...p, [side]: {...p[side], sh: [ang(sh), scale + (target - low) / (SEG.shank * FIG_H)]}};
      fig = buildRaw(p); dy = groundDy(fig, p);
    }
  }
  // Hands that hold something: solve the arm so the wrist reaches a fixed point.
  let grips = false;
  for (const side of p.view === 'front' ? ['l', 'r'] : ['n', 'f']) {
    const g = p[side] && p[side].grip;
    if (!g) continue;
    const from = fig.J[g.from || (p.view === 'front' ? 'hip' : 'nToe')];
    p = {...p, [side]: {...p[side], reach: [from[0] + g.d[0] * FIG_H, from[1] - g.d[1] * FIG_H]}};
    grips = true;
  }
  if (grips) {
    fig = buildRaw(p);
    fig.reachErr = Math.max(0, ...['n', 'f', 'l', 'r'].filter(k => p[k] && p[k].reach).map(k => Math.hypot(fig.J[k + 'Wrist'][0] - p[k].reach[0], fig.J[k + 'Wrist'][1] - p[k].reach[1])));
  }
  const flip = pose.face === -1 ? -1 : 1;
  const tf = q => [q[0] * flip, q[1] + dy];
  for (const k of Object.keys(fig.groups)) fig.groups[k] = fig.groups[k].map(sh => sh.map(tf));
  const feet = fig.J.feet; delete fig.J.feet;
  for (const k of Object.keys(fig.J)) fig.J[k] = tf(fig.J[k]);
  fig.feet = Object.fromEntries(Object.entries(feet).map(([k, v]) => [k, v.map(tf)]));
  fig.details = fig.details.map(d => ({...d, pts: d.pts.map(tf)}));
  fig.flip = flip;
  return fig;
}

function shiftFig(fig, dx) {
  for (const k of Object.keys(fig.groups)) fig.groups[k] = fig.groups[k].map(s => s.map(p => [p[0] + dx, p[1]]));
  for (const k of Object.keys(fig.J)) fig.J[k] = [fig.J[k][0] + dx, fig.J[k][1]];
  fig.details = fig.details.map(d => ({...d, pts: d.pts.map(p => [p[0] + dx, p[1]])}));
  fig.props = (fig.props || []).map(p => ({...p, pts: p.pts.map(q => [q[0] + dx, q[1]])}));
  return fig;
}

// ---- Props (equipment drawn in the same outline style) ----------------------
function buildProps(fig, specs) {
  const J = fig.J, out = [], H = FIG_H, f = fig.flip;
  for (const s of specs || []) {
    const P = (x, y) => [x, y];
    if (s.type === 'chair') { // side-view chair under the pelvis, backrest behind
      const seatY = J.hip[1] + .052 * H, back = J.hip[0] - f * .1 * H, front = back + f * .28 * H;
      out.push({kind: 'line', pts: [P(back, seatY), P(front, seatY)], w: 4}, {kind: 'line', pts: [P(front - f * .02 * H, seatY), P(front - f * .02 * H, 0)]}, {kind: 'line', pts: [P(back + f * .02 * H, seatY), P(back + f * .02 * H, 0)]}, {kind: 'line', pts: [P(back + f * .005 * H, seatY), P(back - f * .03 * H, seatY - .3 * H)], w: 3.4});
    } else if (s.type === 'chairFront') { // front-view chair under the pelvis
      const seatY = J.hip[1] + .055 * H, x = J.hip[0], w = .17 * H;
      out.push({kind: 'line', pts: [P(x - w, seatY), P(x + w, seatY)], w: 4}, {kind: 'line', pts: [P(x - w + 3, seatY), P(x - w + 3, 0)]}, {kind: 'line', pts: [P(x + w - 3, seatY), P(x + w - 3, 0)]}, {kind: 'line', pts: [P(x - w + 6, seatY), P(x - w + 6, seatY - .32 * H)], w: 3}, {kind: 'line', pts: [P(x + w - 6, seatY), P(x + w - 6, seatY - .32 * H)], w: 3}, {kind: 'line', pts: [P(x - w + 6, seatY - .32 * H), P(x + w - 6, seatY - .32 * H)], w: 3});
    } else if (s.type === 'chairBack') { // chair seen from the side, backrest under the given hand
      const hand = J[s.at], topY = hand[1] + .012 * H, bx = hand[0] + f * (s.dx || .005) * H, seatY = -.3 * H, d = .27 * H * (s.away === false ? -1 : 1) * f;
      out.push({kind: 'line', pts: [P(bx, topY), P(bx + f * .012 * H, seatY)], w: 3.4}, {kind: 'line', pts: [P(bx, seatY), P(bx + d, seatY)], w: 4}, {kind: 'line', pts: [P(bx + f * .015 * H, seatY), P(bx + f * .015 * H, 0)]}, {kind: 'line', pts: [P(bx + d - f * .015 * H, seatY), P(bx + d - f * .015 * H, 0)]});
    } else if (s.type === 'chairSide') { // front view: chair standing beside the figure, backrest under the hand
      const hand = J[s.at], out1 = Math.sign(hand[0] - J.hip[0]) || 1, bx = hand[0] + out1 * .01 * H, topY = hand[1] + .015 * H, seatY = -.3 * H, d = out1 * .24 * H;
      out.push({kind: 'line', pts: [P(bx, topY), P(bx, 0)], w: 3.2}, {kind: 'line', pts: [P(bx, seatY), P(bx + d, seatY)], w: 4}, {kind: 'line', pts: [P(bx + d, seatY), P(bx + d, 0)]}, {kind: 'line', pts: [P(bx - out1 * .02 * H, topY), P(bx + out1 * .02 * H, topY)], w: 3.2});
    } else if (s.type === 'stepchair') { // chair seen from the side, its seat used as a step
      const top = -(s.h || .27) * H, x0 = J[s.at][0] - f * .035 * H, x1 = x0 + f * .27 * H;
      out.push({kind: 'line', pts: [P(x0, top), P(x1, top)], w: 4}, {kind: 'line', pts: [P(x0 + f * .015 * H, top), P(x0 + f * .015 * H, 0)]}, {kind: 'line', pts: [P(x1 - f * .015 * H, top), P(x1 - f * .015 * H, 0)]}, {kind: 'line', pts: [P(x1 - f * .01 * H, top), P(x1 + f * .02 * H, top - .3 * H)], w: 3.4});
    } else if (s.type === 'dipchair') { // chair behind the figure; the hands rest on the front edge of the seat
      const hand = J[s.at], top = hand[1] + .014 * H, x0 = hand[0] + f * .012 * H, x1 = x0 - f * .27 * H;
      out.push({kind: 'line', pts: [P(x0, top), P(x1, top)], w: 4}, {kind: 'line', pts: [P(x0 - f * .015 * H, top), P(x0 - f * .015 * H, 0)]}, {kind: 'line', pts: [P(x1 + f * .015 * H, top), P(x1 + f * .015 * H, 0)]}, {kind: 'line', pts: [P(x1 + f * .01 * H, top), P(x1 - f * .02 * H, top - .3 * H)], w: 3.4});
    } else if (s.type === 'wallplane') { // wall running alongside the figure, behind it
      const xs = Object.values(J).map(p => p[0]);
      out.push({kind: 'plane', pts: [P(Math.min(...xs) - .45 * H, -(s.h || .95) * H), P(Math.max(...xs) + .45 * H, 0)]});
    } else if (s.type === 'wall') {
      const x = s.at ? J[s.at][0] + f * (s.dx || 0) * H : J.hip[0] + f * s.x * H;
      out.push({kind: 'wall', pts: [P(x, -1.18 * H), P(x, 0)], side: s.side || f});
    } else if (s.type === 'mat') {
      const xs = Object.values(J).map(p => p[0]);
      out.push({kind: 'mat', pts: [P(Math.min(...xs) - .06 * H, 0), P(Math.max(...xs) + .06 * H, 0)]});
    } else if (s.type === 'stairs') {
      const rise = (s.rise || .115) * H, run = .2 * H, x0 = J[s.at][0] - f * (s.back || .045) * H, pts = [P(x0 - f * .45 * H, 0)];
      let x = x0, y = 0; pts.push(P(x, y));
      for (let i = 0; i < 3; i++) { y -= rise; pts.push(P(x, y)); x += f * run; pts.push(P(x, y)); }
      out.push({kind: 'poly', pts});
      if (s.rail) { const h = J[s.rail], k = rise / run; out.push({kind: 'line', pts: [P(h[0] - f * .25 * H, h[1] + k * .25 * H), P(h[0] + f * .5 * H, h[1] - k * .5 * H)], w: 2.2}); }
    } else if (s.type === 'band') { // elastic band from a fixed point (e.g. around the feet) to the hands
      for (const h of s.hands) out.push({kind: 'band', pts: [J[s.from], J[h]]});
    } else if (s.type === 'floorLine') {
      out.push({kind: 'tape', pts: [P(J.hip[0] - .45 * H, 0), P(J.hip[0] + .45 * H, 0)]});
    }
  }
  fig.props = out;
  return fig;
}

function propSVG(p, accent) {
  const pl = p.pts.map(ptxt).join(' L');
  if (p.kind === 'line' || p.kind === 'poly') return `<path d="M${pl}" fill="none" stroke="#5f6c7b" stroke-width="${p.w || 2.4}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (p.kind === 'wall') { const [a, b] = p.pts, s = p.side; let hatch = ''; for (let y = a[1] + 6; y < b[1]; y += 9) hatch += `M${num(a[0])} ${num(y)}l${s * 6} -6`; return `<path d="M${pl}" stroke="#5f6c7b" stroke-width="2.6"/><path d="${hatch}" stroke="#9aa4b0" stroke-width="1"/>`; }
  if (p.kind === 'mat') { const [a, b] = p.pts; return `<rect x="${num(a[0])}" y="${num(a[1] - 3)}" width="${num(b[0] - a[0])}" height="3" rx="1.5" fill="#cfd8e3" stroke="#5f6c7b" stroke-width="1"/>`; }
  if (p.kind === 'band') return `<path d="M${pl}" fill="none" stroke="${accent}" stroke-width="2.2" stroke-linecap="round"/>`;
  if (p.kind === 'plane') { const [a, b] = p.pts; return `<rect x="${num(a[0])}" y="${num(a[1])}" width="${num(b[0] - a[0])}" height="${num(b[1] - a[1])}" fill="#dcd6cc" opacity=".8"/>`; }
  if (p.kind === 'post') return `<path d="M${pl}" stroke="#5f6c7b" stroke-width="3"/>`;
  if (p.kind === 'tape') { const [a, b] = p.pts; return `<path d="M${ptxt(a)}L${ptxt(b)}" stroke="${accent}" stroke-width="2" stroke-dasharray="7 4"/>`; }
  return '';
}

function figureSVGBody(fig, opts = {}) {
  const sw = 1.7;
  const grp = (shapes, ink) => { if (!shapes.length) return ''; const ds = shapes.map(smoothPath); return ds.map(d => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${sw * 2}" stroke-linejoin="round"/>`).join('') + ds.map(d => `<path d="${d}" fill="${FIG_FILL}"/>`).join(''); };
  if (opts.ghost) { const ds = Object.values(fig.groups).flat().map(smoothPath); return `<g class="ghost" opacity=".55">${ds.map(d => `<path d="${d}" fill="none" stroke="${FIG_GHOST}" stroke-width="1.1" stroke-dasharray="3 2.5"/>`).join('')}</g>`; }
  return `<g class="body">${grp(fig.groups.farArm, FIG_FAR)}${grp(fig.groups.farLeg, FIG_FAR)}${grp(fig.groups.main, FIG_INK)}${fig.details.map(detailSVG).join('')}${grp(fig.groups.nearArm, FIG_INK)}</g>`;
}

function detailSVG(d) {
  const st = `fill="none" stroke="${FIG_INK}" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round"`;
  if (d.k === 'dot') return `<circle cx="${num(d.pts[0][0])}" cy="${num(d.pts[0][1])}" r="1.1" fill="${FIG_INK}"/>`;
  if (d.k === 'curve') return `<path d="M${ptxt(d.pts[0])}Q${ptxt(d.pts[1])} ${ptxt(d.pts[2])}" ${st}/>`;
  return `<path d="M${d.pts.map(ptxt).join('L')}" ${st}/>`;
}

function arrowSVG(from, to, color) {
  const dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy);
  if (L < 5) return '';
  const ux = dx / L, uy = dy / L, s = from, e = [to[0] - ux * 3, to[1] - uy * 3];
  const c = [(s[0] + e[0]) / 2 - uy * L * .22, (s[1] + e[1]) / 2 + ux * L * .22];
  const tx = e[0] - c[0], ty = e[1] - c[1], tl = Math.hypot(tx, ty) || 1, ax = tx / tl, ay = ty / tl;
  const head = [[e[0] + ax * 5, e[1] + ay * 5], [e[0] - ay * 3.6, e[1] + ax * 3.6], [e[0] + ay * 3.6, e[1] - ax * 3.6]];
  return `<path d="M${ptxt(s)}Q${ptxt(c)} ${ptxt(e)}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/><path d="M${head.map(ptxt).join('L')}Z" fill="${color}"/>`;
}

function angleMarkSVG(fig, m, color) {
  const J = fig.J, c = J[m.at], ref = k => k === 'up' ? [c[0], c[1] - 40] : k === 'down' ? [c[0], c[1] + 40] : J[k], a = ref(m.from), b = ref(m.to);
  if (!c || !a || !b) return '';
  const r = (m.r || .065) * FIG_H, a1 = Math.atan2(a[1] - c[1], a[0] - c[0]), a2 = Math.atan2(b[1] - c[1], b[0] - c[0]);
  let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  const p1 = [c[0] + Math.cos(a1) * r, c[1] + Math.sin(a1) * r], p2 = [c[0] + Math.cos(a2) * r, c[1] + Math.sin(a2) * r], mid = a1 + d / 2;
  const lp = [c[0] + Math.cos(mid) * (r + 11), c[1] + Math.sin(mid) * (r + 11) + 3];
  return `<path d="M${ptxt(p1)}A${num(r)} ${num(r)} 0 0 ${d > 0 ? 1 : 0} ${ptxt(p2)}" fill="none" stroke="${color}" stroke-width="1.6"/><text x="${num(lp[0])}" y="${num(lp[1])}" text-anchor="middle" font-size="9" font-weight="700" fill="#1d2b38" paint-order="stroke" stroke="#f4f1ec" stroke-width="3">${m.label}</text>`;
}

// ---- Exercise level ------------------------------------------------------------
function figureSpec(id, motion) {
  if (typeof FIGURES === 'undefined') return null;
  return FIGURES[id] || FIGURES[typeof MOTION_FIGURE !== 'undefined' && MOTION_FIGURE[motion] || ''] || FIGURES.march;
}

// Lay out every frame of an exercise on one shared ground line and scale.
function layoutFrames(spec) {
  const merged = fr => { const b = spec.base || {}, o = {view: spec.view, ...b, ...fr}; for (const k of ['n', 'f', 'l', 'r']) if (b[k] || fr[k]) o[k] = {...b[k], ...fr[k]}; return o; };
  const figs = spec.frames.map(fr => buildPose(merged(fr)));
  const anchor = spec.anchor || 'hip', ax = figs[0].J[anchor][0];
  figs.forEach((f, i) => shiftFig(f, -(f.J[anchor][0] - ax) + (spec.frames[i].dx || 0) * FIG_H * f.flip));
  const shared = (spec.props || []).filter(s => !s.each), each = (spec.props || []).filter(s => s.each);
  const common = shared.length ? buildProps(figs[Math.min(shared[0].frame || 0, figs.length - 1)], shared).props : [];
  figs.forEach((f, i) => { const own = buildProps(f, [...each, ...(spec.frames[i].props || [])]).props; f.props = [...common, ...own]; });
  const xs = [], ys = [];
  for (const f of figs) {
    for (const p of Object.values(f.groups).flat().flat()) { xs.push(p[0]); ys.push(p[1]); }
    for (const pr of f.props) for (const p of pr.pts) { xs.push(p[0]); ys.push(p[1]); }
  }
  let minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys);
  if (spec.crop) { const c = spec.crop; minY = Math.min(...figs.map(f => f.J[c.top || 'head'][1])) - (c.pad || .1) * FIG_H; }
  const pad = 10, maxY = spec.crop ? Math.max(...figs.map(f => f.J[spec.crop.bottom || 'hip'][1])) + (spec.crop.below || .02) * FIG_H : 6;
  if (spec.crop) { const inBand = []; for (const f of figs) for (const p of Object.values(f.groups).flat().flat()) if (p[1] >= minY && p[1] <= maxY) inBand.push(p[0]); minX = Math.min(...inBand); maxX = Math.max(...inBand); }
  let w = maxX - minX + pad * 2, h = maxY - minY + pad;
  const minW = spec.crop ? .5 * FIG_H : .9 * FIG_H;
  if (w < minW) { minX -= (minW - w) / 2; w = minW; }
  if (h < .55 * w) { minY -= (.55 * w - h); h = .55 * w; }
  return {figs, box: [minX - pad, minY - pad / 2, w, h + pad / 2], cropped: !!spec.crop};
}

function frameSVG(spec, layout, i, category, label, extras = true) {
  const color = CATEGORIES[category] || '#8eacff', accent = shade(color), f = layout.figs[i], [x, y, w, h] = layout.box;
  const prev = i > 0 && extras ? layout.figs[spec.frames[i].ghost === false ? -1 : (spec.frames[i].ghostOf ?? i - 1)] : null;
  const fr = spec.frames[i];
  const floor = layout.cropped ? '' : `<path d="M${num(x)} 0.6H${num(x + w)}" stroke="#b9b2a7" stroke-width="1.2"/>`;
  let marks = '';
  if (extras) {
    for (const m of fr.marks || []) marks += angleMarkSVG(f, m, accent);
    if (prev) for (const t of fr.track || spec.track || []) marks += arrowSVG(prev.J[t], f.J[t], accent);
  }
  return `<svg class="human-figure outline-figure" viewBox="${num(x)} ${num(y)} ${num(w)} ${num(h)}" role="img" aria-label="${label}"><title>${label}</title>${floor}${f.props.map(p => propSVG(p, accent)).join('')}${prev ? figureSVGBody(prev, {ghost: true}) : ''}${figureSVGBody(f)}${marks}</svg>`;
}

function shade(hex) { const n = parseInt(hex.slice(1), 16), k = .62; return '#' + [n >> 16, n >> 8 & 255, n & 255].map(c => Math.round(c * k).toString(16).padStart(2, '0')).join(''); }

// Single key-position figure (cards, hero, timer).
function diagram(motion = 'march', category = 'Cardio', id = '') {
  const spec = figureSpec(id, motion), key = spec.key ?? Math.min(1, spec.frames.length - 1);
  const one = {...spec, frames: [spec.frames[key]]};
  const layout = layoutFrames(one);
  return frameSVG(one, layout, 0, category, 'Illustration: ' + (spec.title || motion), false);
}

// Step-by-step panels for the form guide.
function storyboard(e) {
  const spec = figureSpec(e.id, e.motion), layout = layoutFrames(spec);
  const captions = spec.captions || ['Start position', 'Move with control', 'Return / switch sides'];
  return `<div class="posture-panels" style="--panels:${spec.frames.length}">${spec.frames.map((fr, i) => `<figure>${frameSVG(spec, layout, i, e.category, `${e.name}: ${captions[i] || 'position ' + (i + 1)}`)}<figcaption><b>${i + 1}</b> ${captions[i] || ''}</figcaption></figure>`).join('')}</div>${spec.note ? `<p class="hint figure-note">${spec.note}</p>` : ''}`;
}
