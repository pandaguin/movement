// Exercise poses for the outline figures (conventions are documented in dist/motion.js).
//
// Every exercise lists the reference it was posed from. Segment angles were read
// off those photographs (or, where no suitable photo exists, set from the written
// form steps and standard joint ranges) and then checked against the instructions
// in dist/data.js and dist/guides.js.
//
// Frame fields: t/h trunk and head, n/f near/far limbs (side view), l/r image-left/right
// limbs (front view); th thigh, sh shank, ft foot, ua upper arm, fa forearm, hd hand.
// grip {from, d:[forward, up]} pins a wrist to a fixed point (chair back, wall, band);
// fit {leg, y} lets that foot land exactly on the floor or a step; seat = hip height
// when sitting; dx shifts a frame sideways for travelling steps; ghostOf picks which
// earlier frame is drawn dashed underneath; marks label key angles.

const NHS = {
  strength: 'https://www.nhs.uk/live-well/exercise/strength-exercises/',
  sitting: 'https://www.nhs.uk/live-well/exercise/sitting-exercises/',
  balance: 'https://www.nhs.uk/live-well/exercise/balance-exercises/',
  warmup: 'https://www.nhs.uk/live-well/exercise/how-to-warm-up-before-exercising/',
};
const COMMONS = file => `https://commons.wikimedia.org/wiki/File:${file.replace(/ /g, '_')}`;
const SEVEN = 'Klika & Jordan 2013, ACSM Health & Fitness Journal 17(3):8–13';
const FEDB = name => `https://github.com/yuhonas/free-exercise-db (${name})`;

// Reusable bases.
const SEATED = {view: 'side', seat: .305, n: {th: 86, sh: -2, ua: -6, fa: 6, hd: 10}, f: {th: 85, sh: -2.5, ua: -8, fa: 4, hd: 8}};
const SUPINE = {view: 'side', h: -92, armsBehind: true, arm: [-.03, -.01], n: {ua: 94, fa: 90, hd: 90}, f: {ua: 94, fa: 90, hd: 90}};
const KNEES_UP = {t: -90, n: {th: 130, sh: 34}, f: {th: 128, sh: 32}};
const CHAIR_HOLD = {n: {grip: {from: 'nToe', d: [.02, .52]}}, f: {grip: {from: 'nToe', d: [.04, .52]}}};
const UPPER = {top: 'head', bottom: 'hip', pad: .07, below: .02};

const FIGURES = {
  // ---------------------------------------------------------------- Cardio
  march: {
    view: 'side', anchor: 'hip', track: ['nKnee', 'fKnee'], refs: [NHS.warmup + ' (marching on the spot)'],
    captions: ['Stand tall', 'Lift one knee, opposite arm forward', 'Lower softly and switch'],
    frames: [
      {},
      {t: 2, n: {th: 62, sh: -6, ft: 78, ua: -22, fa: -8}, f: {th: -1, sh: -2, ua: 30, fa: 78}},
      {t: 2, f: {th: 62, sh: -6, ft: 78, ua: -22, fa: -8}, n: {th: -1, sh: -2, ua: 30, fa: 78}},
    ],
  },
  step: {
    view: 'front', anchor: 'lToe', track: ['rAnkle', 'lAnkle'], refs: [NHS.balance + ' (side walking)'],
    captions: ['Feet together, knees soft', 'Step out to the side', 'Bring the other foot in'],
    frames: [
      {l: {th: 1, sh: 1}, r: {th: 1, sh: 1}},
      {l: {th: 8, sh: 8, ua: 12}, r: {th: 12, sh: 12, ua: 12}, fit: {leg: 'r'}},
      {l: {th: 1, sh: 1}, r: {th: 1, sh: 1}, dx: .153},
    ],
  },
  walk: {
    view: 'side', anchor: 'hip', track: ['nAnkle', 'fAnkle'], refs: ['Gait reference: heel strike and toe-off positions of normal walking (Perry & Burnfield, Gait Analysis)'],
    captions: ['Stand tall, look ahead', 'Step through, opposite arm swings', 'Roll through and continue'],
    frames: [
      {},
      {n: {th: 22, sh: 10, ft: 106, ua: -18, fa: -6}, f: {th: -16, sh: -30, ft: 56, ua: 20, fa: 38}, fit: {leg: 'f'}},
      {f: {th: 22, sh: 10, ft: 106, ua: -18, fa: -6}, n: {th: -16, sh: -30, ft: 56, ua: 20, fa: 38}, fit: {leg: 'n'}},
    ],
  },
  heels: {
    view: 'side', anchor: 'hip', track: ['nAnkle', 'fAnkle'], refs: [NHS.warmup + ' (heel digs)'],
    base: {n: {th: 3, sh: -5, ua: 10, fa: 48}, f: {th: 3, sh: -5, ua: 8, fa: 46}},
    captions: ['Soft knees, hands relaxed', 'Heel forward, toes up', 'Bring it back and switch'],
    frames: [
      {},
      {n: {th: 26, sh: 22, ft: 128}, f: {th: 4, sh: -8}, fit: {leg: 'n'}},
      {f: {th: 26, sh: 22, ft: 128}, n: {th: 4, sh: -8}, fit: {leg: 'f'}},
    ],
  },
  box: {
    view: 'side', anchor: 'hip', track: ['nWrist', 'fWrist'], refs: ['Low-impact shadow-boxing guard and straight punch, from the written form steps'],
    base: {t: 4, h: 2, n: {th: 8, sh: 2, ua: 24, fa: 152, hd: 150, hand: 'fist'}, f: {th: -8, sh: -11, ua: 20, fa: 148, hd: 150, hand: 'fist'}, fit: {leg: 'f'}},
    captions: ['Soft knees, hands near chest', 'Reach one fist forward', 'Bring it back, punch with the other'],
    frames: [
      {},
      {n: {ua: 84, fa: 88, hd: 90}},
      {f: {ua: 84, fa: 88, hd: 90}},
    ],
  },
  stepjack: {
    view: 'front', anchor: 'hip', track: ['rWrist', 'lWrist', 'rAnkle', 'lAnkle'], refs: [NHS.warmup + ' (low-impact jacks)'],
    captions: ['Feet together, arms down', 'Step out, arms open', 'Return, then the other side'],
    frames: [
      {l: {th: 2, sh: 0, ua: 8}, r: {th: 2, sh: 0, ua: 8}},
      {t: -1, l: {th: 6, sh: -3, ua: 100, fa: 112, hd: 118}, r: {th: 21, sh: 14, ua: 100, fa: 112, hd: 118}, fit: {leg: 'r'}},
      {t: 1, r: {th: 6, sh: -3, ua: 100, fa: 112, hd: 118}, l: {th: 21, sh: 14, ua: 100, fa: 112, hd: 118}, fit: {leg: 'l'}},
    ],
  },
  stairs: {
    view: 'side', anchor: 'nToe', track: ['fAnkle', 'hip'], refs: ['Stair ascent: whole foot on the step, rail held (NHS falls-prevention advice: https://www.nhs.uk/conditions/falls/prevention/)'],
    base: {n: {grip: {from: 'nToe', d: [.02, .74]}}},
    props: [{type: 'stairs', at: 'nHeel', rail: 'nWrist'}],
    captions: ['Hold the rail, whole foot on the step', 'Press up through the front leg', 'Bring the other foot up'],
    frames: [
      {t: 6, n: {th: 56, sh: -8}, f: {th: -3, sh: -5}, fit: {leg: 'n', y: .115}},
      {t: 10, h: 4, n: {th: 22, sh: -8}, f: {th: -22, sh: -32, ft: 54}, groundOn: 'n', lift: .115, fit: {leg: 'f', y: 0}},
      {t: 6, n: {th: 0, sh: -3}, f: {th: 56, sh: -8}, groundOn: 'n', lift: .115, fit: {leg: 'f', y: .23}},
    ],
  },
  knees: {
    view: 'side', anchor: 'hip', track: ['nKnee', 'fKnee'], refs: [NHS.warmup + ' (knee lifts, kept lower)'],
    base: {n: {ua: 6, fa: 36}, f: {ua: 4, fa: 34}},
    captions: ['Stand tall, soft knee', 'Lift one knee a little', 'Set it down softly, switch'],
    frames: [
      {},
      {n: {th: 40, sh: -10, ft: 82}, f: {th: 1, sh: -4}},
      {f: {th: 40, sh: -10, ft: 82}, n: {th: 1, sh: -4}},
    ],
  },

  // ---------------------------------------------------------------- Strength
  sitstand: {
    view: 'side', anchor: 'nToe', track: ['hip', 'head'], refs: [NHS.strength + ' (sit-to-stand, 3 positions)'],
    base: {n: {ua: 12, fa: [98, .3], hd: [98, .3]}, f: {ua: 10, fa: [98, .3], hd: [98, .3]}},
    props: [{type: 'chair'}],
    captions: ['Sit forward, feet under knees', 'Lean forward and press up', 'Stand tall, then sit slowly'],
    frames: [
      {seat: .305, t: 8, h: 4, n: {th: 84, sh: -8}, f: {th: 82, sh: -10}, fit: [{leg: 'n'}, {leg: 'f'}]},
      {seat: .322, t: 40, h: 30, n: {th: 78, sh: -14}, f: {th: 76, sh: -16}, fit: [{leg: 'n'}, {leg: 'f'}],
       marks: [{at: 'hip', from: 'up', to: 'shoulder', label: 'lean', r: .1}]},
      {t: 2},
    ],
  },
  squat: {
    view: 'side', anchor: 'nToe', track: ['hip'], refs: [NHS.strength + ' (mini squats behind a chair)'],
    base: CHAIR_HOLD, props: [{type: 'chairBack', at: 'nWrist'}],
    captions: ['Hands light on the chair back', 'Bend hips and knees a little', 'Push through the feet to stand'],
    frames: [
      {t: 3},
      {t: 22, h: 14, n: {th: 42, sh: -22}, f: {th: 40, sh: -24},
       marks: [{at: 'nKnee', from: 'hip', to: 'nAnkle', label: 'small bend', r: .055}]},
      {t: 3, ghostOf: 1},
    ],
  },
  calf: {
    view: 'side', anchor: 'nToe', track: ['nHeel'], refs: [NHS.strength + ' (calf raises behind a chair)'],
    base: CHAIR_HOLD, props: [{type: 'chairBack', at: 'nWrist'}],
    captions: ['Stand tall, hands on the chair', 'Rise onto the balls of the feet', 'Lower the heels slowly'],
    frames: [{t: 2}, {t: 2, n: {ft: 56}, f: {ft: 56}}, {t: 2, ghostOf: 1}],
  },
  wallpush: {
    view: 'side', anchor: 'nToe', track: ['shoulder'], refs: [NHS.strength + ' (wall press-up)'],
    base: {n: {th: -14, sh: -14, hd: 178, grip: {from: 'nToe', d: [.4, .72]}}, f: {th: -14, sh: -14, hd: 178, grip: {from: 'nToe', d: [.4, .72]}}},
    props: [{type: 'wall', at: 'nWrist', dx: .028}],
    captions: ['Palms on the wall at chest height', 'Bend elbows, body in one line', 'Press away as you breathe out'],
    frames: [
      {t: 14, h: 14},
      {t: 27, h: 27, n: {th: -27, sh: -27}, f: {th: -27, sh: -27},
       marks: [{at: 'hip', from: 'shoulder', to: 'nKnee', label: 'straight', r: .06}]},
      {t: 14, h: 14, ghostOf: 1},
    ],
  },
  hinge: {
    view: 'side', anchor: 'nAnkle', track: ['hip', 'head'], refs: [FEDB('Band Good Morning, positions 0–1')],
    captions: ['Stand tall, soft knees', 'Hips back, flat back', 'Drive hips forward to stand'],
    frames: [
      {t: 1, h: 0, n: {th: 2, sh: -3}, f: {th: -1, sh: -4}},
      {t: 46, h: 40, n: {th: 22, sh: -9, ua: -6, fa: -2, hd: 0}, f: {th: 20, sh: -11, ua: -9, fa: -4, hd: -2},
       marks: [{at: 'hip', from: 'up', to: 'shoulder', label: '~45°', r: .09}, {at: 'nKnee', from: 'hip', to: 'nAnkle', label: 'soft', r: .05}]},
      {t: 1, h: 0, n: {th: 2, sh: -3}, f: {th: -1, sh: -4}, ghostOf: 1},
    ],
  },
  abduct: {
    view: 'front', anchor: 'lToe', track: ['rAnkle'], refs: [NHS.strength + ' (sideways leg lift)'],
    base: {l: {grip: {from: 'lToe', d: [-.22, .53]}, bend: 'down'}},
    props: [{type: 'chairSide', at: 'lWrist'}],
    captions: ['Stand beside the chair, pelvis level', 'Lift the straight leg out to the side', 'Lower slowly; switch sides later'],
    frames: [
      {},
      {r: {th: 28, sh: 28}, marks: [{at: 'rHip', from: 'down', to: 'rKnee', label: '~30°', r: .1}]},
      {ghostOf: 1},
    ],
  },
  hamcurl: {
    view: 'side', anchor: 'fToe', track: ['nAnkle'], refs: [NHS.strength + ' (standing behind a chair, as for leg raises)', 'Standing hamstring curl: thighs together, knee flexed to about 90°'],
    base: {n: {grip: {from: 'fToe', d: [.04, .52]}}, f: {grip: {from: 'fToe', d: [.06, .52]}}}, props: [{type: 'chairBack', at: 'nWrist'}],
    captions: ['Hold the chair, thighs together', 'Bend one knee, heel toward the thigh', 'Lower slowly, then switch legs'],
    frames: [
      {t: 2},
      {t: 2, n: {th: -3, sh: -88, ft: 6}, marks: [{at: 'nKnee', from: 'hip', to: 'nAnkle', label: '~90°', r: .05}]},
      {t: 2, ghostOf: 1},
    ],
  },
  legext: {
    view: 'side', anchor: 'hip', track: ['nAnkle', 'fAnkle'], refs: [NHS.sitting + ' (leg extension)'],
    base: SEATED, props: [{type: 'chair'}],
    captions: ['Sit tall, feet flat', 'Straighten one knee', 'Lower slowly and change legs'],
    frames: [{}, {n: {sh: 74, ft: 158}}, {f: {sh: 74, ft: 158}}],
  },
  bridge: {
    view: 'side', anchor: 'nAnkle', track: ['hip'], refs: [FEDB('Butt Lift (Bridge), positions 0–1')],
    base: SUPINE, props: [{type: 'mat'}],
    captions: ['Knees bent, feet flat', 'Lift hips into a line', 'Lower with control'],
    frames: [
      KNEES_UP,
      {t: -113, h: -98, n: {th: 113, sh: 16}, f: {th: 111, sh: 14}, marks: [{at: 'nKnee', from: 'hip', to: 'nAnkle', label: '~90°', r: .06}]},
      {...KNEES_UP, ghostOf: 1},
    ],
  },
  deadbug: {
    view: 'side', anchor: 'hip', track: ['nAnkle', 'fAnkle'], refs: ['Supine heel slide: physiotherapy core-stability progression (crook lying, heel slides along the floor)'],
    base: SUPINE, props: [{type: 'mat'}],
    captions: ['Knees bent, back relaxed', 'Slide one heel away', 'Slide it back, switch legs'],
    frames: [
      KNEES_UP,
      {...KNEES_UP, n: {th: 91, sh: 90, ft: 166}, fit: {leg: 'n'}},
      {...KNEES_UP, f: {th: 91, sh: 90, ft: 166}, fit: {leg: 'f'}},
    ],
  },
  row: {
    view: 'side', anchor: 'hip', track: ['nElbow'], refs: ['Seated (long-sitting) resistance-band row, from the written form steps'],
    base: {view: 'side', t: -2, n: {th: 90, sh: 90, ft: 168, ua: 74, fa: 80, hd: 86, hand: 'fist'}, f: {th: 88, sh: 88, ft: 168, ua: 72, fa: 78, hd: 84, hand: 'fist'}},
    props: [{type: 'band', from: 'nToe', hands: ['nWrist'], each: true}],
    captions: ['Sit tall, band around the feet', 'Draw the elbows back', 'Let the arms extend slowly'],
    frames: [
      {},
      {shrug: [-.012, -.004], n: {ua: -24, fa: 82}, f: {ua: -26, fa: 80}},
      {ghostOf: 1},
    ],
  },
  curlband: {
    view: 'side', anchor: 'nToe', track: ['nWrist'], refs: ['Standing resistance-band biceps curl, from the written form steps'],
    base: {n: {ua: -2, fa: 2, hd: 2, hand: 'fist'}, f: {ua: -4, fa: 0, hd: 0, hand: 'fist'}},
    props: [{type: 'band', from: 'nAnkle', hands: ['nWrist'], each: true}],
    captions: ['Stand on the band, wrists straight', 'Bend elbows, upper arms still', 'Lower slowly'],
    frames: [{}, {n: {fa: 134, hd: 134}, f: {fa: 132, hd: 132}}, {ghostOf: 1}],
  },
  toe: {
    view: 'side', anchor: 'nHeel', track: ['nToe'], refs: [NHS.strength + ' (standing behind a chair)', 'Toe raises: heels stay down, forefoot lifts'],
    base: {n: {grip: {from: 'nHeel', d: [.15, .53]}}, f: {grip: {from: 'nHeel', d: [.17, .53]}}}, props: [{type: 'chairBack', at: 'nWrist'}],
    captions: ['Heels down, hands on the chair', 'Lift the front of both feet', 'Lower the toes slowly'],
    frames: [{t: 2}, {t: 2, n: {ft: 114}, f: {ft: 114}}, {t: 2, ghostOf: 1}],
  },
  scap: {
    view: 'side', anchor: 'hip', crop: UPPER, track: ['nElbow'], refs: ['Scapular retraction, from the written form steps'],
    base: {n: {ua: 4, fa: 82, hd: 84}, f: {ua: 1, fa: 80, hd: 82}},
    captions: ['Tall, shoulders relaxed', 'Draw the shoulder blades together', 'Release fully'],
    frames: [{}, {shrug: [-.02, -.004], h: -2, n: {ua: -14, fa: 78}, f: {ua: -16, fa: 76}}, {ghostOf: 1}],
  },

  // ---------------------------------------------------------------- Mobility
  shoulder: {
    view: 'side', anchor: 'hip', crop: UPPER, track: ['shoulder'], refs: [NHS.warmup + ' (shoulder rolls)'],
    captions: ['Stand tall, arms easy', 'Lift the shoulders', 'Roll them back and down'],
    frames: [{}, {shrug: [.004, .045]}, {shrug: [-.03, -.004]}],
  },
  turn: {
    view: 'front', anchor: 'hip', crop: UPPER, refs: [NHS.sitting + ' (neck rotation)'],
    captions: ['Chin level, face forward', 'Turn slowly to one side', 'Return, then the other way'],
    frames: [{}, {turn: -55}, {turn: 55}],
  },
  chin: {
    view: 'side', anchor: 'hip', crop: UPPER, track: ['nose'], refs: ['Chin nod (craniocervical flexion), from the written form steps'],
    captions: ['Head balanced over shoulders', 'Make a small “yes” nod', 'Release to neutral'],
    frames: [{}, {h: 15}, {ghostOf: 1}],
  },
  chest: {
    view: 'front', anchor: 'hip', track: ['rWrist', 'lWrist'], refs: [NHS.sitting + ' (chest stretch, seated variation)'],
    base: {l: {ua: 28, fa: -66, hd: -78}, r: {ua: 28, fa: -66, hd: -78}},
    captions: ['Arms relaxed in front', 'Open the arms to the sides', 'Bring them back in front'],
    frames: [{}, {shrug: -.006, l: {ua: 78, fa: 84, hd: 88}, r: {ua: 78, fa: 84, hd: 88}}, {ghostOf: 1}],
  },
  twist: {
    view: 'front', anchor: 'hip', track: ['nose'], refs: [NHS.sitting + ' (upper-body twist)'],
    base: {seat: .302, l: {th: [4, .22], sh: 0, ua: 14, fa: [-112, .85], hd: -120}, r: {th: [4, .22], sh: 0, ua: 14, fa: [-112, .85], hd: -120}, fit: [{leg: 'l'}, {leg: 'r'}]},
    props: [{type: 'chairFront'}],
    captions: ['Sit tall, arms crossed', 'Turn the chest to one side', 'Return, then turn the other way'],
    frames: [{}, {rot: 40, turn: -45}, {rot: 40, turn: 45}],
  },
  ankle: {
    view: 'side', anchor: 'hip', track: ['nToe'], refs: [FEDB('Ankle Circles'), NHS.sitting + ' (ankle stretch)'],
    base: {...SEATED, n: {...SEATED.n, th: 82, sh: 56}}, props: [{type: 'chair'}],
    captions: ['Lift one foot clear of the floor', 'Draw the toes up and around', 'Point down, circle the other way'],
    frames: [{n: {ft: 142}}, {n: {ft: 172}}, {n: {ft: 104}}],
  },
  wrist: {
    view: 'side', anchor: 'hip', crop: UPPER, track: ['nHand'], refs: ['Wrist circles with forearms supported, from the written form steps'],
    base: {n: {ua: 6, fa: 90, hd: 90}, f: {ua: 4, fa: 88, hd: 88}},
    captions: ['Forearms forward, hands relaxed', 'Circle the hands up…', '…and down, then reverse'],
    frames: [{}, {n: {hd: 136}, f: {hd: 134}}, {n: {hd: 48}, f: {hd: 46}}],
  },
  hands: {
    view: 'front', anchor: 'hip', crop: UPPER, refs: ['Finger spread and loose fist (hand-mobility routine), from the written form steps'],
    base: {l: {ua: 16, fa: 160, hd: 172}, r: {ua: 16, fa: 160, hd: 172}},
    captions: ['Hands relaxed in front', 'Open and spread the fingers', 'Close into a loose fist'],
    frames: [{}, {l: {hand: 'open'}, r: {hand: 'open'}}, {l: {hand: 'fist'}, r: {hand: 'fist'}}],
  },
  reach: {
    view: 'front', anchor: 'hip', track: ['rWrist', 'lWrist'], refs: ['Overhead reach, ribs kept over pelvis, from the written form steps'],
    captions: ['Stand tall, ribs over pelvis', 'Raise one arm overhead', 'Lower it and switch arms'],
    frames: [{}, {r: {ua: 166, fa: 172, hd: 176}}, {l: {ua: 166, fa: 172, hd: 176}}],
  },
  pelvic: {
    view: 'side', anchor: 'hip', track: ['shoulder'], refs: ['Seated pelvic tilts (anterior/posterior), from the written form steps'],
    base: {...SEATED, n: {...SEATED.n, ua: 12, fa: 76, hd: 82}, f: {...SEATED.f, ua: 10, fa: 74, hd: 80}}, props: [{type: 'chair'}],
    captions: ['Sit evenly, feet flat', 'Tip the pelvis forward', 'Then tip it back'],
    frames: [{}, {t: 9, h: 0}, {t: -9, h: 0}],
  },
  wallslide: {
    view: 'front', anchor: 'hip', track: ['rWrist', 'lWrist'], refs: ['Wall slides (back to the wall), from the written form steps'],
    base: {back: false, l: {ua: 72, fa: 152, hd: 160}, r: {ua: 72, fa: 152, hd: 160}},
    props: [{type: 'wallplane', h: 1.2}],
    captions: ['Back and arms near the wall', 'Slide the arms up', 'Lower slowly'],
    frames: [{}, {l: {ua: 140, fa: 158, hd: 164}, r: {ua: 140, fa: 158, hd: 164}}, {ghostOf: 1}],
  },

  // ---------------------------------------------------------------- Balance
  single: {
    view: 'front', anchor: 'lToe', track: ['rAnkle'], refs: [NHS.balance + ' (single-leg stand, supported)'],
    base: {l: {grip: {from: 'lToe', d: [-.22, .53]}, bend: 'down', sh: -2}},
    props: [{type: 'chairSide', at: 'lWrist'}],
    captions: ['Stand close to the chair', 'Lift one foot slightly', 'Set it down, then switch'],
    frames: [{}, {r: {th: 5, sh: [-4, .68]}}, {ghostOf: 1}],
  },
  tandem: {
    view: 'side', anchor: 'hip', track: ['nAnkle', 'fAnkle'], refs: [NHS.balance + ' (heel-to-toe stance)'],
    base: {n: {ua: 8, fa: 20}, f: {grip: {from: 'hip', d: [.03, -.005]}}, fit: [{leg: 'n'}, {leg: 'f'}]},
    props: [{type: 'chairBack', at: 'fWrist', dx: .02}],
    captions: ['Stand beside the support', 'One foot just in front of the other', 'Steady, then swap the lead foot'],
    frames: [{}, {n: {th: 10, sh: 8}, f: {th: -10, sh: -10}}, {f: {th: 10, sh: 8}, n: {th: -10, sh: -10}}],
  },
  weight: {
    view: 'front', anchor: 'lToe', track: ['hip'], refs: ['Lateral weight shift with support, from the written form steps'],
    base: {l: {grip: {from: 'lToe', d: [-.2, .53]}, bend: 'down'}, fit: [{leg: 'l'}, {leg: 'r'}]},
    props: [{type: 'chairSide', at: 'lWrist'}],
    captions: ['Feet apart, knees soft', 'Shift your weight onto one leg', 'Move through the middle to the other'],
    frames: [
      {l: {th: 3, sh: 3}, r: {th: 3, sh: 3}},
      {l: {th: 7.7, sh: 7.7}, r: {th: -1.7, sh: -1.7}},
      {l: {th: -1.7, sh: -1.7}, r: {th: 7.7, sh: 7.7}},
    ],
  },
  linewalk: {
    view: 'side', anchor: 'nToe', track: ['fAnkle'], refs: [NHS.balance + ' (heel-to-toe walk)'],
    base: {n: {ua: 10, fa: 22}, f: {ua: 30, fa: 52}},
    props: [{type: 'wallplane', h: .95}, {type: 'floorLine'}],
    captions: ['Walk alongside a wall', 'Step the back foot through', 'Heel down just in front of the toes'],
    frames: [
      {n: {th: 10, sh: 8}, f: {th: -10, sh: -10}, fit: [{leg: 'n'}, {leg: 'f'}]},
      {n: {th: 0, sh: -2}, f: {th: 24, sh: -16, ft: 84}},
      {f: {th: 10, sh: 8}, n: {th: -10, sh: -10}, fit: [{leg: 'n'}, {leg: 'f'}]},
    ],
  },

  // ---------------------------------------------------------------- Recovery
  breath: {
    view: 'side', anchor: 'hip', refs: ['Relaxed diaphragmatic breathing, seated, one hand on the belly'],
    base: {...SEATED, n: {...SEATED.n, hd: 12, grip: {from: 'hip', d: [.085, .1]}}, f: {...SEATED.f, hd: 20, grip: {from: 'hip', d: [.09, .2]}}},
    props: [{type: 'chair'}],
    captions: ['Breathe in gently, shoulders easy', 'Let the breath leave slowly'],
    frames: [{belly: .012}, {belly: -.004}],
  },
  stroll: {
    view: 'side', anchor: 'hip', track: ['nAnkle', 'fAnkle'], refs: ['Gait reference: relaxed walking stride'],
    captions: ['Stand comfortably', 'Easy, relaxed stride', 'Keep an easy pace'],
    frames: [
      {},
      {n: {th: 15, sh: 6, ft: 100, ua: -10, fa: -2}, f: {th: -11, sh: -22, ft: 64, ua: 12, fa: 20}, fit: {leg: 'f'}},
      {f: {th: 15, sh: 6, ft: 100, ua: -10, fa: -2}, n: {th: -11, sh: -22, ft: 64, ua: 12, fa: 20}, fit: {leg: 'n'}},
    ],
  },
  seatedmarch: {
    view: 'side', anchor: 'hip', track: ['nKnee', 'fKnee'], refs: [NHS.sitting + ' (seated march)'],
    base: SEATED, props: [{type: 'chair'}],
    captions: ['Sit tall, feet flat', 'Lift one foot a little', 'Lower gently and switch'],
    frames: [{}, {n: {th: 104, sh: 4}}, {f: {th: 104, sh: 4}}],
  },

  // ---------------------------------------------------------------- Seven-minute workout
  // Klika & Jordan, "High-intensity circuit training using body weight", ACSM Health & Fitness Journal 17(3), 2013.
  jumpjack: {
    view: 'front', anchor: 'hip', track: ['rWrist', 'lWrist', 'rAnkle', 'lAnkle'], refs: [SEVEN + ' (jumping jacks)'],
    captions: ['Feet together, arms down', 'Jump wide, arms overhead', 'Jump back, land softly'],
    frames: [
      {l: {th: 2, sh: 0, ua: 8}, r: {th: 2, sh: 0, ua: 8}},
      {l: {th: 17, sh: 13, ua: 160, fa: 168, hd: 172}, r: {th: 17, sh: 13, ua: 160, fa: 168, hd: 172}},
      {l: {th: 2, sh: 0, ua: 8}, r: {th: 2, sh: 0, ua: 8}, ghostOf: 1},
    ],
  },
  wallsit: {
    view: 'side', anchor: 'nToe', track: ['hip'], refs: [SEVEN + ' (wall sit)'],
    base: {n: {ua: 6, fa: 70, hd: 78}, f: {ua: 4, fa: 68, hd: 76}},
    props: [{type: 'wall', at: 'hip', dx: -.078, side: -1}],
    captions: ['Back on the wall, feet forward', 'Slide down until knees are bent', 'Hold, then slide back up'],
    frames: [
      {n: {th: 30, sh: 30}, f: {th: 30, sh: 30}},
      {n: {th: 88, sh: -2}, f: {th: 88, sh: -2}, marks: [{at: 'nKnee', from: 'hip', to: 'nAnkle', label: '~90°', r: .06}]},
      {n: {th: 88, sh: -2}, f: {th: 88, sh: -2}, ghost: false},
    ],
  },
  pushup: {
    view: 'side', anchor: 'nToe', track: ['shoulder'], refs: [SEVEN + ' (push-ups)', FEDB('Pushups')],
    base: {n: {ft: 8, hd: 92, grip: {from: 'nToe', d: [.745, .03]}, bend: 'up'}, f: {ft: 8, hd: 92, grip: {from: 'nToe', d: [.745, .03]}, bend: 'up'}},
    captions: ['Straight-arm plank, hands under shoulders', 'Lower your chest, body in one line', 'Press back up'],
    frames: [
      {t: 71.5, h: 73, n: {th: -71.5, sh: -71.5}, f: {th: -71.5, sh: -71.5}},
      {t: 81, h: 82, n: {th: -81, sh: -81}, f: {th: -81, sh: -81}},
      {t: 71.5, h: 73, n: {th: -71.5, sh: -71.5}, f: {th: -71.5, sh: -71.5}, ghostOf: 1},
    ],
  },
  crunch: {
    view: 'side', anchor: 'nAnkle', track: ['shoulder'], refs: [SEVEN + ' (abdominal crunches)'],
    base: {...SUPINE, armsBehind: false, arm: [0, 0], n: {ua: 108, fa: [-84, .6], hd: [-84, .5]}, f: {ua: 108, fa: [-84, .6], hd: [-84, .5]}},
    props: [{type: 'mat'}],
    captions: ['On your back, knees bent, arms crossed', 'Curl head and shoulders up', 'Lower slowly'],
    frames: [
      KNEES_UP,
      {...KNEES_UP, t: -75, h: -60, n: {...KNEES_UP.n, ua: 93, fa: [-99, .6], hd: [-99, .5]}, f: {...KNEES_UP.f, ua: 93, fa: [-99, .6], hd: [-99, .5]}},
      {...KNEES_UP, ghostOf: 1},
    ],
  },
  stepup: {
    view: 'side', anchor: 'nToe', track: ['hip', 'fAnkle'], refs: [SEVEN + ' (step-up onto chair)'],
    base: {n: {ua: -14, fa: 20}, f: {ua: 18, fa: 40}},
    props: [{type: 'stepchair', at: 'nHeel'}],
    captions: ['Whole foot on the chair seat', 'Press up and stand tall', 'Step down, switch legs'],
    frames: [
      {t: 8, h: 4, n: {th: 70, sh: -6}, f: {th: -3, sh: -5}, fit: {leg: 'n', y: .27}},
      {t: 3, n: {th: 0, sh: -2}, f: {th: 40, sh: -18, ft: 78}, groundOn: 'n', lift: .27},
      {t: 8, h: 4, n: {th: 70, sh: -6}, f: {th: -3, sh: -5}, fit: {leg: 'n', y: .27}, ghostOf: 1},
    ],
  },
  airsquat: {
    view: 'side', anchor: 'nToe', track: ['hip'], refs: [SEVEN + ' (squats)', FEDB('Bodyweight Squat')],
    captions: ['Feet shoulder-width apart', 'Hips back, knees bent, arms forward', 'Push through your heels to stand'],
    frames: [
      {},
      {t: 38, h: 22, n: {th: 80, sh: -28, ua: 84, fa: 88, hd: 88}, f: {th: 78, sh: -30, ua: 82, fa: 86, hd: 86},
       marks: [{at: 'nKnee', from: 'hip', to: 'nAnkle', label: '~90°', r: .06}]},
      {ghostOf: 1},
    ],
  },
  dips: {
    view: 'side', anchor: 'nToe', track: ['hip'], refs: [SEVEN + ' (triceps dips on a chair)', FEDB('Bench Dips')],
    base: {n: {hd: 170, grip: {from: 'nToe', d: [-.52, .29]}, bend: 'back'}, f: {hd: 170, grip: {from: 'nToe', d: [-.5, .29]}, bend: 'back'}, fit: [{leg: 'n'}, {leg: 'f'}]},
    props: [{type: 'dipchair', at: 'nWrist'}],
    captions: ['Hands on the chair edge, hips just off', 'Bend elbows to lower your hips', 'Press up to straight arms'],
    frames: [
      {seat: .3, t: 4, h: 2, n: {th: 82, sh: -4}, f: {th: 82, sh: -4}},
      {seat: .19, t: 8, h: 4, n: {th: 62, sh: -2}, f: {th: 62, sh: -2}, marks: [{at: 'nElbow', from: 'shoulder', to: 'nWrist', label: '~90°', r: .05}]},
      {seat: .3, t: 4, h: 2, n: {th: 82, sh: -4}, f: {th: 82, sh: -4}, ghostOf: 1},
    ],
  },
  plank: {
    view: 'side', anchor: 'nToe', refs: [SEVEN + ' (plank)', FEDB('Plank')],
    base: {n: {ft: 8, hd: 92, grip: {from: 'nToe', d: [.93, .025]}}, f: {ft: 8, hd: 92, grip: {from: 'nToe', d: [.93, .025]}}},
    captions: ['Forearms down, knees down', 'Lift into a straight line and hold'],
    frames: [
      {t: 69, h: 72, n: {th: -69, sh: -92, ft: -100, grip: {from: 'nKnee', d: [.645, -.005]}}, f: {th: -69, sh: -92, ft: -100, grip: {from: 'nKnee', d: [.645, -.005]}}},
      {t: 83, h: 84, n: {th: -83, sh: -83}, f: {th: -83, sh: -83}, ghost: false},
    ],
  },
  highknees: {
    view: 'side', anchor: 'hip', track: ['nKnee', 'fKnee'], refs: [SEVEN + ' (high knees running in place)'],
    captions: ['Tall, arms bent', 'Drive one knee toward hip height', 'Switch quickly, land lightly'],
    frames: [
      {n: {ua: 4, fa: 80}, f: {ua: 2, fa: 78}},
      {t: 3, n: {th: 90, sh: -8, ft: 70, ua: -30, fa: 40}, f: {th: -2, sh: -4, ft: 62, ua: 38, fa: 120}},
      {t: 3, f: {th: 90, sh: -8, ft: 70, ua: -30, fa: 40}, n: {th: -2, sh: -4, ft: 62, ua: 38, fa: 120}},
    ],
  },
  lunge: {
    view: 'side', anchor: 'fToe', track: ['hip'], refs: [SEVEN + ' (lunges)', FEDB('Bodyweight Walking Lunge')],
    base: {n: {ua: 8, fa: 50}, f: {ua: 6, fa: 48}},
    captions: ['Stand tall', 'Step forward and lower both knees', 'Push back to standing, switch legs'],
    frames: [
      {},
      {t: 2, n: {th: 82, sh: -2}, f: {th: -16, sh: -84, ft: 30}, fit: {leg: 'f'}, marks: [{at: 'nKnee', from: 'hip', to: 'nAnkle', label: '~90°', r: .06}]},
      {ghostOf: 1},
    ],
  },
  pushrot: {
    view: 'side', anchor: 'hip', refs: [SEVEN + ' (push-up and rotation)'],
    base: {n: {ft: 8, hd: 92, grip: {from: 'nToe', d: [.745, .03]}, bend: 'up'}, f: {ft: 8, hd: 92, grip: {from: 'nToe', d: [.745, .03]}, bend: 'up'}},
    captions: ['Lower into a push-up', 'Turn onto one arm, reach up', 'Back to plank, then other side'],
    frames: [
      {t: 81, h: 82, n: {th: -81, sh: -81}, f: {th: -81, sh: -81}},
      {view: 'front', t: 60, h: 45, ghost: false, l: {th: 60, sh: 60, ua: 180, fa: 180, hd: 180}, r: {th: -60, sh: -60, ua: 0, fa: 0, hd: [0, .15]}},
      {t: 71.5, h: 73, n: {th: -71.5, sh: -71.5}, f: {th: -71.5, sh: -71.5}, ghost: false},
    ],
  },
  sideplank: {
    view: 'front', anchor: 'hip', refs: [SEVEN + ' (side plank)', FEDB('Side Bridge')],
    captions: ['On your side, elbow under shoulder', 'Lift your hips into a straight line'],
    frames: [
      {t: 50, h: 40, l: {th: 90, sh: 90, ua: 50, fa: 50, hd: 50}, r: {th: -90, sh: -90, ua: 0, fa: [0, .1], hd: [0, .1]}},
      {t: 72, h: 60, l: {th: 72, sh: 72, ua: 175, fa: 178, hd: 180}, r: {th: -72, sh: -72, ua: 0, fa: [0, .1], hd: [0, .1]}},
    ],
  },
  burpee: {
    view: 'side', anchor: 'hip', refs: [FEDB('Burpee')],
    captions: ['Squat, hands on the floor', 'Jump or step back to a plank', 'Return and jump up, arms overhead'],
    frames: [
      {t: 52, h: 38, n: {th: 108, sh: -36, ua: 4, fa: 6, hd: 92, grip: {from: 'nToe', d: [.07, .02]}}, f: {th: 106, sh: -38, ua: 2, fa: 4, hd: 92, grip: {from: 'nToe', d: [.09, .02]}}, ghost: false},
      {t: 71.5, h: 73, n: {th: -71.5, sh: -71.5, ft: 8, hd: 92, grip: {from: 'nToe', d: [.745, .03]}, bend: 'up'}, f: {th: -71.5, sh: -71.5, ft: 8, hd: 92, grip: {from: 'nToe', d: [.745, .03]}, bend: 'up'}, ghost: false},
      {lift: .05, n: {ft: 52, sh: -6, ua: 172, fa: 176, hd: 178}, f: {ft: 52, sh: -8, ua: 168, fa: 174, hd: 176}, ghost: false},
    ],
  },

  // ---------------------------------------------------------------- Yoga
  // Reference photos: Wikimedia Commons (see SOURCE_PHOTOS in guides.js for credits and licences).
  mountain: {
    view: 'front', anchor: 'hip', track: ['rWrist', 'lWrist'], refs: [COMMONS('Tadasana Yoga-Asana Nina-Mel.jpg')],
    captions: ['Feet hip-width, weight even', 'Lengthen up, arms reaching (optional)'],
    frames: [
      {l: {th: 4, sh: -1, ua: 7, fa: 4}, r: {th: 4, sh: -1, ua: 7, fa: 4}},
      {l: {th: 4, sh: -1, ua: 172, fa: 176, hd: 178}, r: {th: 4, sh: -1, ua: 172, fa: 176, hd: 178}},
    ],
  },
  treepose: {
    view: 'front', anchor: 'lToe', track: ['rAnkle'], refs: [COMMONS('Vriksasana Yoga-Asana Nina-Mel.jpg')],
    base: {l: {th: 1, sh: 0, ua: 22, fa: [-118, .75], hd: [-165, .5]}, r: {ua: 22, fa: [-118, .75], hd: [-165, .5]}},
    captions: ['Weight onto one foot, hands at chest', 'Foot to inner calf or thigh', 'Arms up if steady'],
    frames: [
      {r: {th: 3, sh: 0}},
      {t: -1, r: {th: 70, sh: -82, ft: 'side'}},
      {t: -1, r: {th: 70, sh: -82, ft: 'side', ua: 168, fa: 192, hd: 196}, l: {ua: 168, fa: 192, hd: 196}},
    ],
  },
  warrior3: {
    view: 'side', anchor: 'nToe', track: ['fAnkle', 'head'], refs: [COMMONS('Virabhadrasana III in Egypt.jpg')],
    captions: ['Stand tall on one leg', 'Hinge forward, back leg lifts', 'Body and leg level, arms reach'],
    frames: [
      {n: {th: 1, sh: -1}, f: {th: -2, sh: -30, ft: 62}, groundOn: 'n'},
      {t: 55, h: 52, n: {th: 3, sh: -3, ua: 20, fa: 30}, f: {th: -52, sh: -54, ft: 30}, groundOn: 'n'},
      {t: 88, h: 86, n: {th: 4, sh: -3, ua: 92, fa: 92, hd: 92}, f: {th: -88, sh: -88, ft: 0}, groundOn: 'n'},
    ],
  },
  chairpose: {
    view: 'side', anchor: 'nToe', track: ['hip', 'nWrist'], refs: [COMMONS('Utkatasana Yoga-Asana Nina-Mel.jpg')],
    captions: ['Stand tall', 'Sit back, arms reach up', 'Hold, weight in your heels'],
    frames: [
      {},
      {t: 28, h: 20, n: {th: 62, sh: -24, ua: 150, fa: 152, hd: 154}, f: {th: 60, sh: -26, ua: 148, fa: 150, hd: 152}, marks: [{at: 'hip', from: 'up', to: 'shoulder', label: '~30°', r: .09}]},
      {t: 28, h: 20, n: {th: 62, sh: -24, ua: 150, fa: 152, hd: 154}, f: {th: 60, sh: -26, ua: 148, fa: 150, hd: 152}, ghost: false},
    ],
  },
  warrior1: {
    view: 'side', anchor: 'nToe', track: ['fAnkle', 'nWrist'], refs: [COMMONS('Virabhadrasana I - Warrior Pose I.jpg')],
    captions: ['Stand tall', 'Step back, bend the front knee', 'Arms up, hips facing forward'],
    frames: [
      {},
      {t: 2, n: {th: 62, sh: -6}, f: {th: -30, sh: -30, ft: 90}, groundOn: 'n', fit: {leg: 'f'}},
      {t: 0, h: -6, n: {th: 74, sh: -4, ua: 176, fa: 178, hd: 180}, f: {th: -34, sh: -34, ft: 90, ua: 174, fa: 177, hd: 179}, groundOn: 'n', fit: {leg: 'f'}, marks: [{at: 'nKnee', from: 'hip', to: 'nAnkle', label: '~90°', r: .06}]},
    ],
  },
  warrior2: {
    view: 'front', anchor: 'lToe', track: ['hip'], refs: [COMMONS('Warrior II.jpg')],
    captions: ['Feet wide, arms out', 'Bend the front knee over the ankle', 'Gaze over the front hand'],
    frames: [
      {l: {th: 26, sh: 26, ua: 90, fa: 90, hd: 92}, r: {th: 26, sh: 26, ua: 90, fa: 90, hd: 92}, fit: {leg: 'r'}},
      {l: {th: 30, sh: 30, ua: 90, fa: 90, hd: 92}, r: {th: 60, sh: 4, ft: 'side', ua: 90, fa: 90, hd: 92}, fit: {leg: 'r'}},
      {turn: 55, l: {th: 30, sh: 30, ua: 90, fa: 90, hd: 92}, r: {th: 60, sh: 4, ft: 'side', ua: 90, fa: 90, hd: 92}, fit: {leg: 'r'}, ghost: false},
    ],
  },
  boat: {
    view: 'side', anchor: 'hip', track: ['nAnkle', 'head'], refs: [COMMONS('Paripurna-Navasana Yoga-Asana Nina-Mel.jpg')],
    captions: ['Sit, knees bent, hold your thighs', 'Lean back, lift the shins level', 'Reach your arms forward'],
    frames: [
      {t: -12, h: -6, n: {th: 132, sh: 22, ft: 92, ua: 34, fa: 78}, f: {th: 130, sh: 20, ft: 92, ua: 30, fa: 76}, fit: [{leg: 'n'}, {leg: 'f'}]},
      {t: -32, h: -18, n: {th: 138, sh: 88, ft: 120, ua: 40, fa: 80}, f: {th: 136, sh: 86, ft: 120, ua: 36, fa: 78}},
      {t: -34, h: -20, n: {th: 138, sh: 88, ft: 120, ua: 90, fa: 90, hd: 90}, f: {th: 136, sh: 86, ft: 120, ua: 88, fa: 88, hd: 88}},
    ],
  },
  catcow: {
    view: 'side', anchor: 'nKnee', track: ['head', 'hip'], refs: [COMMONS('Yoga at Your Park - Bitilasana.jpg')],
    base: {t: 72, n: {th: 0, sh: -90, ft: -96, hd: 92, grip: {from: 'nKnee', d: [.275, -.006]}}, f: {th: 0, sh: -90, ft: -96, hd: 92, grip: {from: 'nKnee', d: [.29, -.006]}}},
    captions: ['Hands under shoulders, knees under hips', 'Breathe in: belly sinks, chest lifts', 'Breathe out: round the back'],
    frames: [{h: 78}, {curve: .08, h: 38}, {t: 76, curve: -.08, h: 145}],
  },
  downdog: {
    view: 'side', anchor: 'nWrist', track: ['hip'], refs: [COMMONS('Downward-Facing-Dog.JPG')],
    captions: ['Hands and knees, toes tucked', 'Lift the hips up and back', 'Lengthen, heels toward the floor'],
    frames: [
      {t: 72, h: 78, n: {th: 0, sh: -90, ft: -170, hd: 92, grip: {from: 'nKnee', d: [.275, -.006]}}, f: {th: 0, sh: -90, ft: -170, hd: 92, grip: {from: 'nKnee', d: [.29, -.006]}}},
      {t: 128, h: 140, n: {th: -18, sh: -40, ft: 60, hd: 92, grip: {from: 'nToe', d: [.55, .03]}}, f: {th: -18, sh: -40, ft: 60, hd: 92, grip: {from: 'nToe', d: [.55, .03]}}, fit: [{leg: 'n'}, {leg: 'f'}]},
      {t: 132, h: 142, n: {th: -32, sh: -32, ft: 88, hd: 92, grip: {from: 'nToe', d: [.6, .03]}}, f: {th: -32, sh: -32, ft: 88, hd: 92, grip: {from: 'nToe', d: [.6, .03]}}, ghostOf: 0},
    ],
  },
  triangle: {
    view: 'front', anchor: 'lToe', track: ['rWrist', 'lWrist'], refs: [COMMONS('Trikonasana Yoga-Asana Nina-Mel.jpg')],
    base: {l: {th: 26, sh: 26}, r: {th: 26, sh: 26, ft: 'side'}, fit: {leg: 'r'}},
    captions: ['Legs wide and straight, arms out', 'Tilt sideways over the front leg', 'Hand to the shin, other arm up'],
    frames: [
      {l: {ua: 90, fa: 90, hd: 92}, r: {ua: 90, fa: 90, hd: 92}},
      {t: 30, h: 28, l: {ua: 122, fa: 124, hd: 126}, r: {ua: 58, fa: 56, hd: 54}},
      {t: 62, h: 50, l: {ua: 180, fa: 180, hd: 180}, r: {ua: 4, fa: 2, hd: 0}},
    ],
  },
  lowlunge: {
    view: 'side', anchor: 'nToe', track: ['hip', 'nWrist'], refs: [COMMONS('Jóga Anjaneyasana.jpg')],
    captions: ['Lunge, back knee down', 'Hands on the front thigh', 'Hips forward, arms up'],
    frames: [
      {t: 4, n: {th: 74, sh: -6, ua: 40, fa: 70}, f: {th: -14, sh: -92, ft: -100, ua: 36, fa: 68}, fit: {leg: 'n'}},
      {t: 6, n: {th: 76, sh: -2, ua: 46, fa: 46}, f: {th: -24, sh: -92, ft: -100, ua: 44, fa: 46}, fit: {leg: 'n'}},
      {t: -4, h: -8, n: {th: 80, sh: 8, ua: 176, fa: 178, hd: 180}, f: {th: -34, sh: -92, ft: -100, ua: 174, fa: 176, hd: 178}, fit: {leg: 'n'}},
    ],
  },
  cobra: {
    view: 'side', anchor: 'nToe', track: ['head', 'shoulder'], refs: [COMMONS('Bhujangasana Yoga-Asana Nina-Mel.jpg')],
    base: {n: {th: -90, sh: -91, ft: -92, hd: 92, bend: 'back'}, f: {th: -90, sh: -91, ft: -92, hd: 92, bend: 'back'}},
    captions: ['Face down, hands under shoulders', 'Lift the chest, elbows bent', 'Lower slowly'],
    frames: [
      {t: 88, h: 96, n: {grip: {from: 'hip', d: [.26, -.035]}}, f: {grip: {from: 'hip', d: [.27, -.035]}}},
      {t: 64, h: 40, n: {grip: {from: 'hip', d: [.26, -.035]}}, f: {grip: {from: 'hip', d: [.27, -.035]}}},
      {t: 88, h: 96, n: {grip: {from: 'hip', d: [.26, -.035]}}, f: {grip: {from: 'hip', d: [.27, -.035]}}, ghostOf: 1},
    ],
  },
  forwardfold: {
    view: 'side', anchor: 'nToe', track: ['head'], refs: [COMMONS('Uttanasana.jpg')],
    captions: ['Stand tall, knees soft', 'Hinge at the hips', 'Let the upper body hang'],
    frames: [
      {},
      {t: 80, h: 88, n: {th: 8, sh: -6, ua: 4, fa: 6}, f: {th: 6, sh: -8, ua: 2, fa: 4}},
      {t: 158, h: 176, n: {th: 14, sh: -12, hd: 92, grip: {from: 'nToe', d: [.06, .02]}, bend: 'back'}, f: {th: 12, sh: -14, hd: 92, grip: {from: 'nToe', d: [.07, .02]}, bend: 'back'}},
    ],
  },
  seatedfold: {
    view: 'side', anchor: 'hip', track: ['head'], refs: [COMMONS('Paschimottanasana.jpg')],
    base: {n: {th: 90, sh: 90, ft: 166}, f: {th: 89, sh: 89, ft: 166}},
    captions: ['Sit tall, legs straight', 'Lengthen the spine, arms up', 'Hinge forward toward the feet'],
    frames: [
      {t: -2, n: {ua: 10, fa: 14}, f: {ua: 8, fa: 12}},
      {t: -4, h: -4, n: {ua: 174, fa: 176, hd: 178}, f: {ua: 172, fa: 175, hd: 177}},
      {t: 56, h: 66, n: {grip: {from: 'nAnkle', d: [-.04, .05]}}, f: {grip: {from: 'nAnkle', d: [-.03, .05]}}},
    ],
  },
  childpose: {
    view: 'side', anchor: 'nKnee', track: ['head'], refs: [COMMONS('Balasana.JPG')],
    base: {n: {th: 60, sh: -90, ft: -96}, f: {th: 59, sh: -90, ft: -96}},
    captions: ['Kneel, sit back toward your heels', 'Fold forward, arms stretched ahead', 'Rest the forehead and breathe'],
    frames: [
      {t: 0, n: {ua: 22, fa: 60}, f: {ua: 20, fa: 58}},
      {t: 52, h: 78, curve: -.03, n: {ua: 100, fa: 96, hd: 94}, f: {ua: 98, fa: 94, hd: 92}},
      {t: 88, h: 166, curve: -.06, n: {hd: 92, grip: {from: 'hip', d: [.6, -.13]}}, f: {hd: 92, grip: {from: 'hip', d: [.61, -.13]}}},
    ],
  },
  legsupwall: {
    view: 'side', anchor: 'hip', track: ['nAnkle'], refs: [COMMONS('Viparita-Karani Yoga-Asana Nina-Mel.jpg') + ' (classical version; guide shows the wall-supported version)'],
    base: SUPINE, props: [{type: 'wall', at: 'hip', dx: .1}, {type: 'mat'}],
    captions: ['On your back, feet on the wall', 'Straighten your legs up the wall', 'Arms relaxed, breathe'],
    frames: [
      {t: -90, n: {th: 150, sh: 92, ft: 175}, f: {th: 148, sh: 90, ft: 175}},
      {t: -90, n: {th: 178, sh: 178, ft: 178}, f: {th: 176, sh: 176, ft: 176}},
      {t: -90, n: {th: 178, sh: 178, ft: 178, ua: 140, fa: 120}, f: {th: 176, sh: 176, ft: 176, ua: 138, fa: 118}, ghost: false},
    ],
  },
  corpse: {
    view: 'side', anchor: 'hip', track: ['nAnkle'], refs: [COMMONS('Shavasana.jpg')],
    base: SUPINE, props: [{type: 'mat'}],
    captions: ['Lie down, knees bent', 'Extend your legs and let go'],
    frames: [KNEES_UP, {t: -90, n: {th: 90, sh: 90, ft: 150}, f: {th: 89, sh: 89, ft: 150}}],
  },
};

// Custom exercises choose a "closest posture template" by motion name.
const MOTION_FIGURE = {march: 'march', side: 'step', walk: 'walk', heel: 'heels', punch: 'box', jack: 'stepjack', stairs: 'stairs', squat: 'sitstand', calf: 'calf', push: 'wallpush', hinge: 'hinge', abduct: 'abduct', curl: 'hamcurl', seatedleg: 'legext', bridge: 'bridge', supine: 'deadbug', row: 'row', biceps: 'curlband', shoulder: 'shoulder', neck: 'turn', nod: 'chin', open: 'chest', twist: 'twist', ankle: 'ankle', wrist: 'wrist', hands: 'hands', reach: 'reach', tilt: 'pelvic', balance: 'single', tandem: 'tandem', shift: 'weight', linewalk: 'linewalk', toe: 'toe', breathe: 'breath', seatedmarch: 'seatedmarch', jumpjack: 'jumpjack', wallsit: 'wallsit', pushup: 'pushup', crunch: 'crunch', stepup: 'stepup', airsquat: 'airsquat', dips: 'dips', plank: 'plank', highknees: 'highknees', lunge: 'lunge', pushrot: 'pushrot', sideplank: 'sideplank', burpee: 'burpee', mountain: 'mountain', treepose: 'treepose', warrior3: 'warrior3', chairpose: 'chairpose', warrior1: 'warrior1', warrior2: 'warrior2', boat: 'boat', catcow: 'catcow', downdog: 'downdog', triangle: 'triangle', lowlunge: 'lowlunge', cobra: 'cobra', forwardfold: 'forwardfold', seatedfold: 'seatedfold', childpose: 'childpose', legsupwall: 'legsupwall', corpse: 'corpse'};
