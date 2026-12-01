import fs from 'node:fs';
import {createHash} from 'node:crypto';
fs.mkdirSync('docs',{recursive:true});
for(const file of ['index.html','style.css','data.js','motion.js','poses.js','guides.js','score.js','logging.js','voice.js','sync.js','pages-client.js','app.js','icon.svg'])fs.copyFileSync('dist/'+file,'docs/'+file);
// Recorded voice clips (samples are only for choosing a voice, so they stay out).
fs.rmSync('docs/audio',{recursive:true,force:true});fs.mkdirSync('docs/audio',{recursive:true});
for(const f of fs.readdirSync('dist/audio'))if(/\.(mp3|js)$/.test(f))fs.copyFileSync('dist/audio/'+f,'docs/audio/'+f);
fs.writeFileSync('docs/config.js',"window.MOVEMENT_CONFIG={apiBase:'https://movement-snacks-cezar.nunthewiser.chatgpt.site'};\n");
fs.writeFileSync('docs/.nojekyll','');
// Stamp every script, stylesheet and icon with a hash of its contents so browsers
// (especially iPhone Safari) never mix freshly deployed files with cached old ones.
const version=file=>createHash('sha256').update(fs.readFileSync('docs/'+file)).digest('hex').slice(0,10);
const html=fs.readFileSync('docs/index.html','utf8').replace(/(src|href)="([\w./-]+\.(?:js|css|svg))"/g,(m,attr,file)=>fs.existsSync('docs/'+file)?`${attr}="${file}?v=${version(file)}"`:m);
fs.writeFileSync('docs/index.html',html);
console.log('GitHub Pages frontend built in docs/. Sync uses the authenticated backend.');
