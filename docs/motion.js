// Purpose-built schematic movement loops. Coordinates describe head, neck,
// elbows, hands, pelvis, knees and feet; they are not motion-capture footage.
function poses(motion='march'){
const base=[[100,37],[100,62],[76,88],[124,88],[72,112],[128,112],[100,115],[86,149],[114,149],[82,184],[118,184]];
let a=base.map(p=>[...p]),b=base.map(p=>[...p]);const set=(p,o)=>Object.entries(o).forEach(([i,v])=>p[i]=v);
let prop='';
const chair=()=>{prop='<path d="M55 90v49h76m-67 0v47m58-47v47" stroke="#617191" stroke-width="5" fill="none"/>'};
const seated=()=>{chair();set(a,{0:[95,42],1:[95,67],2:[77,95],3:[111,95],4:[88,117],5:[117,117],6:[93,130],7:[121,136],8:[121,141],9:[123,184],10:[133,184]});b=a.map(p=>[...p])};
switch(motion){
case 'march':case 'walk':set(a,{2:[72,83],4:[68,65],3:[126,87],5:[139,105],7:[72,132],9:[81,158]});set(b,{2:[74,88],4:[60,109],3:[127,82],5:[138,65],8:[128,131],10:[122,158]});break;
case 'side':case 'jack':set(a,{9:[72,184],10:[144,184],8:[130,149],3:[143,79],5:[161,motion==='jack'?46:86],2:[61,79],4:[43,motion==='jack'?46:86]});set(b,{9:[56,184],7:[72,150],10:[126,184]});break;
case 'heel':set(a,{7:[72,148],9:[52,178]});set(b,{8:[128,148],10:[148,178]});break;
case 'punch':set(a,{2:[63,71],4:[34,69],3:[117,88],5:[99,76]});set(b,{2:[83,88],4:[101,76],3:[137,71],5:[166,69]});break;
case 'stairs':prop='<path d="M30 187h65v-27h55v-27h37" fill="none" stroke="#617191" stroke-width="5"/>';set(a,{8:[139,123],10:[139,157]});b=a.map(([x,y])=>[x+5,y-24]);set(b,{7:[91,125],9:[91,158],8:[150,106],10:[165,132]});break;
case 'squat':chair();set(b,{0:[114,61],1:[111,87],2:[135,92],3:[139,93],4:[161,87],5:[164,89],6:[90,137],7:[122,149],8:[127,149],9:[116,184],10:[129,184]});break;
case 'calf':b=b.map(([x,y],i)=>[x,y-(i<9?10:0)]);break;
case 'toe':set(b,{9:[78,176],10:[122,176]});break;
case 'push':prop='<path d="M160 20v166" stroke="#617191" stroke-width="5"/>';set(a,{0:[115,36],1:[113,62],2:[138,69],3:[137,72],4:[157,62],5:[157,65],6:[99,116]});set(b,{0:[142,39],1:[137,65],2:[133,88],3:[136,89],4:[157,62],5:[157,65],6:[115,119]});break;
case 'hinge':set(b,{0:[151,89],1:[132,96],2:[136,119],3:[141,119],4:[140,141],5:[146,142],6:[87,124],7:[95,149],8:[118,150]});break;
case 'abduct':set(b,{8:[138,142],10:[163,163]});break;
case 'curl':set(a,{0:[101,37],9:[93,184]});set(b,{8:[120,147],10:[144,125]});break;
case 'seatedleg':seated();set(b,{8:[128,140],10:[169,147]});break;
case 'seatedmarch':seated();set(a,{7:[120,123],9:[130,159]});set(b,{8:[123,120],10:[139,156]});break;
case 'bridge':set(a,{0:[35,169],1:[59,173],2:[70,181],3:[75,184],4:[95,186],5:[107,186],6:[108,178],7:[136,143],8:[141,148],9:[163,185],10:[173,185]});b=a.map(p=>[...p]);set(b,{6:[108,145],7:[141,136],8:[144,140]});break;
case 'supine':set(a,{0:[34,166],1:[59,173],2:[76,181],3:[79,183],4:[103,185],5:[108,188],6:[111,178],7:[139,146],8:[147,177],9:[163,185],10:[185,185]});b=a.map(p=>[...p]);set(b,{7:[148,177],8:[139,146],9:[187,185],10:[164,185]});break;
case 'row':set(a,{2:[65,72],3:[135,72],4:[50,82],5:[150,82]});set(b,{2:[79,88],3:[121,88],4:[92,76],5:[108,76]});break;
case 'biceps':set(b,{4:[82,63],5:[118,63]});break;
case 'shoulder':set(b,{1:[100,56],2:[76,78],3:[124,78],4:[72,102],5:[128,102]});break;
case 'neck':set(a,{0:[94,37]});set(b,{0:[106,37]});break;
case 'nod':set(b,{0:[103,44]});break;
case 'open':set(a,{2:[85,79],3:[115,79],4:[96,85],5:[104,85]});set(b,{2:[61,74],3:[139,74],4:[36,76],5:[164,76]});break;
case 'twist':seated();set(a,{2:[68,89],4:[75,110],3:[105,86],5:[94,107],0:[87,42]});set(b,{2:[89,86],4:[106,107],3:[125,89],5:[131,110],0:[102,42]});break;
case 'ankle':seated();set(a,{10:[147,167]});set(b,{10:[156,173]});break;
case 'wrist':case 'hands':set(a,{2:[76,87],3:[124,87],4:[73,62],5:[127,62]});b=a.map(p=>[...p]);set(b,{4:[64,67],5:[136,67]});break;
case 'reach':set(a,{2:[76,45],4:[88,14]});set(b,{3:[124,45],5:[112,14]});break;
case 'tilt':seated();set(b,{6:[101,132],1:[92,67],0:[92,42]});break;
case 'balance':set(a,{8:[121,143],10:[125,158]});b=a.map(p=>[...p]);set(b,{2:[69,88],4:[58,108]});break;
case 'tandem':set(a,{7:[98,149],8:[104,151],9:[101,181],10:[109,187]});b=a.map(p=>[...p]);set(b,{2:[66,80],3:[134,80],4:[46,93],5:[154,93]});break;
case 'shift':set(a,{0:[86,37],1:[86,62],6:[86,115],9:[65,184],10:[135,184]});set(b,{0:[114,37],1:[114,62],6:[114,115],9:[65,184],10:[135,184]});break;
case 'linewalk':set(a,{7:[94,149],8:[106,149],9:[95,178],10:[105,187]});set(b,{7:[106,149],8:[94,149],9:[105,187],10:[95,178]});break;
case 'breathe':seated();set(b,{1:[95,64],2:[75,92],3:[113,92]});break;
}
return {a,b,prop};
}
// Static technical diagrams: closed contours, visible joints, torso and feet.
function humanSVG(p,prop='',category='Mobility',label='Posture illustration',motion=''){
 const color=CATEGORIES[category]||'#c6a2dd',outline='#293b50';
 const path=(d,fill,stroke=outline)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>`;
 const limb=(i,j,r1,r2,fill)=>{const [x,y]=p[i],[u,v]=p[j],len=Math.hypot(u-x,v-y)||1,nx=-(v-y)/len,ny=(u-x)/len;return path(`M${x+nx*r1} ${y+ny*r1} Q${(x+u)/2+nx*(r1+r2)*.58} ${(y+v)/2+ny*(r1+r2)*.58} ${u+nx*r2} ${v+ny*r2} Q${u+(u-x)/len*r2} ${v+(v-y)/len*r2} ${u-nx*r2} ${v-ny*r2} Q${(x+u)/2-nx*(r1+r2)*.58} ${(y+v)/2-ny*(r1+r2)*.58} ${x-nx*r1} ${y-ny*r1} Z`,fill)};
 const side=['squat','hinge','push','curl','bridge','supine','seatedleg','seatedmarch','tilt','breathe','stairs','linewalk'].includes(motion);
 const [sx,sy]=p[1],[hx,hy]=p[6],l=Math.hypot(hx-sx,hy-sy)||1,nx=(hy-sy)/l,ny=-(hx-sx)/l,w=side?11:18,hip=side?12:15;
 let body=path(`M${sx-nx*w} ${sy-ny*w} Q${sx-nx*(w+3)+(hx-sx)*.45} ${sy-ny*(w+3)+(hy-sy)*.45} ${hx-nx*hip} ${hy-ny*hip} Q${hx} ${hy+9} ${hx+nx*hip} ${hy+ny*hip} Q${sx+nx*(w+3)+(hx-sx)*.45} ${sy+ny*(w+3)+(hy-sy)*.45} ${sx+nx*w} ${sy+ny*w} Q${sx} ${sy-7} ${sx-nx*w} ${sy-ny*w} Z`,color);
 const leg=(k,f,fill)=>limb(6,k,10,7,fill)+limb(k,f,7,4,fill)+path(`M${p[f][0]-4} ${p[f][1]-3} q-2 6 2 7 h${side?17:10} q4-1 1-4 l-10-5 Z`,fill);
 const arm=(el,hand,fill)=>limb(1,el,7,4.5,fill)+limb(el,hand,4.5,3,fill)+`<ellipse cx="${p[hand][0]}" cy="${p[hand][1]+2}" rx="3.6" ry="6" fill="${fill}" stroke="${outline}" stroke-width="1"/>`;
 const [x,y]=p[0],skin='#e9c6aa';
 const head=limb(0,1,5,6,skin)+path(`M${x-8} ${y-10} Q${x-12} ${y-3} ${x-8} ${y+7} Q${x-3} ${y+14} ${x+5} ${y+9} L${x+9} ${y+4} ${side?`L${x+13} ${y+1} L${x+9} ${y-3}`:''} Q${x+10} ${y-14} ${x-2} ${y-14} Q${x-7} ${y-14} ${x-8} ${y-10} Z`,skin)+path(`M${x-9} ${y} Q${x-15} ${y-15} ${x-2} ${y-16} Q${x+9} ${y-17} ${x+10} ${y-8} L${x+2} ${y-10} ${x-6} ${y-5} ${x-7} ${y+1} Z`,'#3b3e48')+`<circle cx="${x+(side?7:4)}" cy="${y-1}" r=".8" fill="#3b3e48"/>`;
 return `<svg class="human-figure" viewBox="10 0 185 208" role="img" aria-label="${label}"><path d="M20 198h160" stroke="#c1c6c9" stroke-width="1"/>${prop}${leg(7,9,'#8a96a8')}${arm(2,4,'#c8a78e')}${leg(8,10,'#b2bccb')}${body}${head}${arm(3,5,skin)}</svg>`;
}
function diagram(motion='march',category='Cardio'){const {b,prop}=poses(motion);return humanSVG(b,prop,category,'Human body: '+motion,motion)}
function storyboard(e){const {a,b,prop}=poses(e.motion);let frames=[a,b,a];if(['march','walk','heel','punch','seatedmarch','reach'].includes(e.motion)){const neutral=poses('neutral').a;frames=[e.motion==='seatedmarch'?a:neutral,a,b]}
 return `<div class="posture-panels">${frames.map((p,i)=>`<figure>${humanSVG(p,prop,e.category,`${e.name}: position ${i+1}`,e.motion)}<figcaption><b>${i+1}</b> ${['Set up','Move with control','Return / alternate'][i]}</figcaption></figure>`).join('')}</div>`;
}
