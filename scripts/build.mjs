import fs from 'node:fs';
const files=['index.html','style.css','data.js','motion.js','guides.js','sync.js','pages-client.js','config.js','app.js','icon.svg'];
const types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',svg:'image/svg+xml'};
const assets=Object.fromEntries(files.map(name=>['/'+name,{body:fs.readFileSync('dist/'+name,'utf8'),type:types[name.split('.').pop()]}]));
const api=fs.readFileSync('worker/pages-auth.mjs','utf8').replaceAll('export async function','async function').replaceAll('export function','function')+'\n'+fs.readFileSync('worker/api.mjs','utf8').replace(/^import[^\n]+\n/,'').replaceAll('export async function','async function');
fs.mkdirSync('dist/server',{recursive:true});fs.mkdirSync('dist/.openai',{recursive:true});
fs.writeFileSync('dist/server/index.js',api+'\nconst ASSETS='+JSON.stringify(assets)+';\nexport default {async fetch(request,env){try{const p=new URL(request.url).pathname;if(p==="/connect")return await pagesConnect(request,env);if(p==="/api/sync")return await syncAPI(request,env);if(request.method!=="GET"&&request.method!=="HEAD")return new Response("Method not allowed",{status:405});const file=ASSETS[p==="/"?"/index.html":p];if(!file)return new Response("Not found",{status:404});return new Response(request.method==="HEAD"?null:file.body,{headers:{"Content-Type":file.type,"Cache-Control":"no-cache","X-Content-Type-Options":"nosniff","Referrer-Policy":"strict-origin-when-cross-origin"}})}catch(error){return Response.json({error:"Sync is temporarily unavailable. Your changes remain on this device."},{status:503})}}};');
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
console.log('Worker built with '+files.length+' assets and account-scoped sync API.');
