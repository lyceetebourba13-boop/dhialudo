const $=s=>document.querySelector(s);
const COLORS=['#ef4444','#22c55e','#eab308','#3b82f6','#a855f7','#f97316'],NAMES=['الأحمر','الأخضر','الأصفر','الأزرق','البنفسجي','البرتقالي'],DONE=82,FACES='⚀⚁⚂⚃⚄⚅';
// المراحل: [الخصوم، القطع، ذكاء الكمبيوتر، خانات خاصة]
const LEVELS=[[1,2,0,false],[1,2,.4,true],[1,4,.6,true],[2,2,.6,true],[2,4,.75,true],[3,4,.8,true],[4,4,.9,true],[5,4,1,true]];
let unlocked=1;try{unlocked=+localStorage.getItem('ludoLevel')||1}catch(e){}
let S,id=0;
const later=(f,t)=>{const my=id;setTimeout(()=>{if(my===id)f()},t)};
function menu(){id++;$('#game').hidden=true;$('#menu').hidden=false;$('#levels').innerHTML='';
LEVELS.forEach(([o,n],i)=>{const b=document.createElement('button');b.textContent=`${i<unlocked?'⭐':'🔒'} المرحلة ${i+1}: ${o} خصم، ${n} قطع`;b.disabled=i>=unlocked;b.onclick=()=>level(i);$('#levels').append(b)})}
function level(i){const [o,n,skill,special]=LEVELS[i];
const seats=o===1?[0,3]:o===2?[0,2,4]:[...Array(o+1).keys()];
play(seats.map((c,k)=>({c,ai:k>0,name:k?'كمبيوتر '+NAMES[c]:'أنت'})),n,skill,special,i)}
function names(){$('#names').innerHTML='';for(let i=0;i<+$('#count').value;i++){const x=document.createElement('input');x.placeholder='اسم اللاعب '+NAMES[i];x.style.borderColor=COLORS[i];x.maxLength=14;$('#names').append(x)}}
$('#count').onchange=names;
$('#start').onclick=()=>play([...$('#names').children].map((x,c)=>({c,ai:false,name:x.value.trim()||NAMES[c]})),+$('#pieces').value,0,$('#special').checked,null);
function play(players,n,skill,special,lv){id++;players.forEach(p=>p.t=Array(n).fill(-1));S={players,skill,special,lv,turn:0,die:0,sixes:0,moves:[],over:false};
$('#menu').hidden=true;$('#game').hidden=false;$('#title').textContent=lv===null?'👥 لعب مع الأصدقاء':'🤖 المرحلة '+(lv+1);$('#msg').textContent='';begin()}
const cur=()=>S.players[S.turn];
const cell=(p,rel)=>(p.c*13+rel)%78;
const safe=a=>a%13===0||a%13===8;
function begin(){S.die=0;S.moves=[];const p=cur();$('#turn').textContent='دور: '+p.name;$('#turn').style.color=COLORS[p.c];$('#dice').disabled=p.ai;draw();if(p.ai)later(roll,600)}
function next(){S.sixes=0;S.turn=(S.turn+1)%S.players.length;begin()}
function target(rel,d){if(rel<0)return d===6?0:null;return rel+d<=DONE?rel+d:null}
function roll(){if(S.die||S.over)return;const p=cur();S.die=1+Math.floor(Math.random()*6);$('#dice').disabled=true;$('#dice').textContent=FACES[S.die-1];
$('#dice').classList.remove('roll');void $('#dice').offsetWidth;$('#dice').classList.add('roll');
S.sixes=S.die===6?S.sixes+1:0;
if(S.sixes===3){$('#msg').textContent='ثلاث ستات متتالية، ضاع الدور!';return later(next,900)}
S.moves=p.t.map((rel,i)=>({i,from:rel,to:target(rel,S.die)})).filter(m=>m.to!==null&&m.from!==DONE);
if(!S.moves.length){$('#msg').textContent=`${p.name}: رمى ${S.die} ولا توجد حركة`;return later(()=>S.die===6?begin():next(),900)}
$('#msg').textContent=`${p.name}: رمى ${S.die}`;
if(p.ai)later(()=>move(pick()),700);else if(new Set(S.moves.map(m=>m.from)).size===1)later(()=>move(S.moves[0]),500);else draw()}
function enemies(a){return S.players.filter(q=>q!==cur()).flatMap(q=>q.t.map((r,i)=>({q,i,r}))).filter(e=>e.r>=0&&e.r<77&&cell(e.q,e.r)===a)}
function value(m){const p=cur();let v=m.to/10;if(m.to===DONE)v+=60;if(m.from<0)v+=30;
if(m.to<77){const a=cell(p,m.to);if(!safe(a)&&enemies(a).length)v+=50;if(safe(a))v+=15;
else S.players.forEach(q=>q!==p&&q.t.forEach(r=>{if(r>=0&&r<77){const gap=(a-cell(q,r)+78)%78;if(gap>0&&gap<=6)v-=20}}));
if(S.special&&a%13===4)v+=10;if(S.special&&a%13===10)v-=10}else v+=20;return v}
function pick(){return Math.random()<S.skill?S.moves.reduce((b,m)=>value(m)>value(b)?m:b):S.moves[Math.floor(Math.random()*S.moves.length)]}
function move(m){if(S.over||!S.die||!S.moves.includes(m))return;const p=cur();S.moves=[];let to=m.to,again=S.die===6,note='';
if(S.special&&to>0&&to<77){const a=cell(p,to);if(a%13===4){to=Math.min(76,to+3);note='🚀 قفزة!'}else if(a%13===10){to-=3;note='🕳️ فخ!'}}
p.t[m.i]=to;
if(to>=0&&to<77&&!safe(cell(p,to))){const hit=enemies(cell(p,to));if(hit.length){hit.forEach(e=>e.q.t[e.i]=-1);again=true;note='💥 ضربة!'}}
if(to===DONE){again=true;note='🎯 وصلت قطعة!'}
if(note)$('#msg').textContent=note;
if(p.t.every(r=>r===DONE))return win(p);
draw();later(()=>again?begin():next(),500)}
function win(p){S.over=true;draw();$('#turn').textContent='🏆 الفائز: '+p.name;let t='مبروك! 🎉';
if(S.lv!==null){if(p.ai)t='فاز الكمبيوتر، حاول مجدداً.';else{unlocked=Math.max(unlocked,Math.min(LEVELS.length,S.lv+2));try{localStorage.setItem('ludoLevel',unlocked)}catch(e){}t=S.lv+1<LEVELS.length?'فُتحت المرحلة التالية! 🔓':'أنهيت كل المراحل! 👑'}}
$('#msg').textContent=t;$('#dice').disabled=true}
const xy=(k,r)=>{const a=k/78*2*Math.PI-Math.PI/2;return[500+r*Math.cos(a),500+r*Math.sin(a)]};
const circle=([x,y],r,fill,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const text=([x,y],t,s=18,f='#fff')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" dominant-baseline="central" pointer-events="none">${t}</text>`;
function spot(p,rel,i){if(rel<0){const[x,y]=xy(p.c*13+2,455);return[x+(i%2?18:-18),y+(i>1?18:-18)]}
if(rel<77)return xy(cell(p,rel),390);const k=p.c*13+76;if(rel<DONE)return xy(k,390-(rel-76)*42);
const[x,y]=xy(k,100);return[x+(i%2?11:-11),y+(i>1?11:-11)]}
function draw(){let s=circle([500,500],70,'#1b2150','stroke="#22d3ee" stroke-width="5"')+text([500,500],'🏆',60);
for(let a=0;a<78;a++){const o=a%13,c=o===0?COLORS[a/13]:'#e2e8f0';s+=circle(xy(a,390),15,c);
if(o===8)s+=text(xy(a,390),'⭐');if(S.special&&o===4)s+=text(xy(a,390),'🚀');if(S.special&&o===10)s+=text(xy(a,390),'🕳️')}
S.players.forEach(p=>{for(let r=77;r<DONE;r++)s+=circle(spot(p,r,0),16,COLORS[p.c],'opacity=".5"');s+=circle(xy(p.c*13+2,455),43,'#ffffff14',`stroke="${COLORS[p.c]}" stroke-width="${p===cur()?9:3}"`)});
const seen={};
S.players.forEach((p,pi)=>p.t.forEach((rel,i)=>{let[x,y]=spot(p,rel,i);if(rel>=0&&rel<DONE){const key=Math.round(x)+','+Math.round(y),k=seen[key]=(seen[key]||0)+1;x+=(k-1)*9;y-=(k-1)*9}
const can=!p.ai&&pi===S.turn&&S.moves.some(m=>m.i===i);
s+=`<g ${can?`class="move" data-i="${i}"`:''}>`+(can?circle([x,y],30,'transparent')+circle([x,y],23,'none','class="ring"'):'')+circle([x,y],16,COLORS[p.c],'stroke="#0f172a" stroke-width="4"')+text([x,y],i+1,18)+'</g>'}));
$('#board').innerHTML=s;$('#choices').innerHTML='';
if(!cur().ai)S.moves.forEach(m=>{const b=document.createElement('button');b.textContent=m.from<0?`أخرج القطعة ${m.i+1}`:`حرّك القطعة ${m.i+1}`;b.onclick=()=>move(m);$('#choices').append(b)})}
$('#board').onclick=e=>{const g=e.target.closest('.move');if(g){const m=S.moves.find(m=>m.i===+g.dataset.i);if(m)move(m)}};
$('#dice').onclick=()=>{if(!cur().ai)roll()};$('#back').onclick=menu;
names();menu();