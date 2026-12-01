const syncRequest=(path,options={})=>typeof pagesFetch==='function'?pagesFetch(path,options):fetch(path,options);
/* Record-level sync with persistent outbox and tombstones. */
const SYNC_KEY='movement-sync-v2';let syncMeta;try{syncMeta=JSON.parse(localStorage.getItem(SYNC_KEY)||'null')}catch{}
if(!syncMeta||!syncMeta.records||!syncMeta.outbox)syncMeta={records:{},outbox:{},initialized:false,device:crypto.randomUUID(),clock:0};
let syncBusy=false,syncScheduled=null,syncLabel='Connecting…',syncBaseline=null;
function flattenState(s){const x={};for(const l of s.logs)x['log:'+l.uid]=l;for(const e of s.custom)x['custom:'+e.id]=e;for(const [d,r]of Object.entries(s.readiness))x['readiness:'+d]=r;for(const[k,v]of Object.entries(s.settings))x['setting:'+k]=v;x['routine:menu']=s.routine;return structuredClone(x)} // a copy: the sync snapshot must never share objects with live state, or in-place changes (menu push, edits) go unnoticed
function syncPersist(){try{localStorage.setItem(SYNC_KEY,JSON.stringify(syncMeta))}catch{syncStatus('Backup needed · storage full')}}
function syncStatus(label){syncLabel=label;document.querySelectorAll('.signin-link').forEach(e=>e.hidden=label==='Synced across devices'||label==='Saving…');document.querySelectorAll('.sync-badge').forEach(e=>{e.textContent=label;e.title='Changes sync automatically when this app is open and connected.'})}
function stamp(){syncMeta.clock=Math.max(Date.now(),syncMeta.clock+1);return String(syncMeta.clock).padStart(16,'0')+'-'+syncMeta.device}
function trackSyncChanges(){const current=flattenState(state);if(!syncBaseline)syncBaseline={};for(const key of new Set([...Object.keys(current),...Object.keys(syncBaseline)])){if(JSON.stringify(current[key])!==JSON.stringify(syncBaseline[key])){const r={key,stamp:stamp(),value:current[key]??null};syncMeta.records[key]=r;syncMeta.outbox[key]=r}}syncBaseline=structuredClone(current);syncPersist();syncStatus('Saving…');clearTimeout(syncScheduled);syncScheduled=setTimeout(syncNow,400)}
function applySyncRecords(){const flat=Object.fromEntries(Object.values(syncMeta.records).filter(r=>r.value!==null).map(r=>[r.key,r.value]));const result={logs:[],custom:[],readiness:{},settings:{...defaults.settings},routine:[...defaults.routine]};for(const[k,v]of Object.entries(flat)){if(k.startsWith('log:'))result.logs.push(v);else if(k.startsWith('custom:'))result.custom.push(v);else if(k.startsWith('readiness:'))result.readiness[k.slice(10)]=v;else if(k.startsWith('setting:'))result.settings[k.slice(8)]=v;else if(k==='routine:menu')result.routine=v}
 result.logs.sort((a,b)=>a.at.localeCompare(b.at));
 // A cross-device menu may briefly arrive before its custom exercise.
 result.routine=result.routine.filter(id=>[...EXERCISES,...result.custom].some(e=>e.id===id));
 if(!validBackup({version:1,...result})){syncStatus('Sync data needs attention');return false}
 const changed=JSON.stringify(state)!==JSON.stringify(result);state=result;syncBaseline=flattenState(state);try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}if(changed&&!session&&!document.querySelector('#modal')?.open&&view!=='settings')render();return true}
function receiveRecords(records){for(const r of records){if(!r||typeof r.key!=='string'||typeof r.stamp!=='string')continue;syncMeta.clock=Math.max(syncMeta.clock,Number(r.stamp.split('-')[0])||0);const old=syncMeta.records[r.key];if(!old||r.stamp>old.stamp)syncMeta.records[r.key]=r;const queued=syncMeta.outbox[r.key];if(queued&&r.stamp>=queued.stamp)delete syncMeta.outbox[r.key]}}
async function syncNow(){if(syncBusy)return;syncBusy=true;try{const pull=await syncRequest('/api/sync',{cache:'no-store'});if(pull.status===401){switchSyncAccount(null);syncStatus('Sign in to sync');return}if(!pull.ok)throw Error();const remote=await pull.json();if(!Array.isArray(remote.records))throw Error();switchSyncAccount(remote.user);receiveRecords(remote.records);
 if(!syncMeta.initialized){const remoteKeys=new Set(remote.records.map(r=>r.key));for(const[key,value]of Object.entries(flattenState(state))){if(!remoteKeys.has(key)&&!syncMeta.records[key]){const r={key,value,stamp:stamp()};syncMeta.records[key]=r;syncMeta.outbox[key]=r}}syncMeta.initialized=true}
 const queued=Object.values(syncMeta.outbox);for(let i=0;i<queued.length;i+=100){const response=await syncRequest('/api/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({records:queued.slice(i,i+100)})});if(!response.ok)throw Error();const payload=await response.json();receiveRecords(payload.records)}
 if(applySyncRecords())syncStatus(Object.keys(syncMeta.outbox).length?'Saving…':'Synced across devices');syncPersist();
 }catch{syncStatus('Offline · saved on this device');syncPersist()}finally{syncBusy=false;if(Object.keys(syncMeta.outbox).length&&syncLabel==='Saving…')setTimeout(syncNow,500)}}
function initializeSync(){syncBaseline=flattenState(state);if(syncMeta.initialized&&Object.keys(syncMeta.records).length)applySyncRecords();syncStatus('Connecting…');syncNow();setInterval(()=>{if(!document.hidden&&!session)syncNow()},15000);window.addEventListener('online',syncNow);document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncNow()})}

function switchSyncAccount(user){
 if(!user&&!syncMeta.user)return;
 if(user===syncMeta.user)return;
 const previous=syncMeta.user;
 if(previous){try{localStorage.setItem('movement-account-cache:'+previous,JSON.stringify({state,meta:syncMeta}))}catch{}}
 if(previous||syncMeta.signedOut){
  let cached=null;try{cached=user?JSON.parse(localStorage.getItem('movement-account-cache:'+user)||'null'):null}catch{}
  state=cached?.state||structuredClone(defaults);
  syncMeta=cached?.meta||{records:{},outbox:{},initialized:false,device:crypto.randomUUID(),clock:0};
 }
 syncMeta.user=user;syncMeta.signedOut=!user;syncBaseline=flattenState(state);syncPersist();
 try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}
 if(!session&&!document.querySelector('#modal')?.open)render();
}
