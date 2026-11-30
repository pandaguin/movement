const PAGES_ORIGIN='https://pandaguin.github.io';
const PAGES_PATH='/movement/';
const enc=new TextEncoder();
const b64=bytes=>btoa(String.fromCharCode(...bytes)).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function signingKey(secret){return crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])}
export async function makePagesToken(user,secret,now=Date.now()){
 const payload=b64(enc.encode(JSON.stringify({sub:user,aud:PAGES_ORIGIN,exp:Math.floor(now/1000)+30*86400})));
 const signature=b64(new Uint8Array(await crypto.subtle.sign('HMAC',await signingKey(secret),enc.encode(payload))));
 return payload+'.'+signature;
}
export async function readPagesToken(token,secret,now=Date.now()){
 try{if(!secret||typeof token!=='string'||token.length>3000)return null;const parts=token.split('.');if(parts.length!==2)return null;const [payload,signature]=parts;if(!await crypto.subtle.verify('HMAC',await signingKey(secret),unb64(signature),enc.encode(payload)))return null;const data=JSON.parse(new TextDecoder().decode(unb64(payload)));return data.aud===PAGES_ORIGIN&&typeof data.sub==='string'&&data.sub.length<200&&Number.isFinite(data.exp)&&data.exp>now/1000?data.sub:null}catch{return null}
}
export async function pagesConnect(request,env){
 const url=new URL(request.url),state=url.searchParams.get('state');
 if(request.method!=='GET'||!state||!/^[a-f0-9]{64}$/.test(state))return new Response('Invalid connection request',{status:400});
 const user=request.headers.get('oai-authenticated-user-id');
 if(!user)return Response.redirect(url.origin+'/signin-with-chatgpt?return_to='+encodeURIComponent(url.pathname+url.search),302);
 if(!env.PAGES_SYNC_SIGNING_KEY)return new Response('Connection is temporarily unavailable',{status:503});
 const token=await makePagesToken(user,env.PAGES_SYNC_SIGNING_KEY);
 return new Response(null,{status:302,headers:{Location:PAGES_ORIGIN+PAGES_PATH+'#sync_token='+token+'&sync_state='+state,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
}
export async function syncIdentity(request,env){
 const origin=request.headers.get('origin'),siteOrigin=new URL(request.url).origin;
 if(origin&&origin!==siteOrigin&&origin!==PAGES_ORIGIN)return null;
 const token=(request.headers.get('authorization')||'').replace(/^Bearer /,'');
 if(origin===PAGES_ORIGIN||token)return readPagesToken(token,env.PAGES_SYNC_SIGNING_KEY);
 return request.headers.get('oai-authenticated-user-id');
}
export function corsResponse(request,response){
 if(request.headers.get('origin')!==PAGES_ORIGIN)return response;
 const headers=new Headers(response.headers);headers.set('Access-Control-Allow-Origin',PAGES_ORIGIN);headers.set('Vary','Origin');headers.set('Access-Control-Allow-Methods','GET, POST, OPTIONS');headers.set('Access-Control-Allow-Headers','Content-Type, Authorization');headers.set('Access-Control-Max-Age','600');return new Response(response.body,{status:response.status,headers});
}
