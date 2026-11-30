// GitHub Pages uses the existing Sites sign-in and an account-scoped API credential.
const pagesConfig=window.MOVEMENT_CONFIG||{apiBase:''};
if(pagesConfig.apiBase){
 const hash=new URLSearchParams(location.hash.slice(1));
 if(hash.has('sync_token')){
  const expected=sessionStorage.getItem('movement-connect-state');
  const received=hash.get('sync_state'),token=hash.get('sync_token');
  if(expected&&received===expected&&/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token||''))localStorage.setItem('movement-api-token',token);
  sessionStorage.removeItem('movement-connect-state');
  history.replaceState(null,'',location.pathname+location.search);
 }
}
function connectPages(){const bytes=crypto.getRandomValues(new Uint8Array(32)),state=Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');sessionStorage.setItem('movement-connect-state',state);location.assign(pagesConfig.apiBase+'/connect?state='+state)}
async function pagesFetch(path,options={}){if(!pagesConfig.apiBase)return fetch(path,options);const token=localStorage.getItem('movement-api-token');const response=await fetch(pagesConfig.apiBase+path,{...options,credentials:'omit',headers:{...options.headers,...(token?{Authorization:'Bearer '+token}:{})}});if(response.status===401&&token)localStorage.removeItem('movement-api-token');return response}
