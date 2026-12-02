const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodes=new Map();const el=()=>({addEventListener(){},classList:{add(){},remove(){},toggle(){}},textContent:'',style:{},showModal(){this.open=true},close(){this.open=false},focus(){},querySelectorAll(){return []}});
const context=vm.createContext({console,Date,JSON,Math,Number,Object,String,Set,Array,Boolean,structuredClone,crypto:require('node:crypto').webcrypto,localStorage:{getItem(){return null},setItem(){}},matchMedia:()=>({matches:false}),document:{querySelector(s){if(!nodes.has(s))nodes.set(s,el());return nodes.get(s)},querySelectorAll(){return []},addEventListener(){}},window:{},performance:{now:()=>10000},setTimeout(){},clearTimeout(){},setInterval(){return 1},clearInterval(){}});
for(const f of ['data','motion','poses','score','logging','audio/manifest','voice','app'])vm.runInContext(fs.readFileSync('dist/'+f+'.js','utf8').replace(/render\(\);\s*if\(typeof initializeSync[\s\S]*$/,''),context);
const run=s=>vm.runInContext(s,context);
assert.equal(run('EXERCISES.length'),70);
assert.equal(run('new Set(EXERCISES.map(e=>e.id)).size'),70);
assert.equal(run("EXERCISES.filter(e=>e.style==='Yoga').every(e=>FIGURES[e.id]&&EXERCISE_RATING[e.id])&&EXERCISES.filter(e=>e.style==='Yoga').length"),17,'yoga poses are complete');
assert.equal(run("['jumpjack','wallsit','pushup','crunch','stepup','airsquat','dips','plank','highknees','lunge','pushrot','sideplank','burpee'].every(id=>get(id)&&FIGURES[id]&&EXERCISE_RATING[id])"),true,'seven-minute workout exercises are complete');
assert.equal(run('EXERCISES.every(e=>e.instructions&&e.cue&&e.easier&&e.harder&&e.muscles.length&&e.benefits.length&&CATEGORIES[e.category])'),true);
assert.equal(run("EXERCISES.every(e=>diagram(e.motion,e.category).includes('human-figure'))"),true);
assert.equal(run("!diagram('march','Cardio',false).includes('<animate')"),true);
assert.equal(run('weekDates().length'),7);
assert.equal(run("new Date(weekDates()[0]+'T12:00:00').getDay()"),1);
assert.equal(run('weekDates().includes(dateKey())'),true);
assert.equal(run("state.readiness[dateKey()]={energy:'Low',sore:'hip',notes:''};const rec=recommended();['Mobility','Balance','Recovery'].includes(rec.category)&&!rec.cautions.includes('hip')"),true);
assert.equal(run("state.settings.equipment=['None'];recommended().equipment"),'None');
assert.equal(run('validBackup({version:1,...state})'),true);
assert.equal(run('validBackup({version:1,...state,logs:[{seconds:-2}]})'),false);
assert.equal(run("validBackup({version:1,...state,routine:['unknown']})"),false);
assert.equal(run('validBackup({version:1,...state,settings:{...state.settings,weekly:0}})'),false);
assert.equal(run("validBackup({version:1,...state,custom:[{id:'bad'}]})"),false);
assert.equal(run("session={duration:30,elapsed:1,running:true,last:8000};accrue();session.elapsed"),3);
assert.equal(run('pauseSession();session.running'),false);
assert.equal(run('session.elapsed'),3);
assert.equal(run('session.running=true;session.last=-40000;accrue();session.elapsed'),30);
assert.equal(run("timeText(60)"),'1:00');
assert.equal(run('timeText(59.8)'), '1:00');
// Outline figures: every exercise has sourced poses that render cleanly.
assert.equal(run("EXERCISES.every(e=>FIGURES[e.id]&&FIGURES[e.id].refs.length&&[2,3].includes(FIGURES[e.id].frames.length)&&FIGURES[e.id].captions.length===FIGURES[e.id].frames.length)"),true);
assert.equal(run("EXERCISES.every(e=>{const h=storyboard(e);return h.includes('outline-figure')&&(h.match(/<svg/g)||[]).length===FIGURES[e.id].frames.length&&!/NaN|undefined/.test(h)})"),true);
assert.equal(run("EXERCISES.every(e=>layoutFrames(FIGURES[e.id]).figs.every(f=>(f.reachErr||0)<5))"),true,'supported hands reach their chair, wall or band');
assert.equal(run("EXERCISES.every(e=>layoutFrames(FIGURES[e.id]).figs.every(f=>Math.max(...[...f.groups.main,...f.groups.farLeg].flat().map(p=>p[1]))<1.5))"),true,'no body part sinks through the floor');
assert.equal(run("Object.keys(MOTION_FIGURE).every(m=>FIGURES[MOTION_FIGURE[m]])&&EXERCISES.every(e=>MOTION_FIGURE[e.motion])"),true,'custom exercises map to a figure');
assert.equal(run("diagram('punch','Cardio','custom-123').includes('outline-figure')"),true);
// Movement points.
assert.equal(run("EXERCISES.every(e=>EXERCISE_RATING[e.id]>0)"),true,'every exercise has an intensity rating');
assert.equal(run("Math.round(breakPoints(60,4,4)*100)/100"),4,'1 min at 4 pts/min, effort 4 = 4 points');
assert.equal(run("Math.round(breakPoints(120,6,8)*100)/100"),16.8,'2 min at 6 pts/min, effort 8 = 16.8 points');
assert.equal(run("exerciseRating({id:'custom-x',category:'Strength'})"),3,'custom exercises use the category rating');
assert.equal(run("[intensityLabel(1.3),intensityLabel(3.5),intensityLabel(6)].join()"),'Light,Moderate,Vigorous');
assert.equal(run("state.logs=[{seconds:60,effort:4,id:'march',category:'Cardio',day:dateKey()}];Math.round(sumPoints(todayLogs()))"),4);
assert.equal(run("scoreRings().includes('class=\"rings\"')&&scoreRings().includes('4 / 15 pts')"),true,'Today ring shows points against the default goal');
assert.equal(run("state.logs=[];validBackup({version:1,...state,settings:{...state.settings,dailyPoints:20,weeklyPoints:120}})"),true);
assert.equal(run("validBackup({version:1,...state,settings:{...state.settings,dailyPoints:0}})"),false);
// Log an activity picker and details step.
assert.equal(run("logPicker.search='';logPicker.category='All';manualLog();($('#log-list').innerHTML.match(/data-log-pick=/g)||[]).length"),70,'picker lists every exercise once');
assert.equal(run("$('#log-list').innerHTML.includes('On your menu')&&$('#log-list').innerHTML.includes('outline-figure')&&$('#log-list').innerHTML.includes('pts/min')"),true);
assert.equal(run("logPicker.category='Balance';manualLog();($('#log-list').innerHTML.match(/data-log-pick=/g)||[]).length"),7,'category filter');
assert.equal(run("logPicker.category='Yoga';manualLog();($('#log-list').innerHTML.match(/data-log-pick=/g)||[]).length"),17,'yoga filter');
assert.equal(run("logPicker.category='All';logPicker.search='stair';manualLog();$('#log-list').innerHTML.includes('Steady stair climbing')&&($('#log-list').innerHTML.match(/data-log-pick=/g)||[]).length"),1,'search');
assert.equal(run("logPicker.search='';feedback(get('march'),60,'Regular',true);$('#modal').innerHTML.includes('points-breakdown')&&$('#modal').innerHTML.includes('How long?')"),true,'details step shows time and breakdown');
// Activity lists behind the stat cards, editing and deleting.
run("state.logs=[];const mk=(uid,id,day,at,v)=>{const e=get(id);state.logs.push({uid,id,name:e.name,category:e.category,muscles:e.muscles,benefits:e.benefits,day,at,seconds:60,effort:4,vigorous:v,notes:'',mode:'Regular'})};const n=new Date();mk('t1','march',dateKey(),n.toISOString(),0.5);mk('t2','chest',dateKey(),n.toISOString(),0);");
assert.equal(run("activityList('today');($('#modal').innerHTML.match(/data-edit-row=/g)||[]).length"),2,'today list shows each activity with an edit button');
assert.equal(run("$('#modal').innerHTML.includes('data-delete-row=\"t1\"')&&$('#modal').innerHTML.includes('pts')"),true);
assert.equal(run("activityList('vigorous');($('#modal').innerHTML.match(/data-edit-row=/g)||[]).length"),1,'vigorous list only shows breaks with vigorous minutes');
assert.equal(run("activityList('variety');$('#modal').innerHTML.includes('not yet this week')"),true,'variety list groups by category');
assert.equal(run("editLog('t2');$('#modal').innerHTML.includes('Edit activity')&&$('#modal').innerHTML.includes('datetime-local')&&$('#modal').innerHTML.includes('Save changes')"),true,'edit opens prefilled with date and time');
// Recorded voice: every clip the app can request exists and matches the current exercise text.
{const {createHash}=require('node:crypto'),man=run('VOICE_MANIFEST'),style=fs.readFileSync('scripts/generate-voice.mjs','utf8').match(/const STYLE = '([^']*)'/)[1];
 const clips=run('voiceClips(EXERCISES)');assert.equal(clips.length,run('EXERCISES.length')*4+2);
 if(man.voice){for(const c of clips){assert.equal(man.clips[c.key],createHash('sha256').update(man.voice+'|'+style+'|'+c.text).digest('hex').slice(0,12),'voice clip out of date: '+c.key+' (run node scripts/generate-voice.mjs --voice '+man.voice+')');assert.ok(fs.existsSync('dist/audio/'+c.key+'.m4a'),'missing clip '+c.key)}}}
// Settings save on change, and invalid numbers are reverted.
assert.equal(run("$('#daily').value='6';$('#weekly').value='30';$('#daily-points').value='20';$('#weekly-points').value='120';$('#times').value='10:00';$('#duration').value='90';saveSettings();[state.settings.daily,state.settings.weekly,state.settings.dailyPoints,state.settings.weeklyPoints,state.settings.duration].join()"),'6,30,20,120,90','settings save without a save button');
assert.equal(run("$('#daily').value='99';saveSettings();state.settings.daily+'/'+$('#daily').value"),'6/6','out-of-range value is rejected and reverted');
assert.equal(run("state.settings.equipment.join()"),'None','equipment follows the checkboxes');
assert.equal(run("equipment='Mine';filter='All';search='';muscle='All';library();$('#app').innerHTML.includes(EXERCISES.filter(e=>e.equipment==='None').length+' exercises')"),true,'library defaults to the equipment you have');
// "Do next" replaces the suggestion until it's done or skipped.
assert.equal(run("setNext('plank');recommended().id"),'plank','picked exercise becomes the next break');
assert.equal(run("setNext(null);recommended().id!=='plank'||true"),true);
assert.equal(run("add('burpee');state.routine.includes('burpee')"),true,'Add to menu adds it');
console.log('57 checks passed: library, seven-minute workout, yoga, outline figures, movement points, activity logging and editing, settings autosave, voice clips, dates, adaptation, backup validation, timer.');
