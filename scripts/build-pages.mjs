import fs from 'node:fs';
fs.mkdirSync('docs',{recursive:true});
for(const file of ['index.html','style.css','data.js','motion.js','poses.js','guides.js','score.js','logging.js','sync.js','pages-client.js','app.js','icon.svg'])fs.copyFileSync('dist/'+file,'docs/'+file);
fs.writeFileSync('docs/config.js',"window.MOVEMENT_CONFIG={apiBase:'https://movement-snacks-cezar.nunthewiser.chatgpt.site'};\n");
fs.writeFileSync('docs/.nojekyll','');
console.log('GitHub Pages frontend built in docs/. Sync uses the authenticated backend.');
