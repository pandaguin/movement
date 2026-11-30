import {syncIdentity,corsResponse} from './pages-auth.mjs';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function syncAPI(request,env){
 if(request.method==='OPTIONS')return corsResponse(request,new Response(null,{status:204}));
 return corsResponse(request,await syncData(request,env));
}
async function syncData(request,env){
 if(request.headers.get('origin')&&![new URL(request.url).origin,'https://pandaguin.github.io'].includes(request.headers.get('origin')))return json({error:'Origin not allowed.'},403);
 const user=await syncIdentity(request,env);
 if(!user)return json({error:'Sign in to sync your progress.'},401);
 if(!env.DB)return json({error:'Sync storage is not available.'},503);
 if(request.method==='POST'){
  const origin=request.headers.get('origin');
  if(origin&&origin!==new URL(request.url).origin&&origin!=='https://pandaguin.github.io')return json({error:'Origin not allowed.'},403);
  if(!(request.headers.get('content-type')||'').startsWith('application/json'))return json({error:'JSON required.'},415);
  const raw=await request.text();if(raw.length>1000000)return json({error:'Batch too large.'},413);
  let body;try{body=JSON.parse(raw)}catch{return json({error:'Invalid JSON.'},400)}
  if(!Array.isArray(body.records)||body.records.length>100)return json({error:'Invalid batch.'},400);
  if(body.records.some(r=>!r||typeof r.key!=='string'||! /^(log|custom|readiness|setting|routine):[a-zA-Z0-9_-]{1,100}$/.test(r.key)||typeof r.stamp!=='string'||!/^\d{16}-[a-zA-Z0-9-]{10,60}$/.test(r.stamp)||!('value'in r)||JSON.stringify(r.value).length>40000))return json({error:'Invalid record.'},400);
  // Independent records prevent concurrent devices from overwriting unrelated activity.
  const stmts=body.records.map(r=>env.DB.prepare('INSERT INTO movement_records (user_id,record_key,stamp,value_json) VALUES (?,?,?,?) ON CONFLICT(user_id,record_key) DO UPDATE SET stamp=excluded.stamp,value_json=excluded.value_json WHERE excluded.stamp > movement_records.stamp').bind(user,r.key,r.stamp,JSON.stringify(r.value)));
  if(stmts.length)await env.DB.batch(stmts);
 }else if(request.method!=='GET')return json({error:'Method not allowed.'},405);
 const {results}=await env.DB.prepare('SELECT record_key,stamp,value_json FROM movement_records WHERE user_id = ?').bind(user).all();
 return json({user,records:results.map(r=>({key:r.record_key,stamp:r.stamp,value:JSON.parse(r.value_json)}))});
}
