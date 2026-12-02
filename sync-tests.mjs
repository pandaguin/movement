import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import {DatabaseSync}from'node:sqlite';import {webcrypto}from'node:crypto';import {syncAPI}from'./worker/api.mjs';
const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('drizzle/0000_movement_sync.sql','utf8'));
const env={DB:{prepare(sql){return{bind(...args){return{async all(){return{results:db.prepare(sql).all(...args)}},async run(){db.prepare(sql).run(...args)}}}}},async batch(stmts){db.exec('BEGIN');try{for(const s of stmts)await s.run();db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}}}};
const api=(user,options={})=>syncAPI(new Request('https://movement.test/api/sync',{...options,headers:{'oai-authenticated-user-id':user,...options.headers}}),env);
assert.equal((await syncAPI(new Request('https://movement.test/api/sync'),env)).status,401);
assert.equal((await api('alice',{method:'POST',headers:{Origin:'https://other.test','Content-Type':'application/json'},body:'{"records":[]}'})).status,403);
assert.equal((await api('alice',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"records":[{}]}'})).status,400);
function client(user){const storage=new Map(),nodes=new Map();const node=()=>({addEventListener(){},classList:{add(){},remove(){}},textContent:'',style:{},open:false});const c=vm.createContext({console,Date,JSON,Math,Number,Object,String,Set,Array,Boolean,structuredClone,crypto:webcrypto,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},matchMedia:()=>({matches:false}),document:{querySelector(s){if(!nodes.has(s))nodes.set(s,node());return nodes.get(s)},querySelectorAll:()=>[],addEventListener(){}},window:{addEventListener(){}},performance:{now:()=>10000},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},fetch:(url,options)=>api(user,options)});for(const f of ['data','motion','poses','guides','score','logging','audio/manifest','voice','sync','app'])vm.runInContext(fs.readFileSync('dist/'+f+'.js','utf8').replace(/render\(\);\s*if\(typeof initializeSync[\s\S]*$/,''),c);vm.runInContext("render=()=>{};syncBaseline=flattenState(state)",c);return code=>vm.runInContext(code,c)}
const a=client('alice'),b=client('alice'),other=client('bob');await a('syncNow()');await b('syncNow()');
assert.equal(a('syncLabel'),'Synced across devices');
const makeLog=(uid)=>`({uid:'${uid}',id:'march',name:'March',category:'Cardio',muscles:['Legs'],benefits:['Aerobic fitness'],day:dateKey(),at:new Date().toISOString(),seconds:60,effort:4,vigorous:0,notes:'',mode:'Regular'})`;
a(`state.logs.push(${makeLog('activity-a')});save()`);b(`state.logs.push(${makeLog('activity-b')});save()`);
await a('syncNow()');await b('syncNow()');await a('syncNow()');assert.equal(a('state.logs.length'),2);assert.equal(b('state.logs.length'),2);
a("state.logs=state.logs.filter(l=>l.uid!=='activity-a');save()");await a('syncNow()');b('state.settings.daily=5;save()');await b('syncNow()');await a('syncNow()');assert.equal(b('state.logs.length'),1);assert.equal(a('state.settings.daily'),5);
// Deleting through the app removes the entry everywhere, and a device that
// still has the old copy doesn't bring it back on its next sync.
a(`state.logs.push(${makeLog('activity-del')});save()`);await a('syncNow()');await b('syncNow()');assert.equal(b("state.logs.some(l=>l.uid==='activity-del')"),true);
b("deleteLog('activity-del')");await b('syncNow()');await a('syncNow()');assert.equal(a("state.logs.some(l=>l.uid==='activity-del')"),false,'deletion reaches the other device');
await a('syncNow()');await b('syncNow()');assert.equal(b("state.logs.some(l=>l.uid==='activity-del')"),false,'deleted entry is not revived');
const fresh=client('alice');await fresh('syncNow()');assert.equal(fresh("state.logs.some(l=>l.uid==='activity-del')"),false,'a newly signed-in device never sees it');
// Changing the menu in place right after a sync (as Add to menu does) still syncs and isn't reverted.
await a('syncNow()');a("state.routine.push('calf');save()");await a('syncNow()');await a('syncNow()');assert.equal(a("state.routine.includes('calf')"),true,'menu change survives the next sync');await b('syncNow()');assert.equal(b("state.routine.includes('calf')"),true,'menu change reaches the other device');
a("add('plank')");await a('syncNow()');await a('syncNow()');await b('syncNow()');assert.equal(a("state.routine.includes('plank')")+'/'+b("state.routine.includes('plank')"),'true/true','Add to menu from the library syncs');
// Editing a logged activity on one device updates it on the other.
a("updateLog('activity-b',{effort:8,seconds:120,notes:'edited'})");await a('syncNow()');await b('syncNow()');assert.equal(b("JSON.stringify((({effort,seconds,notes})=>({effort,seconds,notes}))(state.logs.find(x=>x.uid==='activity-b')))"),'{"effort":8,"seconds":120,"notes":"edited"}');
await other('syncNow()');assert.equal(other('state.logs.length'),0);assert.equal(other('state.settings.daily'),4);
a("state.readiness[dateKey()]={energy:'Low',sore:'wrist',notes:'test note'};state.routine=['step'];save()");await a('syncNow()');await b('syncNow()');assert.equal(b('ready().notes'),'test note');assert.equal(b('state.routine[0]'),'step');
const before=a('state.routine.join()');const first=a('recommended().id');a(`skippedSuggestions.add('${first}')`);assert.notEqual(a('recommended().id'),first);assert.equal(a('state.routine.join()'),before);
// A newly connected browser must not revive a cloud tombstone with legacy data.
const legacy=client('alice');legacy(`state.logs.push(${makeLog('activity-a')});syncBaseline=flattenState(state)`);await legacy('syncNow()');assert.equal(legacy("state.logs.some(l=>l.uid==='activity-a')"),false);
assert.equal(a("EXERCISES.every(e=>FORM_STEPS[e.id]?.length===3)"),true);
console.log('Sync integration passed: two devices, concurrent additions, deletion tombstones, account isolation, settings/menu/readiness, legacy migration, menu changes, activity edits and deletions, skip and 70 form guides.');
const {makePagesToken,readPagesToken,pagesConnect}=await import('./worker/pages-auth.mjs');
const testSecret='test-signing-key-is-not-a-production-credential';
const token=await makePagesToken('alice',testSecret);
assert.equal(await readPagesToken(token,testSecret),'alice');
assert.equal(await readPagesToken(token+'x',testSecret),null);
assert.equal(await readPagesToken(token,testSecret,Date.now()+31*86400e3),null);
const cross=await syncAPI(new Request('https://movement.test/api/sync',{headers:{Origin:'https://pandaguin.github.io',Authorization:'Bearer '+token}}),{...env,PAGES_SYNC_SIGNING_KEY:testSecret});
assert.equal(cross.status,200);assert.equal(cross.headers.get('Access-Control-Allow-Origin'),'https://pandaguin.github.io');assert.equal((await cross.json()).user,'alice');
const noToken=await syncAPI(new Request('https://movement.test/api/sync',{headers:{Origin:'https://pandaguin.github.io','oai-authenticated-user-id':'alice'}}),env);assert.equal(noToken.status,401);
const login=await pagesConnect(new Request('https://movement.test/connect?state='+'a'.repeat(64)),{});assert.equal(login.status,302);assert.equal(new URL(login.headers.get('Location')).pathname,'/signin-with-chatgpt');
const connected=await pagesConnect(new Request('https://movement.test/connect?state='+'a'.repeat(64),{headers:{'oai-authenticated-user-id':'alice'}}),{PAGES_SYNC_SIGNING_KEY:testSecret});assert.equal(connected.status,302);assert.equal(new URL(connected.headers.get('Location')).origin,'https://pandaguin.github.io');assert.equal(new URL(connected.headers.get('Location')).pathname,'/movement/');
console.log('GitHub Pages auth tests passed: signatures, expiry, CORS, identity, required bearer and native sign-in redirect.');
