"use strict";
{
/* ================= EXIT TRAP — engine =================
   Built on what Level Devil's own level data showed:
   one trap tool (an invisible trigger tile fires pieces that slide in straight lines at constant speed),
   32-px tiles, 1-2 tile moves in ~0.2 s, triggers at commitment points, 5-stage doors. */
const W=1280,H=720,T=32,COLS=36,ROWS=19,X0=64,Y0=48;
const INK='#17100C',INK2='#2A1D16';
const SCREENS=[
 {a:'#FFC45C',b:'#F59A36',c:'#D9712A',hi:'#FFE7A8',rim:'#FFB25A',far:'rgba(23,16,12,.15)'},   // door 1 amber
 {a:'#9FD8E8',b:'#5FB0C8',c:'#3D7F9C',hi:'#E6F7FC',rim:'#B8ECFA',far:'rgba(23,16,12,.15)'},   // door 2 dawn blue
 {a:'#F2A7B8',b:'#D9708C',c:'#A84866',hi:'#FFE3EA',rim:'#FFC3D2',far:'rgba(23,16,12,.15)'},   // door 3 rose
 {a:'#B9D98C',b:'#86B95E',c:'#5A8C3E',hi:'#EEF8DC',rim:'#D3F0A8',far:'rgba(23,16,12,.15)'}];
let SCR=SCREENS[0];
const cv=document.getElementById('c'),ctx=cv.getContext('2d');let S=1;
const FONTS=[['Bungee','bungee/files/bungee-latin-400-normal.woff2'],['Rubik','rubik/files/rubik-latin-800-normal.woff2']];
const fontLoad=Promise.race([Promise.all(FONTS.map(([n,u])=>{const f=new FontFace(n,`url(https://cdn.jsdelivr.net/npm/@fontsource/${u})`);document.fonts.add(f);return f.load().catch(()=>0)})),new Promise(r=>setTimeout(r,2500))]);
function measure(c,s,size,font){c.font=`${size}px ${font}, Arial, sans-serif`;return c.measureText(s).width}
function txt(c,s,x,y,size,font,col,align='left'){c.font=`${size}px ${font}, Arial, sans-serif`;c.fillStyle=col;c.textAlign=align;c.textBaseline='alphabetic';c.fillText(s,x,y)}
const ease3=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

/* ---------- audio ---------- */
let AC=null,MG;
function audioInit(){if(AC){if(AC.state==='suspended')AC.resume();return}try{AC=new (window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.gain.value=G.muted?0:.5;MG.connect(AC.destination)}catch(e){}musOn=SAVE.music!==false;musicStart()}

/* ---------- music: an original, bouncy little loop, synthesized on the fly (M toggles it) ---------- */
let MUS=null,musNext=0,musStep=0,musOn=true;
const NOTE=n=>440*Math.pow(2,(n-69)/12);
// 8 bars of eighth notes, A minor: Am F C G | Am F G E. 0 = rest.
const LEAD=[69,72,76,72,69,64,69,71, 72,69,65,69,72,77,76,72, 76,79,76,72,67,72,76,79, 74,71,67,71,74,76,74,71,
            69,72,76,72,81,79,76,72, 77,76,72,69,72,74,76,77, 79,77,74,71,67,71,74,79, 76,75,76,71,68,71,76,0];
const BASS=[45,45,41,41,48,48,43,43, 45,45,41,41,43,43,40,40];
function musicTick(){if(!AC||!MUS)return;const sp=60/138/2;   // 138 bpm, eighth notes
 while(musNext<AC.currentTime+.25){const t=musNext,s=musStep%64;
  const n=LEAD[s];if(n)mnote(NOTE(n),t,sp*.85,'square',.045);
  if(s%4===0){const b=BASS[(s/4|0)%16];mnote(NOTE(b),t,sp*1.8,'triangle',.16);mnote(NOTE(b-12),t,sp*1.6,'triangle',.08)}
  if(s%4===0)mkick(t);if(s%2===1)mhat(t);if(s%8===4)msnare(t);
  musNext+=sp;musStep++}}
function mnote(f,t0,d,type,v){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.008);g.gain.exponentialRampToValueAtTime(.0008,t0+d);o.connect(g);g.connect(MUS);o.start(t0);o.stop(t0+d+.03)}
function mkick(t0){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(140,t0);o.frequency.exponentialRampToValueAtTime(45,t0+.12);g.gain.setValueAtTime(.35,t0);g.gain.exponentialRampToValueAtTime(.001,t0+.14);o.connect(g);g.connect(MUS);o.start(t0);o.stop(t0+.16)}
function mnoise(t0,d,v,f){const n=AC.sampleRate*d|0,b=AC.createBuffer(1,n,AC.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;const s=AC.createBufferSource();s.buffer=b;const fl=AC.createBiquadFilter();fl.type='highpass';fl.frequency.value=f;const g=AC.createGain();g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.001,t0+d);s.connect(fl);fl.connect(g);g.connect(MUS);s.start(t0)}
function mhat(t0){mnoise(t0,.03,.05,7000)}
function msnare(t0){mnoise(t0,.09,.09,1800)}
function musicStart(){return;if(!AC||MUS||!musOn)return;MUS=AC.createGain();MUS.gain.value=1.1;MUS.connect(MG);musNext=AC.currentTime+.1;musStep=0}
function musicStop(){if(MUS){const m=MUS;MUS=null;try{m.gain.setTargetAtTime(0,AC.currentTime,.05);setTimeout(()=>m.disconnect(),400)}catch(e){}}}
setInterval(musicTick,60);
function buzz(ms){try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}
function tone(f,t0,d,type='sine',v=.25,f2){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+d);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.01);g.gain.exponentialRampToValueAtTime(.001,t0+d);o.connect(g);g.connect(MG);o.start(t0);o.stop(t0+d+.05)}
function noise(t0,d,v=.3,f0=800,f1,type='lowpass'){if(!AC)return;const n=AC.sampleRate*d|0,b=AC.createBuffer(1,n,AC.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;const s=AC.createBufferSource();s.buffer=b;const f=AC.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(f0,t0);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t0+d);const g=AC.createGain();g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.001,t0+d);s.connect(f);f.connect(g);g.connect(MG);s.start(t0)}
const SFX={
 jump(){if(!AC)return;const t=AC.currentTime;tone(300,t,.11,'square',.07,720)},
 land(){if(!AC)return;const t=AC.currentTime;tone(150,t,.07,'sine',.22,55);noise(t,.04,.06,700)},
 step(){if(!AC)return;const t=AC.currentTime;noise(t,.025,.035,3200,0,'highpass')},
 rise(){if(!AC)return;const t=AC.currentTime;tone(90,t,.22,'sawtooth',.08,180);noise(t,.18,.12,400,900,'bandpass')},
 drop(){if(!AC)return;const t=AC.currentTime;noise(t,.3,.22,1800,200,'bandpass');tone(220,t,.28,'triangle',.08,60)},
 rumble(){if(!AC)return;const t=AC.currentTime;noise(t,.35,.2,300,120);tone(55,t,.3,'sine',.25,45)},
 die(){if(!AC)return;const t=AC.currentTime;tone(392,t,.16,'square',.09,370);tone(330,t+.17,.16,'square',.09,310);tone(262,t+.34,.42,'square',.09,180);noise(t,.1,.22,1400,0,'highpass')},
 spawn(){if(!AC)return;const t=AC.currentTime;tone(520,t,.08,'square',.06,1040)},
 zip(){if(!AC)return;const t=AC.currentTime;tone(1500,t,.14,'square',.05,300);noise(t,.12,.08,4000,800,'bandpass')},
 door(){if(!AC)return;const t=AC.currentTime;[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.07,.16,'square',.06));tone(1047,t+.3,.35,'triangle',.12)},
buzz(){if(!AC)return;const t=AC.currentTime;tone(60,t,.18,'sawtooth',.06);noise(t,.08,.08,2400,0,'highpass')},cueWarn(){if(!AC)return;const t=AC.currentTime;tone(1320,t,.07,'square',.08);tone(1320,t+.14,.07,'square',.08)},cueRed(){if(!AC)return;const t=AC.currentTime;tone(110,t,.5,'sawtooth',.18,90);noise(t,.12,.25,300)},
 creak(){if(!AC)return;const t=AC.currentTime;tone(140,t,.22,'sawtooth',.06,90);noise(t,.18,.12,600,200,'bandpass')},
 wah(){if(!AC)return;const t=AC.currentTime+.55;tone(330,t,.22,'sawtooth',.08,300);tone(300,t+.24,.22,'sawtooth',.08,260);tone(280,t+.48,.5,'sawtooth',.08,200)},
 slide(){if(!AC)return;const t=AC.currentTime;noise(t,.09,.28,1600,500,'bandpass')},
 slam(){if(!AC)return;const t=AC.currentTime;noise(t,.22,.6,500,80);tone(70,t,.25,'sine',.5,40)},
 _oldDie(){},
 _oldDoor(){},tick(){AC&&tone(900,AC.currentTime,.04,'triangle',.1)},nope(){if(!AC)return;const t=AC.currentTime;tone(220,t,.08,'square',.05);tone(170,t+.09,.12,'square',.05)}};

/* ---------- input ---------- */
const keys={},pressed={};
addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(!keys[e.code])pressed[e.code]=true;keys[e.code]=true;audioInit();if(e.code==='KeyM'&&!e.repeat){musOn=!musOn;SAVE.music=musOn;persist();musOn?musicStart():musicStop()}});
addEventListener('keyup',e=>{keys[e.code]=false});
const isTouch=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window);
let touch={l:0,r:0,j:0},tapAt=null;const pad=document.getElementById('pad'),bL=document.getElementById('bL'),bR=document.getElementById('bR'),bJ=document.getElementById('bJ');let PAD={split:0,mid:0},PORTRAIT=false,SIDE=false,VW=innerWidth,VH=innerHeight;const stage=document.getElementById('stage');
function toStage(cx,cy){return [cx,cy]}
const CVR={x:0,y:0,w:1,h:1};function toLogical(cx,cy){return [(cx-CVR.x)/CVR.w*W,(cy-CVR.y)/CVR.h*H]}
function readTouches(list){const wj=touch.j;touch={l:0,r:0,j:0};for(const t of list){const tx=toStage(t.clientX,t.clientY)[0];if(tx<PAD.split){if(tx<PAD.mid)touch.l=1;else touch.r=1}else touch.j=1}
 if(touch.j&&!wj){pressed.TouchJump=true;try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}}bL.classList.toggle('on',!!touch.l);bR.classList.toggle('on',!!touch.r);bJ.classList.toggle('on',!!touch.j)}
let wentFull=false;function goFull(){if(wentFull)return;wentFull=true;const d=document.documentElement;try{const r=(d.requestFullscreen||d.webkitRequestFullscreen||(()=>0)).call(d);const lock=()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>0)}catch(e){}};r&&r.then?r.then(lock).catch(()=>0):lock()}catch(e){}}
/* Every finger is tracked on its own (pointer events, so a second finger never cancels the first in an embedded view):
   any finger on the left half steers, any finger on the right half jumps — hold a direction and tap jump freely. */
const FING=new Map();const refresh=()=>{if(G.state==='play')readTouches([...FING.values()].map(([x,y])=>({clientX:x,clientY:y})));else readTouches([])};
if(isTouch&&window.PointerEvent){const down=e=>{if(e.pointerType==='mouse')return;e.preventDefault();audioInit();FING.set(e.pointerId,[e.clientX,e.clientY]);tapAt=toLogical(e.clientX,e.clientY);refresh()},
  move=e=>{if(!FING.has(e.pointerId))return;e.preventDefault();FING.set(e.pointerId,[e.clientX,e.clientY]);refresh()},
  up=e=>{if(!FING.has(e.pointerId))return;FING.delete(e.pointerId);if(e.type==='pointerup')goFull();refresh()};
 document.addEventListener('pointerdown',down,{passive:false});document.addEventListener('pointermove',move,{passive:false});
 ['pointerup','pointercancel','lostpointercapture'].forEach(n=>document.addEventListener(n,up));
 ['touchstart','touchmove','touchend'].forEach(n=>document.addEventListener(n,e=>e.preventDefault(),{passive:false}));document.addEventListener('contextmenu',e=>e.preventDefault())}
else if(isTouch){const tf=e=>{e.preventDefault();audioInit();if(e.type==='touchend')goFull();if(e.type==='touchstart'){const t=e.changedTouches[0];tapAt=toLogical(t.clientX,t.clientY)}if(G.state==='play')readTouches(e.touches);else readTouches([])};
 ['touchstart','touchmove','touchend','touchcancel'].forEach(n=>document.addEventListener(n,tf,{passive:false}));document.addEventListener('contextmenu',e=>e.preventDefault())}
else cv.addEventListener('pointerdown',e=>{audioInit();tapAt=toLogical(e.clientX,e.clientY)});
function layoutPad(){fitView();if(!isTouch)return;const vw=VW,vh=VH;PORTRAIT=false;pad.style.display=G.state!=='play'?'none':'block';
 const sz=padSize(),m=Math.round(Math.max(TALL?16:18,TALL?vw*.05:vh*.06)),gap=Math.round(sz*.22);const place=(el,x,y)=>{el.style.width=el.style.height=sz+'px';el.style.left=x+'px';el.style.top=y+'px'};
 const y=vh-m-sz;place(bL,m,y);place(bR,m+sz+gap,y);place(bJ,vw-m-sz,y);PAD.mid=m+sz+gap/2;PAD.split=TALL?(m+2*sz+gap+vw-m-sz)/2:vw*.5}
const down=a=>a.some(k=>keys[k]),hit=a=>a.some(k=>pressed[k]);
const KL=['ArrowLeft','KeyA'],KR=['ArrowRight','KeyD'],KJ=['Space','ArrowUp','KeyW'],KOK=['Space','Enter','ArrowUp','KeyW'];

/* ---------- save ---------- */
const SAVE={done:{},deaths:0};try{Object.assign(SAVE,JSON.parse(localStorage.getItem('stagefright')||'{}'))}catch(e){}
function persist(){try{localStorage.setItem('stagefright',JSON.stringify(SAVE))}catch(e){}}

/* ---------- level building helpers ---------- */
/* A room: solid ink everywhere, an air box, floor top at row 14. Pits are 2 deep with spikes at the bottom. */
function Room(o={}){const g=[];const top=o.top??2,floor=o.floor??14,l=o.l??3,r=o.r??32;
 for(let y=0;y<ROWS;y++){g.push([]);for(let x=0;x<COLS;x++)g[y].push(y>=top&&y<floor&&x>l&&x<r?' ':'#')}
 const R={g,floor,l,r,top,
  set(x,y,ch){if(y>=0&&y<ROWS&&x>=0&&x<COLS)g[y][x]=ch;return R},
  fill(x0,y0,x1,y1,ch){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)R.set(x,y,ch);return R},
  pit(x0,x1,deep=2,hid=false){R.fill(x0,floor,x1,floor+deep-1,hid?',':' ');R.fill(x0,floor+deep,x1,floor+deep,hid?';':'^');return R},
  flap(id,x0,x1,deep=2){R.pit(x0,x1,deep,true);R.fill(x0,floor,x1,floor,id);return R},   // a floor block over a hidden spike pit
  ceiling(row,x0=l+1,x1=r-1){R.fill(x0,top,x1,row,'#');return R},
  spikesUp(x0,x1,y=floor-1){R.fill(x0,y,x1,y,'^');return R},spikesDown(x0,x1,y){R.fill(x0,y,x1,y,'v');return R}};
 return R}
const LEVELS=[];   // filled by levels.js
const DOORS=[];    // 16 doors: {n,name,levels:[ids]}

/* ---------- runtime ---------- */
const G={state:'boot',t:0,cur:null,door:0,lvlIdx:0,deaths:{},timers:[],shake:0,wipe:0,next:null,sel:0,hit:0,lvlTime:0,ghosts:{}};
const p={x:0,y:0,vx:0,vy:0,w:13,h:26,face:1,onGround:false,coyote:0,buf:0,jt:0,dead:false,deadT:0,sx:1,sy:1,step:0,stepT:0,still:0,slipT:0,slipDir:0};
/* movement measured from Level Devil's hero, in tiles (its 16-px tiles are our 32): run 5.1 tiles/s, instant start,
   short slide to stop, jump 1.3 tiles high and 2.3 long, no variable jump, falls capped. */
const GRAV=1580,JV=-360,RUN=163;
let L=null;   // the live level
/* A piece is a rectangle cut from the grid by its letter. It slides in straight lines between states
   (tile offsets from home), at constant speed, like every moving thing in Level Devil's files (EASING_LINEAR). */
function pieceFrom(def,id,grid){let x0=99,y0=99,x1=-1,y1=-1;const kind=def.kind||'block';
 if(def.rect)[x0,y0,x1,y1]=def.rect;else for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(grid[y][x]===id){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);grid[y][x]=def.base||' '}
 const states=(def.states||[[0,0],def.to||[0,0]]).map(([a,b])=>[a*T,b*T]);
 if(kind==='beam'&&def.from==='U'){const H=(y1-y0+1)*T;return {id,def,kind,st:def.lit?'hold':'dark',bt:0,full:H,len:def.lit?H:0,on:true,face:'up',x:X0+x0*T+2,y:Y0+y0*T,w:(x1-x0+1)*T-4,h:H,c0:x0,r0:y0,c1:x1,r1:y1,states,si:0,ox:0,oy:0,fx:0,fy:0,tx:0,ty:0,t:1,dur:.2,moving:false,moved:true}}
 if(kind==='beam')return {id,def,kind,st:def.lit?'hold':'dark',bt:0,len:def.lit?(x1-x0+1)*T:0,on:def.on!==false,face:'up',x:X0+x0*T,y:Y0+y0*T,w:(x1-x0+1)*T,h:def.ram?14:10,c0:x0,r0:y0,c1:x1,r1:y1,states,si:0,ox:states[0][0],oy:states[0][1],fx:0,fy:0,tx:0,ty:0,t:1,dur:.2,moving:false,moved:true};
 return {id,def,kind,face:def.face||'up',x:X0+x0*T,y:Y0+y0*T,w:(x1-x0+1)*T,h:(y1-y0+1)*T,c0:x0,r0:y0,c1:x1,r1:y1,states,si:0,ox:states[0][0],oy:states[0][1],fx:0,fy:0,tx:0,ty:0,t:1,dur:.2,moving:false,moved:false}}
function pbox(){return (p.gs||1)>0?{x:p.x-p.w/2,y:p.y-p.h,w:p.w,h:p.h}:{x:p.x-p.w/2,y:p.y,w:p.w,h:p.h}}   // upside down, the feet are on top
const prect=pc=>({x:pc.x+pc.ox,y:pc.y+pc.oy,w:pc.w,h:pc.h+(pc.def.tail&&pc.oy<0?-pc.oy:0)});
function doorJump(pc){const [tx,ty]=pc.pending;pc.pending=null;if(tx===pc.ox&&ty===pc.oy)return;L.doorPoof={x:L.doorX+pc.ox,y:L.doorY+pc.oy,t:G.lvlTime};SFX.zip();pc.ox=pc.fx=pc.tx=tx;pc.oy=pc.fy=pc.ty=ty;pc.t=1;L.doorOpen=0;SFX.slam&&SFX.slam();const od=L.trig.find(t=>t.id==='onDoor');if(od)fire(od)}
function goPiece(pc,si){const n=pc.states.length;if(si===undefined)si=(pc.si+1)%n;pc.si=si;const [tx,ty]=pc.states[si];
 if(pc.kind==='door'&&!pc.def.glide){pc.pending=[tx,ty];pc.moving=false;return}   // armed: it jumps away only once you reach it
 if(tx===pc.ox&&ty===pc.oy){pc.moving=false;return}
 pc.fx=pc.ox;pc.fy=pc.oy;pc.tx=tx;pc.ty=ty;pc.t=0;pc.moving=true;if(pc.startT===undefined)pc.startT=G.lvlTime;
 const dist=Math.hypot(tx-pc.fx,ty-pc.fy)/T;pc.dur=pc.def.durs&&pc.def.durs[si]!==undefined?pc.def.durs[si]:pc.def.dur??Math.max(.06,dist/(pc.def.speed||(pc.kind==='spike'?8:9.5)));
 if(pc.dur===0){const old=prect(pc);pc.ox=tx;pc.oy=ty;pc.t=1;pc.moving=false;if(!pc.moved){pc.moved=true;reveal(pc)}pushFrom(pc,old);return}   // a move with no duration is instant
 if(!pc.moved){pc.moved=true;reveal(pc)}if(pc.kind==='block'){(ty<pc.fy?SFX.rise:ty>pc.fy?SFX.drop:SFX.rumble)();buzz(14);G.shake=Math.max(G.shake,.2);dustOf(pc)}else SFX.slide()}
// pits under the floor are drawn as ink until a piece next to them first moves; then they open in 0.1 s
function reveal(pc){const q=[];for(let y=pc.r0-1;y<=pc.r1+1;y++)for(let x=pc.c0;x<=pc.c1;x++)q.push([x,y]);
 while(q.length){const [x,y]=q.pop();const k=x+','+y;if(L.rev[k]!==undefined||y<0||x<pc.c0||y>=ROWS||x>pc.c1)continue;const ch=L.g[y][x];if(ch!==','&&ch!==';')continue;L.rev[k]=G.lvlTime;q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1])}}
function after(sec,tm){tm.at=G.lvlTime+sec;G.timers.push(tm)}
function runTimer(tm){if(tm.k==='slide'){const q=(L.turns||[]).find(u=>u.def.id===tm.o.id);if(q){q.mv={fx:q.ox||0,fy:q.oy||0,tx:tm.o.to[0],ty:tm.o.to[1],t:0,dur:tm.o.dur||.3};q.shown=1;SFX.slide&&SFX.slide()}return}if(tm.k==='turn'){const q=(L.turns||[]).find(u=>u.def.id===tm.id);if(q&&q.st!=='turning')startTurn(q);return}if(tm.k==='toss'){L.crowd.hands.push({o:tm.o,t:0});return}if(tm.k==='go'){const pc=L.pieces[tm.id];if(pc&&pc.kind==='beam'&&typeof tm.si==='string'){if(tm.si==='light'){lightBeam(pc);return}if(tm.si==='cut'){if(pc.st==='grow'||pc.st==='hold'){pc.st='shrink';pc.bt=0}return}if(tm.si==='off'){pc.flk=G.lvlTime;pc.offAt=G.lvlTime+.1}else if(tm.si==='on'){pc.on=true;pc.offAt=null;pc.flk=G.lvlTime-.3}else if(tm.si==='flick'){pc.flk=G.lvlTime;pc.flkLong=1}SFX.buzz&&SFX.buzz();if(!pc.startT)pc.startT=G.lvlTime;return}}
 if(tm.k==='cue'){L.cue={ph:tm.warn>0?'warn':'red',t:0,warn:tm.warn,red:tm.red};SFX.cueWarn&&tm.warn>0&&SFX.cueWarn();if(!(tm.warn>0))SFX.cueRed&&SFX.cueRed();
  if(tm.again!==undefined)after(tm.warn+tm.red+tm.again,{k:'cue',warn:tm.warn,red:tm.red,again:tm.again});return}
if(tm.k==='go'){const pc=L.pieces[tm.id];if(pc&&typeof tm.si==='string'&&tm.si.startsWith('link:')){pc.link=tm.si.slice(5);return}if(pc&&tm.si==='arm'){if(pc.aw===undefined){pc.aw=L.W||0;pc.at=G.lvlTime;SFX.rumble&&SFX.rumble()}return}if(pc&&tm.si==='rel'){pc.rel=true;return}if(pc)goPiece(pc,tm.si)}else if(tm.k==='loop'){const pc=L.pieces[tm.id];if(!pc)return;goPiece(pc);after(pc.def.loop.every,{k:'loop',id:tm.id})}
 else if(tm.k==='enable'){const t2=L.trig.find(q=>q.id===tm.id);if(t2){t2.enabled=true;t2.fired=false}}else if(tm.k==='rearm'){L.trig[tm.ti].fired=false}}
function fire(tr){if(tr.fired)return;tr.fired=true;
 for(const f of tr.fire||[]){const [id,delay,si]=f;if(id==='!cue'){after(delay||0,{k:'cue',warn:si.warn??.4,red:si.red??.9});continue}if(id==='!toss'){after(delay||0,{k:'toss',o:si});continue}if(id==='!turn'){after(delay||0,{k:'turn',id:si});continue}if(id==='!slide'){after(delay||0,{k:'slide',o:si});continue}after(delay||0,{k:'go',id,si})}
 for(const e of tr.enable||[]){const [id,delay]=Array.isArray(e)?e:[e,0];after(delay,{k:'enable',id})}
 if(tr.rearm)after(tr.rearm,{k:'rearm',ti:L.trig.indexOf(tr)})}
function bottomless(R){const g=R.g;for(let x=0;x<COLS;x++)for(let y=R.floor;y<ROWS;y++){const c=g[y][x],up=g[y-1]&&g[y-1][x];
  const hid=c===','||c===';'||(c==='#'&&up===','&&y>R.floor),open=c===' '||(c==='^'&&(up===' '||up===','));
  if(c===';'||(c==='^'&&up===','))g[y][x]=',';else if(c==='^'&&up===' ')g[y][x]=' ';
  if(g[y][x]===','){for(let k=y+1;k<ROWS;k++)if(g[k][x]==='#'||g[k][x]===';'||g[k][x]==='^')g[k][x]=','}
  else if(g[y][x]===' '&&y>=R.floor){for(let k=y+1;k<ROWS;k++)if(g[k][x]==='#'||g[k][x]==='^')g[k][x]=' '}}}
function loadLevel(id){if(G.takesFor!==id){G.takes=[];G.takesFor=id}G.take=[];const def=LEVELS.find(l=>l.id===id);const R=Room(def.room||{});def.build(R);bottomless(R);
 L={def,id,g:R.g,floor:R.floor,top:R.top,pieces:{},rev:{},trig:(def.triggers||[]).map((t,i)=>Object.assign({id:t.id||('t'+i),enabled:t.enabled!==false,fired:false,acc:0},t)),doorX:X0+def.door*T+T/2,startX:X0+def.start*T+T/2,doorY:Y0+(def.doorRow??R.floor)*T,startY:Y0+(def.startRow??R.floor)*T};
 for(const [id,pd] of Object.entries(def.pieces||{}))L.pieces[id]=pieceFrom(pd,id,R.g);
 for(const [c0,r0,c1,r1] of def.keep||[])for(let y=r0;y<=r1;y++)for(let x=c0;x<=c1;x++)L.g[y][x]='#';   // solid ground that a piece starts buried in
 for(const pc of Object.values(L.pieces))if(pc.def.cw&&L.pieces[pc.def.cw])L.pieces[pc.def.cw].cwB=true;
 // the door can be part of the set too: it slides like any piece (id '@'), it is never solid
 if(def.doorMove){const st=(def.doorMove.states||[[0,0],def.doorMove.to]).map(([a,b])=>[a*T,b*T]);const dc=def.door,dr=(def.doorRow??R.floor)-2;
  L.pieces['@']={id:'@',def:def.doorMove,kind:'door',x:L.doorX-T/2,y:L.doorY-2*T,w:T,h:2*T,c0:dc,r0:dr,c1:dc,r1:dr+1,states:st,si:0,ox:0,oy:0,fx:0,fy:0,tx:0,ty:0,t:1,dur:.2,moving:false,moved:true}}
 G.timers=[];G.lvlTime=0;L.doorFall=0;L.crowd={toms:[],hands:[],slick:{},fx:[],beat:{}};L.turns=(def.turns||[]).map(d=>({def:d,c0:d.c0,c1:d.c1,row:d.row??14,a:d.flipped?Math.PI:0,st:d.flipped?'flipped':'flat',t:0,acc:0,ht:0}));p.kbT=0;p.onSlick=false;if(def.slick)for(const [sc,sr] of def.slick)L.crowd.slick[sc+','+sr]=1;L.cue={ph:'green',t:0};if(def.cycle)after(def.cycle.first??1.2,{k:'cue',warn:def.cycle.warn??.45,red:def.cycle.red??.9,again:def.cycle.gap??1.6});p.x=L.startX;p.y=L.startY;p.vx=p.vy=0;p.dead=false;p.in=0;p.gs=1;p.slipT=0;p.face=def.door>def.start?1:-1;p.onGround=true;p.still=0;p.sx=p.sy=1;parts.length=0;if(def.twin){const w=def.twin;TW=Object.assign({},p,{x:X0+w.start*T+T/2,y:Y0+w.row*T,vx:0,vy:0,in:0,dead:false,face:(w.copy?1:-1)*p.face,onGround:true});L.twX=X0+w.door*T+T/2;L.twY=Y0+(w.doorRow??w.row)*T}else TW=null;
 SCR=SCREENS[(+id.split('-')[0]-1)%SCREENS.length];buildLayer();
 for(const pc of Object.values(L.pieces))if(pc.def.loop){after(pc.def.loop.phase||0,{k:'loop',id:pc.id})}}
/* ---------- collisions ---------- */
function tileAt(x,y){const cx=Math.floor((x-X0)/T),cy=Math.floor((y-Y0)/T);if(cy>=ROWS)return ' ';if(cx<0||cy<0||cx>=COLS)return '#';return L.g[cy][cx]}
/* LIGHT BRIDGES: a lamp in the wings throws a beam, and light is solid. Anything standing in the beam's path — you —
   throws a shadow, and the beam is dark (and gone) beyond you. */
function beamSpan(pc){const r=prect(pc);if(pc.def.from==='U'){if(pc.len<=0)return null;const len=Math.min(pc.full,pc.len);return {x:r.x,y:r.y+r.h-len,w:r.w,h:len}}
 if(pc.def.grow===undefined)return r;if(pc.len<=0)return null;const L0=pc.def.from==='R',full=r.w,len=Math.min(full,pc.len);
 const atLamp=!(pc.st==='shrink'&&pc.def.back==='lamp');   // shrinking 'lamp': the lamp end goes dark first
 if(atLamp)return L0?{x:r.x+full-len,y:r.y,w:len,h:r.h}:{x:r.x,y:r.y,w:len,h:r.h};
 return L0?{x:r.x,y:r.y,w:len,h:r.h}:{x:r.x+full-len,y:r.y,w:len,h:r.h}}
function beamPush(pc,o,n){if(p.dead)return;const b=pbox();
 if(pc.def.from==='U'){const riding=o&&p.onGround&&Math.abs(b.y+b.h-o.y)<3&&b.x+b.w>o.x&&b.x<o.x+o.w;
  if(n&&ov(b,n)&&!riding&&(p.x<n.x||p.x>n.x+n.w)){p.x=p.x<n.x+n.w/2?n.x-p.w/2-.01:n.x+n.w+p.w/2+.01;return}
  if(n&&(riding||ov(b,n))&&b.x+b.w>n.x&&b.x<n.x+n.w){p.y=n.y;p.vy=Math.min(p.vy,0);p.onGround=true;if(solidsNear().some(s=>!s.ow&&ov(shrink(pbox()),s)))die('crush')}
  else if(riding&&(!n||n.y>o.y)){if(n)p.y=n.y}return}
 if(pc.def.ram&&n&&ov(b,n)){if(pc.def.from==='R')p.x=n.x-p.w/2-.01;else p.x=n.x+n.w+p.w/2+.01;p.vx=0;if(solidsNear().some(s=>!s.ow&&ov(shrink(pbox()),s)))die('crush')}}
function lightBeam(pc){if(pc.st!=='dark')return;pc.st='grow';pc.len=0;pc.bt=0;pc.on=true;if(!pc.startT)pc.startT=G.lvlTime;SFX.buzz&&SFX.buzz();
 // two gels share one dimmer: lighting one colour blacks out every lit beam of the other
 if(pc.def.gel)for(const q of Object.values(L.pieces))if(q.kind==='beam'&&q.def.gel&&q.def.gel!==pc.def.gel&&q.st!=='dark'&&q.st!=='spent'){q.st='dark';q.len=0;q.flk=G.lvlTime;q.blk=G.lvlTime}}
function beamRect(pc){if(!pc.on)return null;return beamSpan(pc)}
function solidsNear(skip){const out=[];const b=pbox();const cx0=Math.floor((b.x-X0)/T)-1,cx1=Math.floor((b.x+b.w-X0)/T)+1,cy0=Math.floor((b.y-Y0)/T)-1,cy1=Math.floor((b.y+b.h-Y0)/T)+1;
 for(let y=cy0;y<=cy1;y++)for(let x=cx0;x<=cx1;x++){const ch=y>=ROWS?' ':(x<0||y<0||x>=COLS)?'#':L.g[y][x];if(ch==='#')out.push({x:X0+x*T,y:Y0+y*T,w:T,h:T})}
 for(const pc of Object.values(L.pieces)){if(pc===skip)continue;if(pc.kind==='block')out.push(prect(pc));else if(pc.kind==='beam'){const r=beamRect(pc);if(r){if(!(pc.def.ram||pc.def.from==='U'))r.ow=1;out.push(r)}}}turnSolids(out);return out}
const ov=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;

// TOMATOES. The audience in the pit lobs tomatoes at the performer. A hand comes up first (WIND s), then the tomato
// is thrown at where you are at that moment (or where you'll be, for a 'lead' thrower). A hit never kills: it shoves
// you. A miss splats on the boards and leaves a puddle, and a puddle is slick: you can't stop or turn on it.
const WIND=.42,GT=1150,KB=310;
function slickAt(x,y){return !!L.crowd.slick[Math.floor((x-X0)/T)+','+Math.round((y-Y0)/T)]}
function solidPt(x,y){if(tileAt(x,y)==='#')return true;for(const q of Object.values(L.pieces)){if(q.kind!=='block')continue;const r=prect(q);if(x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h)return true}return false}
function crowdStep(dt){const C=L.crowd;if(!C)return;
 for(const a of L.def.crowd||[]){const k=Math.floor((G.lvlTime+(a.phase||0))/a.every);if(C.beat[a.from]===undefined)C.beat[a.from]=k;else if(k!==C.beat[a.from]){C.beat[a.from]=k;C.hands.push({o:a,t:0})}}
 for(const h of C.hands){h.t+=dt;if(!h.thrown&&h.t>=WIND){h.thrown=true;const o=h.o,F=o.t||.8,sx=X0+(o.from+.5)*T,sy=Y0+15.6*T;let tx,ty;
   if(o.at){tx=X0+(o.at[0]+.5)*T;ty=Y0+o.at[1]*T}else if(o.lead){tx=p.x+p.vx*F;ty=Math.min(p.y+p.vy*F+.5*GRAV*F*F,Y0+(L.floor||14)*T)-12}else{tx=p.x;ty=p.y-12}   // green leads you, fall included
   C.toms.push({x:sx,y:sy,vx:(tx-sx)/F,vy:(ty-sy-.5*GT*F*F)/F,lead:!!o.lead,o});SFX.jump&&SFX.jump()}}
 C.hands=C.hands.filter(h=>h.t<.75);
 for(const m of C.toms){m.vy+=GT*dt;m.x+=m.vx*dt;m.y+=m.vy*dt;
  if(!p.dead&&m.vy>0&&Math.abs(m.x-p.x)<p.w/2+6&&m.y>p.y-p.h-6&&m.y<p.y+4){m.dead=true;const d=Math.sign(m.vx)||(m.x<p.x?1:-1);
   p.vx=d*KB;p.vy=Math.min(p.vy,-190);p.onGround=false;p.kbT=.3;C.hit={o:m.o,t:G.lvlTime};C.fx.push({x:m.x,y:m.y,t:0});SFX.land&&SFX.land();continue}
  if(m.vy>0&&solidPt(m.x,m.y)){m.dead=true;const c=Math.floor((m.x-X0)/T);let r=Math.floor((m.y-Y0)/T);while(r>0&&solidPt(X0+(c+.5)*T,Y0+(r-1)*T+T/2))r--;
   C.slick[c+','+r]=1;C.fx.push({x:X0+(c+.5)*T,y:Y0+r*T,t:0});SFX.land&&SFX.land()}
  if(m.y>Y0+ROWS*T+80)m.dead=true}
 C.toms=C.toms.filter(m=>!m.dead);for(const f of C.fx)f.t+=dt;C.fx=C.fx.filter(f=>f.t<.4)}
function drawCrowd(c){const C=L.crowd;if(!C||!(L.def.crowd||L.def.audience))return;
 for(const k in C.slick){const [cc,rr]=k.split(',').map(Number);const x=X0+cc*T,y=Y0+rr*T;c.fillStyle='#B3261E';c.beginPath();c.ellipse(x+T/2,y+1,T*.56,4,0,0,7);c.fill();
  c.beginPath();c.arc(x+5,y-1,2.4,0,7);c.arc(x+T-6,y,2,0,7);c.fill();c.fillStyle='rgba(255,210,200,.55)';c.fillRect(x+9,y-1,6,1)}
 for(const f of C.fx){const k=f.t/.4;c.fillStyle=`rgba(179,38,30,${1-k})`;for(let n=0;n<6;n++){const a=n*1.05,r=4+k*16;c.beginPath();c.arc(f.x+Math.cos(a)*r,f.y-4+Math.sin(a)*r*.6,2.6*(1-k)+.6,0,7);c.fill()}}
 for(const m of C.toms){c.fillStyle=m.lead?'#6E9E2E':'#D7372A';c.beginPath();c.arc(m.x,m.y,6.5,0,7);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.fillRect(m.x-3,m.y-3,2,2);c.fillStyle='#2F5E1A';c.fillRect(m.x-1,m.y-9,2,3)}
 // the house: a footlight wash under the stage lip, rows of heads and shoulders, a hand coming up before each throw
 const sx0=X0+6*T,sx1=X0+30*T,gy=Y0+15*T,hy=Y0+16.7*T;const g=c.createLinearGradient(0,gy,0,hy+10);g.addColorStop(0,'rgba(255,196,130,0)');g.addColorStop(1,'rgba(255,196,130,.30)');
 c.fillStyle=g;c.fillRect(sx0,gy,sx1-sx0,hy+10-gy);c.fillStyle=INK;
 for(let i=0;;i++){const x=sx0+8+i*29+(i%2)*6;if(x>sx1+10)break;const r=11+(i*5%4),y=hy+(i%3)*4;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.beginPath();c.ellipse(x,y+r+12,r*1.9,15,0,0,7);c.fill()}
 for(const h of C.hands){const o=h.o,x=X0+(o.from+.5)*T,u=Math.min(1,h.t/WIND),k=h.thrown?Math.max(0,1-(h.t-WIND)/.33):u;const top=hy-6-k*40,lean=h.thrown?8*k:2;
  c.strokeStyle=INK;c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(x-4,hy+16);c.quadraticCurveTo(x-6,top+18,x+lean,top);c.stroke();
  c.fillStyle=INK;c.beginPath();c.arc(x+lean,top-2,6,0,7);c.fill();
  if(!h.thrown){c.fillStyle=o.lead?'#6E9E2E':'#D7372A';c.beginPath();c.arc(x+lean+1,top-10,6.5,0,7);c.fill();c.fillStyle='#2F5E1A';c.fillRect(x+lean,top-19,2,3)}}}

// TURNTABLES. A plank on a pivot post set into the stage, spikes all along its underside. It turns half over:
// when you stand on it too long ('stand'), when you land on it ('land'), on a fixed beat ('beat'), or when a trap
// cues it ('!turn'). Turned over, its spikes face up until it turns back. While it turns it is not floor.
const PH=12;
function turnGeo(q){const x=X0+(q.c0+(q.ox||0))*T,w=(q.c1-q.c0+1)*T,y=Y0+(q.row+(q.oy||0))*T;return{x,y,w,cx:x+w/2,cy:y+PH/2}}
function turnOn(q){const g=turnGeo(q);return p.onGround&&Math.abs(p.y-g.y)<1.5&&p.x+p.w/2>g.x&&p.x-p.w/2<g.x+g.w}
function startTurn(q){if(q.st==='turning')return;q.st='turning';q.from=q.a;q.t=0;q.acc=0;q.shown=1;SFX.slam&&SFX.slam();G.shake=Math.max(G.shake,q.def.hide?.25:.1)}
function turnStep(dt){for(const q of L.turns||[]){const d=q.def;
  {const on=turnOn(q)&&q.st!=='turning'&&!p.dead;let nx=q.ox||0,ny=q.oy||0;   // planks on tracks: a patrol path, or a slide a trap cues
   if(d.path){const pts=[[0,0],...d.path],n=pts.length,seg=d.pdur||1,per=seg*(n-1)*2;let u=((G.lvlTime+(d.pphase||0))%per+per)%per/seg;if(u>n-1)u=2*(n-1)-u;const i=Math.min(n-2,Math.floor(u)),f=u-i,k=f*f*(3-2*f);nx=pts[i][0]+(pts[i+1][0]-pts[i][0])*k;ny=pts[i][1]+(pts[i+1][1]-pts[i][1])*k}
   if(q.mv){q.mv.t+=dt;const k0=Math.min(1,q.mv.t/q.mv.dur),k=k0*k0*(3-2*k0);nx=q.mv.fx+(q.mv.tx-q.mv.fx)*k;ny=q.mv.fy+(q.mv.ty-q.mv.fy)*k;if(k0>=1){q.mv=null;if(d.slam!==false){SFX.slam&&SFX.slam();G.shake=Math.max(G.shake,.15)}}}
   const dx=nx-(q.ox||0),dy=ny-(q.oy||0);let onT=false;if(TW&&!TW.in&&(dx||dy))twinDo(()=>{onT=turnOn(q)&&q.st!=='turning'});q.ox=nx;q.oy=ny;if(on&&(dx||dy)){p.x+=dx*T;p.y+=dy*T}if(onT){TW.x+=dx*T;TW.y+=dy*T}}
  if(q.st==='turning'){q.t+=dt;const k=Math.min(1,q.t/(d.dur||.32));q.a=q.from+Math.PI*k;if(k>=1){q.a=(q.from+Math.PI)%(2*Math.PI);q.st=q.a>1?'flipped':'flat';q.ht=0}continue}
  if(d.mode==='beat'){const want=Math.floor((G.lvlTime+(d.phase||0))/d.every)%2===1;if(want!==(q.st==='flipped'))startTurn(q);continue}
  if(q.st==='flipped'){q.ht+=dt;if(d.hold!==Infinity&&q.ht>=(d.hold??1.2))startTurn(q);continue}
  if(d.mode==='stand'){if(turnOn(q)&&!p.dead){q.acc+=dt;if(q.acc>=(d.wait??.4))startTurn(q)}else q.acc=0}
  if(d.mode==='step'&&!p.dead&&!q.used&&turnOn(q)){q.used=1;after(d.wait??.12,{k:'turn',id:d.id})}   // once: the first time you set foot on it
  if(d.mode==='land'&&!p.dead&&turnOn(q)&&(p.landT??9)<.02&&!q.armed){q.armed=1;after(d.wait??.12,{k:'turn',id:d.id})}
  if(d.mode==='land'&&!turnOn(q))q.armed=0}}
function turnSolids(out){for(const q of L.turns||[]){if(q.st==='turning')continue;const g=turnGeo(q);out.push({x:g.x,y:g.y,w:g.w,h:PH})}}
function turnHazard(b){for(const q of L.turns||[]){const g=turnGeo(q);
  if(q.def.sharp&&q.st==='flat'&&!(q.def.hide&&!q.shown)&&ov(b,{x:g.x+3,y:g.y+PH,w:g.w-6,h:10})){L.lastTurnHit=q.def.id;return true}   // a sharp plank's underside cuts even lying flat: don't jump into it
  if(q.st==='flipped'){if(ov(b,{x:g.x+3,y:g.y-11,w:g.w-6,h:11})){L.lastTurnHit=q.def.id;return true}continue}
  if(q.st!=='turning')continue;const c=Math.cos(q.a),s=Math.sin(q.a);
  for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){const px=b.x+b.w*i/4,py=b.y+b.h*j/4,dx=px-g.cx,dy=py-g.cy;const lx=dx*c+dy*s,ly=-dx*s+dy*c;if(Math.abs(lx)<g.w/2-6&&ly>PH/2&&ly<PH/2+11&&Math.abs(dx)<g.w/2-2){L.lastTurnHit=q.def.id;return true}}}return false}
function drawTurns(c){for(const q of L.turns||[]){const g=turnGeo(q),d=q.def;
  const hid=d.hide&&!q.shown;if(!hid&&q.st!=='flat')q.shown=1;
  if(hid){c.fillStyle=L.def.ground||INK;c.fillRect(g.x,g.y,g.w,PH);continue}   // a hidden plank is a strip of the stage floor until it first turns
  c.fillStyle=INK;
  if(d.hang){let top=g.cy;const col=Math.floor((g.cx-X0)/T);for(let r=Math.floor((g.cy-Y0)/T)-1;r>=0;r--){if(L.g[r]&&L.g[r][col]==='#'){top=Y0+(r+1)*T;break}top=Y0}const bot=L.def.doorTurn===d.id&&q.st==='flat'?g.y-1.7*T:g.cy;if(bot>top)c.fillRect(g.cx-2,top,4,bot-top)}   // hung from the grid on a rod (behind the door, if it carries one)
  else if(!d.hide)c.fillRect(g.cx-3,g.cy,6,Y0+ROWS*T-g.cy);
  c.save();c.translate(g.cx,g.cy);c.rotate(q.a);c.fillRect(-g.w/2,-PH/2,g.w,PH);
  const n=Math.round(g.w/16);c.beginPath();for(let i=0;i<n;i++){const x0=-g.w/2+i*g.w/n;c.moveTo(x0+1,PH/2);c.lineTo(x0+g.w/n/2,PH/2+11);c.lineTo(x0+g.w/n-1,PH/2)}c.fill();
  c.restore();c.fillStyle='rgba(255,236,200,.55)';c.beginPath();c.arc(g.cx,g.cy,2.6,0,7);c.fill()}}
function hazards(){const b=pbox();if(turnHazard(b)){L.turnKill=L.lastTurnHit;return 'spikes'}const cx0=Math.floor((b.x-X0)/T),cx1=Math.floor((b.x+b.w-X0)/T),cy0=Math.floor((b.y-Y0)/T),cy1=Math.floor((b.y+b.h-Y0)/T);
 for(let y=cy0;y<=cy1;y++)for(let x=cx0;x<=cx1;x++){if(x<0||y<0||x>=COLS||y>=ROWS)continue;const ch=L.g[y][x];
  if((ch==='^'||ch===';')&&ov(b,y>=L.floor?{x:X0+x*T,y:Y0+y*T+T-10,w:T,h:10}:{x:X0+x*T+5,y:Y0+y*T+T-11,w:22,h:11}))return 'spikes';if(ch==='v'&&ov(b,{x:X0+x*T+5,y:Y0+y*T,w:22,h:11}))return 'spikes';if(ch==='<'&&ov(b,{x:X0+x*T+T-11,y:Y0+y*T+5,w:11,h:22}))return 'spikes';if(ch==='>'&&ov(b,{x:X0+x*T,y:Y0+y*T+5,w:11,h:22}))return 'spikes'}
 for(const pc of Object.values(L.pieces)){if(pc.kind==='buzz'){if(pc.bx===undefined)continue;const rr=pc.br-4,nx=Math.max(b.x,Math.min(pc.bx,b.x+b.w)),ny=Math.max(b.y,Math.min(pc.by,b.y+b.h));if((nx-pc.bx)**2+(ny-pc.by)**2<rr*rr)return 'spikes';continue}if(pc.kind==='hunter'){if(!pc.live)continue;const cx=pc.hx,cy=pc.hy,rr=pc.w/2-5,nx=Math.max(b.x,Math.min(cx,b.x+b.w)),ny=Math.max(b.y,Math.min(cy,b.y+b.h));if((nx-cx)**2+(ny-cy)**2<rr*rr)return 'spikes';continue}if(pc.kind==='saw'){const r=prect(pc),cx=r.x+r.w/2,cy=r.y+r.h/2,rr=r.w/2-4,nx=Math.max(b.x,Math.min(cx,b.x+b.w)),ny=Math.max(b.y,Math.min(cy,b.y+b.h));if((nx-cx)**2+(ny-cy)**2<rr*rr)return 'spikes';continue}}
 for(const pc of Object.values(L.pieces)){if(pc.kind!=='spike')continue;const r=prect(pc);
  for(let y=r.y;y<r.y+r.h-1;y+=T)for(let x=r.x;x<r.x+r.w-1;x+=T){const f=pc.face,hb=f==='up'?{x:x+5,y:y+T-11,w:22,h:11}:f==='down'?{x:x+5,y,w:22,h:11}:f==='left'?{x:x+T-11,y:y+5,w:11,h:22}:{x,y:y+5,w:11,h:22};if(ov(b,hb))return 'spikes'}}
 if(p.y>Y0+ROWS*T||((p.gs||1)<0&&p.y<Y0+T))return 'fall';return null}
/* ---------- particles ---------- */
const parts=[];function dustOf(pc){const r=prect(pc),g=(L&&L.def.ground)||INK,n=Math.min(10,Math.round(r.w/T));for(let i=0;i<n;i++)burst(r.x+(i+.5)*r.w/n,r.y,2,.45,[g,'#ffffff55'])}function burst(x,y,n,pw,cols){for(let i=0;i<n;i++)parts.push({x:x+(Math.random()-.5)*16,y,vx:(Math.random()-.5)*300*pw,vy:-Math.random()*260*pw-40,s:2+Math.random()*4,life:.4+Math.random()*.4,age:0,c:cols[i%cols.length]})}
function updParts(dt){for(const q of parts){q.age+=dt;q.vy+=900*dt;q.x+=q.vx*dt;q.y+=q.vy*dt}for(let i=parts.length-1;i>=0;i--)if(parts[i].age>parts[i].life)parts.splice(i,1)}
function die(why){if(p.dead)return;if(G.twinMode){p.dead=true;p.why=why;return}tapAt=null;{let best=null;for(const pc of Object.values(L.pieces)){if(pc.startT===undefined||pc.kind==='door')continue;const r=prect(pc),dx=Math.max(r.x-p.x,0,p.x-(r.x+r.w)),dy=Math.max(r.y-p.y,0,p.y-p.h-(r.y+r.h));const d=Math.hypot(dx,dy);if(d<2.2*T&&(!best||pc.startT>best.startT))best=pc}G.warn=best?{id:best.id,t:G.lvlTime-best.startT,loop:!!best.def.loop,kind:best.kind}:null}p.dead=true;p.deadT=0;p.why=why;G.deaths[L.id]=(G.deaths[L.id]||0)+1;SAVE.deaths++;persist();(G.ghosts[L.id]=G.ghosts[L.id]||[]).push(p.x);if(G.take&&G.take.length>3){G.takes.push({path:G.take,x:p.x,y:p.y});if(G.takes.length>14)G.takes.shift()}
 SFX.die();G.shake=.65;G.hit=.08;burst(p.x,p.y-20,22,1.6,[INK,INK,SCR.hi]);buzz([35,25,60])}
/* ---------- simulation ---------- */
function step(dt){if(window.BOT)window.BOT();G.lvlTime+=dt;if(G.take&&(G.rec=(G.rec||0)+1)%2===0&&G.take.length<3000)G.take.push([p.x,p.y,p.face||1,p.onGround?(Math.abs(p.vx)>20?1:0):2]);
 for(let i=G.timers.length-1;i>=0;i--)if(G.timers[i].at<=G.lvlTime){const tm=G.timers[i];G.timers.splice(i,1);runTimer(tm)}
 for(const pc of Object.values(L.pieces))if(pc.moving)movePiece(pc,dt);
 if(L.def.clock)clockStep(dt);
 huntStep(dt);buzzStep();fakeStep();
 cwStep(dt);crowdStep(dt);turnStep(dt);
 for(const pc of Object.values(L.pieces))if(pc.kind==='beam'&&pc.offAt&&G.lvlTime>=pc.offAt){pc.on=false;pc.offAt=null}
 for(const pc of Object.values(L.pieces))if(pc.kind==='beam'&&pc.def.blink){const k=Math.floor((G.lvlTime+(pc.def.blink.phase||0))/pc.def.blink.every)%2===0;if(k!==pc.on){pc.on=k;if(k)pc.flk=G.lvlTime-.3;SFX.buzz&&SFX.buzz()}}   // a swivel lamp turns on a fixed beat
 for(const pc of Object.values(L.pieces)){if(pc.kind!=='beam'||pc.def.grow===undefined)continue;const d=pc.def,full=d.from==='U'?pc.full:pc.w;const before=beamRect(pc);
  if(pc.st==='dark'){const r=prect(pc),lx=d.from==='R'?r.x+r.w:d.from==='U'?r.x+r.w/2:r.x;if(d.near!==undefined&&!p.dead&&p.onGround&&Math.abs(p.x-lx)<d.near*T&&(d.from==='U'||(d.from==='R'?p.x>lx:p.x<lx)))lightBeam(pc)}
  else if(pc.st==='grow'){pc.len=Math.min(full,pc.len+d.grow*T*dt);if(pc.len>=full){pc.st='hold';pc.bt=0}}
  else if(pc.st==='hold'){if(d.hold!==undefined){pc.bt+=dt;if(pc.bt>=d.hold){pc.st='shrink';SFX.buzz&&SFX.buzz()}}}
  else if(pc.st==='shrink'){pc.len-=(d.shrink??4)*T*dt;if(pc.len<=0){pc.len=0;pc.st=d.relight?'dark':'spent'}}
  if(d.from==='U'||d.ram)beamPush(pc,before,beamRect(pc))}
 if(stuck()){die('crush');return}
 if(p.dead){p.deadT+=dt;if(p.deadT>.55||p.deadT>.3&&(hit(KJ)||pressed.TouchJump||tapAt||hit(['KeyR'])))restartLevel();return}
 if(hit(['KeyR'])){restartLevel();return}
 let ax=(down(KR)||touch.r?1:0)-(down(KL)||touch.l?1:0);const jmp=hit(KJ)||pressed.TouchJump;
 if(!p.in)moveHero(dt,ax,jmp,false);if(p.dead)return;
 if(TW&&TW.dead){die(TW.why||'crush');return}
 if(TW&&!TW.in&&!TW.dead){twinDo(()=>moveHero(dt,L.def.twin.copy?ax:-ax,jmp,true));if(TW.dead){die(TW.why||'spikes');return}}
 if(p.in&&TW&&TW.in)winLevel()}
// THE UNDERSTUDY: a second figure on another part of the stage that does whatever you do - mirrored, unless the
// level says it copies. Same world, same traps; if it dies, you die. Each must reach its own door; whoever gets
// there first steps in and waits.
let TW=null;
// THE ROPES (door 6): a rope hangs from the flies; touch it and the stage turns over for you - you fall UP and walk the
// ceiling until you touch another rope. A rope re-arms once you've let go of it.
function ropes(dt){const R=L.def.ropes;if(!R)return;const b=pbox();L.ropeOn=L.ropeOn||{};R.forEach((r,i)=>{const pc=r[3]&&L.pieces[r[3]],x=X0+r[0]*T+T/2+(pc?pc.ox:0),y0=Y0+r[1]*T+(pc?pc.oy:0),y1=Y0+(r[2]+1)*T+(pc?pc.oy:0);
 const on=b.x<x+7&&b.x+b.w>x-7&&b.y<y1&&b.y+b.h>y0;if(on&&!L.ropeOn[i]){p.gs=-(p.gs||1);p.y+=p.gs*p.h;p.onGround=false;p.coyote=0;p.vy=p.vy*.3;SFX.slide?SFX.slide():SFX.jump();G.shake=Math.max(G.shake,.12);L.ropeT=i}L.ropeOn[i]=on})}
function drawRopes2(c){const R=L.def.ropes;if(!R)return;R.forEach((r,i)=>{const pc=r[3]&&L.pieces[r[3]],x=X0+r[0]*T+T/2+(pc?pc.ox:0),y0=Y0+r[1]*T+(pc?pc.oy:0),y1=Y0+(r[2]+1)*T+(pc?pc.oy:0);if(pc){c.fillStyle='#8a5a2b';c.fillRect(x-7,y0-3,14,4)}const sw=Math.sin(G.t*2+i)*3;
 c.strokeStyle='#8a5a2b';c.lineWidth=4;c.beginPath();c.moveTo(x,y0);c.quadraticCurveTo(x+sw,(y0+y1)/2,x+sw*.6,y1-8);c.stroke();c.fillStyle='#c98a4b';c.beginPath();c.arc(x+sw*.6,y1-8,6,0,7);c.fill()})}
function twinDo(fn){const save=Object.assign({},p);Object.assign(p,TW);G.twinMode=1;try{fn()}finally{G.twinMode=0;Object.assign(TW,p);Object.assign(p,save)}}
// WIND MACHINES (door 9): a fan at the edge of a zone blows through it - left, right or up. It's on when its switch
// piece is in state 1 (so loops and triggers drive it). A solid tile between you and the fan shelters you.
function windOn(w){if(!w.sw)return true;const pc=L.pieces[w.sw];return pc&&pc.si===1}
function windAt(){const o={x:0,up:0};if(!L.def.winds)return o;const b=pbox(),cx=b.x+b.w/2,cy=b.y+b.h/2;
 for(const w of L.def.winds){if(!windOn(w))continue;const [c0,r0,c1,r1]=w.rect,x0=X0+c0*T,y0=Y0+r0*T,x1=X0+(c1+1)*T,y1=Y0+(r1+1)*T;
  if(cx<x0||cx>x1||cy<y0||cy>y1)continue;const col=Math.floor((cx-X0)/T),row=Math.floor((cy-Y0)/T);let sh=false;
  if(w.dir==='L'){for(let x=col+1;x<=c1;x++)if(L.g[row]&&L.g[row][x]==='#'){sh=true;break}}
  else if(w.dir==='R'){for(let x=col-1;x>=c0;x--)if(L.g[row]&&L.g[row][x]==='#'){sh=true;break}}
  else{for(let y=row+1;y<=r1;y++)if(L.g[y]&&L.g[y][col]==='#'){sh=true;break}}
  if(sh)continue;if(w.dir==='L')o.x-=w.power*T;else if(w.dir==='R')o.x+=w.power*T;else o.up=Math.max(o.up,w.power)}
 return o}
function moveHero(dt,ax,jmp,isTwin){
 // FREEZE CUE: the house light snaps red; until it clears, anyone who moves on stage is out. Falling is not moving —
 // only steering, jumping or still sliding is. A flicker of amber comes first, except when the director is cruel.
 if(L.cue&&L.cue.ph!=='green'){const q=L.cue;q.t+=dt;if(q.ph==='warn'&&q.t>=q.warn){q.ph='red';q.t=0;SFX.cueRed&&SFX.cueRed()}
  else if(q.ph==='red'){if(p.onGround&&!ax)p.vx=0;if(q.t>=q.red){q.ph='green';q.t=0}else if(q.t>.12&&p.onGround&&(jmp||((p.landT??9)>.15&&(ax||Math.abs(p.vx)>25)))){die('caught');return}}}   // you can't stop in mid-air; it's the landing that counts
 if(!isTwin&&L.def.flip){const fx=(p.x-X0)/T,fy=(p.y-Y0)/T-.4;for(const [a,b,w,h] of L.def.flip)if(fx>a&&fx<a+w&&fy>b&&fy<b+h){ax=-ax;break}}   // left and right swap in here
 if(p.slipT>0){p.slipT-=dt;if(ax===p.slipDir)ax=0}if(p.kbT>0){p.kbT-=dt;ax=0}if(ax)p.face=ax;
 p.onSlick=p.onGround&&slickAt(p.x,p.y);
 const tgt=ax*RUN;let acc=Math.abs(tgt)>Math.abs(p.vx)||Math.sign(tgt)!==Math.sign(p.vx)&&tgt!==0?13000:1200;if(p.onSlick)acc=360;else if(p.kbT>0)acc=700;p.vx=p.vx<tgt?Math.min(tgt,p.vx+acc*dt):Math.max(tgt,p.vx-acc*dt);
 if(jmp)p.buf=1/120+1e-6;else p.buf-=dt;if(p.onGround){p.coyote=.055;p.onPiece=null;for(const pc of Object.values(L.pieces)){if(pc.kind!=='block')continue;const r=prect(pc);if(r.y-p.y>-1.5&&r.y-p.y<8&&r.x<p.x+p.w/2&&r.x+r.w>p.x-p.w/2)p.onPiece=pc.id}}
 else{if(p.onPiece&&L.pieces[p.onPiece]&&L.pieces[p.onPiece].moving&&p.vy>=0){p.coyote=Math.max(p.coyote,.055)}p.onPiece=null;p.coyote-=dt}
 if(p.buf>0&&p.coyote>0&&L.cue&&L.cue.ph==='red'&&L.cue.t>.12){die('caught');return}   // a jump that leaves the boards in a red is moving
 if(p.onGround)p.lastWall=0;if(L.def.walljump&&!p.onGround&&p.wallT>0){if(p.vy>110)p.vy=110;if(p.buf>0&&p.coyote<=0&&p.wallSide!==p.lastWall){p.lastWall=p.wallSide;p.vy=JV;p.vx=-p.wallSide*RUN*1.2;p.kbT=.17;p.face=-p.wallSide;p.buf=0;p.wallT=0;SFX.jump();p.sx=.8;p.sy=1.2}}if(p.wallT>0)p.wallT-=dt;   // wall slide and wall jump (door 12)
 if(p.buf>0&&p.coyote>0){p.vy=(p.onGround?JV:JV*.95)*(p.gs||1);p.jt=0;p.buf=0;p.coyote=0;p.onGround=false;SFX.jump();p.sx=.8;p.sy=1.2}
 p.jt+=dt;
 {const gs=p.gs||1;p.vy=gs>0?Math.min(400,p.vy+GRAV*dt):Math.max(-400,p.vy-GRAV*dt)}
 const WD=isTwin?{x:0,up:0}:windAt();if(WD.up){p.vy=Math.max(-WD.up*T*.9,p.vy-(GRAV+WD.up*T*6)*dt);if(p.onGround&&p.vy<-30)p.onGround=false}
 let sol=solidsNear();const vxw=p.vx+WD.x;p.x+=vxw*dt;for(const s of sol)if(!s.ow&&ov(pbox(),s)){
  if((p.gs||1)>0&&p.onGround&&p.y-s.y>0&&p.y-s.y<=4){const y0=p.y;p.y=s.y;if(!sol.some(q=>ov(pbox(),q)))continue;p.y=y0}   // a lip of a few px (a plate dipping under you) is stepped over, never a wall
  if(vxw>0)p.x=s.x-p.w/2-.01;else if(vxw<0)p.x=s.x+s.w+p.w/2+.01;if(!p.onGround&&ax&&Math.sign(ax)===Math.sign(vxw)){p.wallT=.1;p.wallSide=Math.sign(vxw)}p.vx=0}
 const was=p.onGround,py0=p.y;p.y+=p.vy*dt;p.onGround=false;sol=solidsNear();
 for(const s of sol)if(ov(pbox(),s)){if((p.gs||1)<0){if(s.ow)continue;if(p.vy<=0){p.y=s.y+s.h;p.vy=0;p.onGround=true}else{p.y=s.y-p.h;p.vy=0}continue}
  if(s.ow&&(p.vy<0||py0>s.y+1))continue;if(p.vy>=0){p.y=s.y;p.vy=0;p.onGround=true}else{p.y=s.y+s.h+p.h;p.vy=0}}
 ropes(dt);if(!isTwin)portalStep(dt);
 // edge slip: the drawn feet are narrower than the body box, so standing on the last few pixels of a ledge
 // would look like standing on air. If less than 8 px of the box rests on anything, slide off the edge.
 if(p.onGround&&(p.gs||1)>0){const b=pbox();const iv=[];for(const s of sol)if(Math.abs(s.y-p.y)<.6&&s.x<b.x+b.w&&s.x+s.w>b.x)iv.push([Math.max(s.x,b.x),Math.min(s.x+s.w,b.x+b.w)]);
  iv.sort((u,v)=>u[0]-v[0]);let cov=0,lo=1e9,hi=-1e9,cur=null;for(const v of iv){lo=Math.min(lo,v[0]);hi=Math.max(hi,v[1]);if(cur&&v[0]<=cur[1])cur[1]=Math.max(cur[1],v[1]);else{if(cur)cov+=cur[1]-cur[0];cur=[...v]}}if(cur)cov+=cur[1]-cur[0];
  if(cov>0&&cov<3){const d=(lo+hi)/2<p.x?-1:1;p.x=d<0?hi+p.w/2+.05:lo-p.w/2-.05;p.onGround=false;p.vx=0;p.vy=Math.max(p.vy,80);p.slipT=.14;p.slipDir=d}}
 if(p.onGround&&!was){p.landT=0;p.landOn=null;for(const pc of Object.values(L.pieces))if(pc.def.impact&&onTop(pc))p.landOn=pc.id}else p.landT=(p.landT??9)+dt;
 if(p.onGround&&!was){SFX.land();p.sx=1.2;p.sy=.8}p.sx+=(1-p.sx)*Math.min(1,dt*14);p.sy+=(1-p.sy)*Math.min(1,dt*14);
 if(p.onGround&&Math.abs(p.vx)>20){p.stepT+=dt;p.step=Math.floor(p.stepT*22)%5;{const o=p.ph||0;p.ph=o+Math.abs(p.vx)*dt/(1.16*T)*2*Math.PI;if(Math.floor(p.ph/Math.PI)!==Math.floor(o/Math.PI))SFX.step()}}else{p.stepT=0;p.step=0;p.ph=0}
 p.still=(p.onGround&&Math.abs(p.vx)<10)?p.still+dt:0;
 // triggers: touch an invisible tile and its pieces swing
 const b=pbox();for(const tr of L.trig){if(!tr.enabled||tr.fired)continue;const [c,r,w=1,h=1]=tr.r;const tb={x:X0+c*T,y:Y0+r*T,w:w*T,h:h*T};
  if(!ov(b,tb)){tr.acc=0;continue}if(tr.cond==='ground'&&!p.onGround)continue;if(tr.cond==='air'&&p.onGround)continue;
  if(tr.cond==='still'){if(p.still<(tr.wait||.35))continue}
  if(tr.cond==='dark'){if(Math.abs(p.x-dX())<(tr.dist||2.3)*T){tr.acc=0;continue}tr.acc+=dt;if(tr.acc<(tr.wait||.2))continue} // standing outside the spotlight
  fire(tr)}
 // pull cords: touch the cord anywhere - the line or the tassel - and it is pulled (low 'tassel' cords only by the tassel)
 if(L.def.cords){L.cs=L.cs||{};L.def.cords.forEach((k,i)=>{const x=X0+k.x*T+T/2,ty=Y0+k.y*T,y0=k.tassel?ty-3:Y0+k.top*T;const hb={x:x-7,y:y0,w:14,h:ty+13-y0};
  L.ct=L.ct||{};const inside=ov(b,hb);if(!inside){L.ct[i]=0;return}if(L.ct[i])return;L.ct[i]=1;   // one pull per touch
  if(L.cs[i]&&G.lvlTime<L.cs[i]){if(k.fire2&&G.lvlTime>=(L.cs2||{})[i]){fire({fire:k.fire2});L.cs[i]=0}return}
  L.cs[i]=k.rearm?G.lvlTime+k.rearm:1e9;L.cs2=L.cs2||{};L.cs2[i]=G.lvlTime+(k.grace||.3);SFX.slide&&SFX.slide();fire({fire:k.fire})})}
 const hz=hazards();if(hz){die(hz);return}
 {const dp=L.pieces['@'];if(dp&&dp.pending&&Math.abs(p.x-dX())<1.1*T&&Math.abs(p.y-dY())<2*T)doorJump(dp)}
 if(isTwin){if(p.onGround&&Math.abs(p.x-L.twX)<14&&Math.abs(p.y-L.twY)<10){p.in=1;SFX.door();if(!TW.wait)return}return}
 const dq=L.def.doorTurn&&(L.turns||[]).find(u=>u.def.id===L.def.doorTurn);if(p.onGround&&Math.abs(p.x-dX())<14&&Math.abs(p.y-dY())<10&&!L.doorShut&&!(dq&&dq.st!=='flat')&&!(L.pieces['@']&&L.pieces['@'].moving)){if(TW&&!TW.in){if(!p.in){p.in=1;SFX.door()}return}winLevel()}}
const shrink=b=>({x:b.x+2,y:b.y+2,w:b.w-4,h:b.h-4});
// safety net: whatever moved, a hero who ends up inside something solid is crushed, never hidden inside it
function stuck(){return !p.dead&&solidsNear().some(s=>!s.ow&&ov(shrink(pbox()),s))}
/* THE STAGE CLOCK (door 11): the set runs on its own clock, and the clock is wired to you. Each level says how:
   'move' - it ticks while you move (run or fly); stand still and the whole stage freezes.
   'still' - the other way round: it ticks only while you stand still on the ground.
   'air' - it ticks only while you're in the air: every jump is one tick.
   'rewind' - run right and it runs forward, run left and it runs BACKWARDS; in the air it holds.
   'floors' - each floor of the house has its own wiring (clock.floors: [[topRow,mode],...]).
   Pieces with a `clk` track are a pure function of the clock, so they can run backwards too. */
/* THE HUNTER (door 11): a flying saw that comes straight for you, through the set - walls don't stop it. It
   enters after `delay`, at `speed` tiles/s, gaining `accel` per second up to `max`. A hunter with `look` freezes
   while you face it. Touch it and you're cut. */
/* BUZZ SAWS (door 12): round blades that live. Each has a path - fixed, a line it slides along, a pendulum swing,
   an orbit round a hub, or a roll that starts when you trip it - and a size that can change: `pulse` swells it on a
   beat, `swell` swells it the moment you trip it. `flip` makes its motion run backwards from the moment you trip it. */
/* PORTALS (door 11): two linked gates. Walk into one and you come out of the other, with all your speed. They can
   move, and a trigger can re-link them (fire [id,0,'link:other']). */
function portalStep(dt){if(p.pcd>0)p.pcd-=dt;const b=pbox(),cx=p.x,cy=p.y-p.h/2;let inAny=null;
 for(const pc of Object.values(L.pieces)){if(pc.kind!=='portal')continue;const r=prect(pc);if(cx>r.x+3&&cx<r.x+r.w-3&&cy>r.y&&cy<r.y+r.h){inAny=pc;break}}
 if(!inAny){p.pin=null;return}if(p.pin===inAny.id||p.pcd>0)return;const Q=L.pieces[inAny.link||inAny.def.link];if(!Q)return;const r=prect(inAny),q=prect(Q);
 {const d=Math.sign(p.vx)||p.face||1;p.x=q.x+q.w/2+d*q.w/2}p.y=q.y+q.h-(r.y+r.h-p.y);p.pin=Q.id;p.pcd=.15;if(inAny.def.on&&!inAny.onUsed){inAny.onUsed=1;fire({fire:inAny.def.on})}SFX.zip&&SFX.zip();for(let i=0;i<10;i++)G.parts&&G.parts.push&&0}
function drawPortals(c){const ps=L.pieces;
 // a small square of nested outlines in the stage's own ink, like a target. A square you can go into keeps drawing its
 // rings inward; a square that only lets you out stands still.
 for(const id in ps){const pc=ps[id];if(pc.kind!=='portal'||pc.def.hidden)continue;const r=prect(pc),lk=ps[pc.link||pc.def.link];
  const s0=Math.round(Math.min(r.w,r.h)-6),x=Math.round(r.x+r.w/2-s0/2),y=Math.round(r.y+r.h-s0-1);c.save();c.strokeStyle=c.fillStyle=L.def.ground||INK;c.lineWidth=2;
  const ph=lk?(G.lvlTime*1.6)%1:0;
  for(let k=0;k<3;k++){const f=1-(k+ph)/3,d=Math.round(s0*f);if(d<4)continue;const o=Math.round((s0-d)/2);c.strokeRect(x+o+1,y+o+1,d-2,d-2)}
  c.fillRect(x+s0/2-2,y+s0/2-2,4,4);c.restore()}}
/* FAKE DOORS (door 12): look exactly like the exit. Reach one and it was never a door. */
function fakeStep(){if(!L.def.fakes||p.dead)return;for(const f of L.def.fakes){const fx=X0+f[0]*T+T/2,fy=Y0+f[1]*T;if(Math.abs(p.x-fx)<10&&Math.abs(p.y-fy)<6){G.shake=Math.max(G.shake,.3);die('spikes');return}}}
function drawFakes(c){if(!L.def.fakes)return;const s={x:L.doorX,y:L.doorY,f:L.doorFall,o:L.doorOpen,d:L.pieces['@']};delete L.pieces['@'];
 for(const f of L.def.fakes){L.doorX=X0+f[0]*T+T/2;L.doorY=Y0+f[1]*T;L.doorFall=0;L.doorOpen=s.o;drawDoor0(c)}L.doorX=s.x;L.doorY=s.y;L.doorFall=s.f;L.doorOpen=s.o;if(s.d)L.pieces['@']=s.d}
function buzzStep(){const T0=G.lvlTime;for(const pc of Object.values(L.pieces)){if(pc.kind!=='buzz')continue;const b=pc.def.bz;let t=T0;
 if(b.flip&&pc.at!==undefined&&t>pc.at)t=2*pc.at-t;const P=b.p||1,q=2*Math.PI*(t+(b.ph||0))/P;let [x,y]=b.c;
 if(b.path==='line'){const f=.5-.5*Math.cos(q);x+=(b.to[0]-x)*f;y+=(b.to[1]-y)*f}
 else if(b.path==='swing'){const a=(b.amp||.6)*Math.sin(q);x+=b.len*Math.sin(a);y+=b.len*Math.cos(a)}
 else if(b.path==='orbit'){const a=q*(b.dir||1);x+=b.len*Math.cos(a);y+=b.len*Math.sin(a)}
 else if(b.path==='roll'&&pc.at!==undefined){const d=Math.max(0,T0-pc.at-(b.wait||0))*b.vx;x+=b.stop!==undefined?Math.sign(b.vx)*Math.min(Math.abs(d),Math.abs(b.stop-b.c[0])):d}
 let sw=0;if(b.pulse){const [ev,hold,ph]=b.pulse,m=((T0+(ph||0))%ev+ev)%ev;sw=Math.max(0,Math.min(1,m/.12,(hold-m)/.12))}
 if(b.swell&&pc.at!==undefined){const m=T0-pc.at-(b.swell[0]||0);let v=Math.max(0,Math.min(1,m/.12));if(b.swell[1]&&m>b.swell[1])v=Math.max(0,1-(m-b.swell[1])/.2);sw=Math.max(sw,v);if(b.swell[2]&&m>b.swell[1]+.2){const mm=(m-b.swell[1]-.2)%b.swell[2];sw=Math.max(sw,mm>b.swell[2]-b.swell[1]?Math.min(1,(mm-(b.swell[2]-b.swell[1]))/.12):0)}}
 if(sw>.5&&!(pc.sw>.5))SFX.zip&&SFX.zip();pc.sw=sw;pc.bx=X0+x*T;pc.by=Y0+y*T;pc.br=((b.r0||.45)+((b.r1||b.r0||.45)-(b.r0||.45))*sw)*T;pc.spin=T0*(b.spin||11)}}
function drawBuzz(c){for(const pc of Object.values(L.pieces)){if(pc.kind!=='buzz'||pc.bx===undefined)continue;const b=pc.def.bz,R=pc.br;
 if(b.path==='swing'||b.path==='orbit'){c.strokeStyle='#8f8576';c.lineWidth=3;c.beginPath();c.moveTo(X0+b.c[0]*T,Y0+b.c[1]*T);c.lineTo(pc.bx,pc.by);c.stroke();c.fillStyle=L.def.ground||INK;c.beginPath();c.arc(X0+b.c[0]*T,Y0+b.c[1]*T,5,0,7);c.fill()}
 c.save();c.translate(pc.bx,pc.by);c.rotate(pc.spin);c.fillStyle=L.def.ground||INK;c.beginPath();const n=Math.max(10,Math.round(R/2.2));
 for(let i=0;i<n;i++){const a=i*2*Math.PI/n;c.lineTo(Math.cos(a)*R,Math.sin(a)*R);c.lineTo(Math.cos(a+Math.PI/n)*R*.8,Math.sin(a+Math.PI/n)*R*.8)}c.closePath();c.fill();
 c.fillStyle=pc.sw>.05?'#e0482f':'#e9dcc4';c.beginPath();c.arc(0,0,Math.max(4,R*.26),0,7);c.fill();c.fillStyle=L.def.ground||INK;c.fillRect(-1.5,-R*.22,3,R*.44);c.restore()}}
function huntStep(dt){for(const pc of Object.values(L.pieces)){if(pc.kind!=='hunter')continue;const h=pc.def.hunt;
 if(pc.hx===undefined){pc.hx=pc.x+pc.w/2;pc.hy=pc.y+pc.h/2;pc.spin=0}
 if(G.lvlTime<(h.delay||0)||p.dead||p.in){pc.live=G.lvlTime>=(h.delay||0)&&pc.live;continue}
 if(!pc.live){pc.live=true;SFX.zip&&SFX.zip()}
 const tx=p.x,dx0=tx-pc.hx,ty=p.y-p.h/2-(h.look&&Math.abs(dx0)>1.3*T?T*1.05:0),dx=dx0,dy=ty-pc.hy,d=Math.hypot(dx,dy)||1;   // a watcher hovers at head height until it's on you
 const fz=!!h.look&&Math.sign(dx)===-(p.face||1)&&Math.abs(dx)>4;   // you're looking at it
 if(pc.frozen&&!fz)pc.wake=.4;pc.frozen=fz;if(pc.wake>0)pc.wake-=dt;
 let v=Math.min(h.max||99,(h.speed||3)+(h.accel||0)*(G.lvlTime-(h.delay||0)))*T;if(pc.frozen||pc.wake>0)v=0;
 pc.hx+=dx/d*Math.min(d,v*dt);pc.hy+=dy/d*Math.min(d,v*dt);pc.spin+=dt*(pc.frozen?0:14);pc.ox=pc.hx-pc.w/2-pc.x;pc.oy=pc.hy-pc.h/2-pc.y}}
function drawHunters(c){for(const pc of Object.values(L.pieces)){if(pc.kind!=='hunter'||pc.hx===undefined)continue;const R=pc.w/2-1;c.save();c.translate(pc.hx,pc.hy);
 if(!pc.live){c.globalAlpha=.35}c.rotate(pc.spin);c.fillStyle=pc.frozen?'#7c8796':(L.def.ground||INK);c.beginPath();
 for(let i=0;i<20;i++){const q=i*Math.PI/10;c.lineTo(Math.cos(q)*R,Math.sin(q)*R);c.lineTo(Math.cos(q+.16)*R*.8,Math.sin(q+.16)*R*.8)}c.closePath();c.fill();
 c.rotate(-pc.spin);c.fillStyle=pc.frozen?'#cfd6df':'#d23a2a';c.beginPath();c.arc(0,0,R*.32,0,7);c.fill();
 const ex=Math.max(-1,Math.min(1,(p.x-pc.hx)/80)),ey=Math.max(-1,Math.min(1,(p.y-p.h/2-pc.hy)/80));c.fillStyle='#120c0c';c.beginPath();c.arc(ex*R*.13,ey*R*.13,R*.13,0,7);c.fill();c.restore()}}
function clockMode(){const c=L.def.clock;if(c.floors){if(p.onGround||L.lastFy===undefined)L.lastFy=(p.y-Y0)/T;const fy=L.lastFy;   // in the air you keep the wiring of the floor you jumped from
 for(const [row,m] of c.floors)if(fy<=row+.05)return m;return c.floors[c.floors.length-1][1]}return c.mode}
function clockRate(){if(p.dead||p.in)return 0;const m=clockMode(),run=Math.abs(p.vx)>25,air=!p.onGround;
 const S=L.def.clock.slow??.15;if(m==='move')return run||air?1:S;if(m==='still')return !run&&!air?1:S;if(m==='air')return air?1:S;if(m==='rewind')return air?0:run?Math.sign(p.vx):0;return 1}
function clkAt(pc,W){const c=pc.def.clk,P=c.p;let t=((W+(c.ph||0))%P+P)%P;if(c.arm){t=pc.aw===undefined?0:Math.max(0,Math.min(c.k[c.k.length-1][0],W-pc.aw));const k=c.k;let i=1;while(i<k.length-1&&k[i][0]<t)i++;const a=k[i-1],b=k[i];let f=b[0]>a[0]?Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0]))):1;if(b[3]==='s')f=f*f*(3-2*f);else if(b[3]==='i')f=f*f;return [(a[1]+(b[1]-a[1])*f)*T,(a[2]+(b[2]-a[2])*f)*T]}const k=c.k;let a=k[k.length-1],b=k[0],ta=a[0]-P,tb=b[0];
 for(let i=0;i<k.length;i++){if(k[i][0]>t){b=k[i];tb=b[0];a=i?k[i-1]:k[k.length-1];ta=i?a[0]:a[0]-P;break}if(i===k.length-1){a=k[i];ta=a[0];b=k[0];tb=b[0]+P}}
 let f=tb>ta?(t-ta)/(tb-ta):1;if(b[3]==='s')f=f*f*(3-2*f);else if(b[3]==='i')f=f*f;return [(a[1]+(b[1]-a[1])*f)*T,(a[2]+(b[2]-a[2])*f)*T]}
function clockStep(dt){const r=clockRate();const w0=L.W||0;L.W=w0+r*dt;if(Math.floor(L.W*4)!==Math.floor(w0*4))SFX.tick&&SFX.tick();L.wr=(L.wr||0)+(r-(L.wr||0))*Math.min(1,dt*12);
 for(const pc of Object.values(L.pieces)){if(!pc.def.clk)continue;const old=prect(pc),[x,y]=clkAt(pc,L.W),wasY=pc.oy;pc.ox=x;pc.oy=y;
  if(pc.def.slam&&r!==0&&y>wasY+.5&&pc.lastDY<=0)0;if(pc.def.slam&&pc.oy>=pc.def.slam*T-1&&wasY<pc.def.slam*T-1){SFX.slam&&SFX.slam();G.shake=Math.max(G.shake,.08)}
  if(pc.kind==='block')pushFrom(pc,old);if(p.dead)return}}
function drawClock(c){if(!L.def.clock)return;const r=L.wr||0,a=(L.W||0)*Math.PI;
 if(Math.abs(r)<.5){c.save();c.strokeStyle='rgba(150,205,255,.95)';c.lineWidth=2.5;c.setLineDash([5,4]);for(const pc of Object.values(L.pieces)){if(!pc.def.clk)continue;const q=prect(pc);if(pc.kind==='saw'){c.beginPath();c.arc(q.x+q.w/2,q.y+q.h/2,q.w/2+3,0,7);c.stroke()}else c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4)}c.restore()}   // the stage clock, hung over the proscenium
 if(Math.abs(r)<.5){c.fillStyle='rgba(120,150,190,.10)';c.fillRect(X0,Y0,COLS*T,ROWS*T)}else if(r<0){c.fillStyle='rgba(200,60,40,.08)';c.fillRect(X0,Y0,COLS*T,ROWS*T);c.fillStyle='rgba(120,30,20,.06)';for(let y=Y0+((L.W*90)%8+8)%8;y<Y0+ROWS*T;y+=8)c.fillRect(X0,y,COLS*T,2)}
 const pts=L.def.clock.floors?L.def.clock.floors.map(([row,m])=>[X0+4.4*T,Y0+(row-1.5)*T,m]):[[X0+18*T,Y0+(L.def.clock.y??.5)*T,L.def.clock.mode]];
 for(const [cx,cy,m] of pts){const live=clockMode()===m;c.save();c.translate(cx,cy);c.scale(L.def.clock.floors?1.35:1.9,L.def.clock.floors?1.35:1.9);c.fillStyle='#f3ead8';c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.arc(0,0,13,0,7);c.fill();c.stroke();
  for(let i=0;i<12;i++){const q=i*Math.PI/6;c.fillStyle=INK;c.fillRect(Math.cos(q)*9-1,Math.sin(q)*9-1,2,2)}
  const col=!live?'#8a8a8a':r>.5?'#c0392b':r<-.5?'#2f7fd1':'#555';c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();c.moveTo(0,0);c.lineTo(Math.sin(a)*10,-Math.cos(a)*10);c.stroke();
  c.lineWidth=1.6;c.beginPath();c.moveTo(0,0);c.lineTo(Math.sin(a/12)*6,-Math.cos(a/12)*6);c.stroke();
  // the wiring, drawn as a tiny glyph under the clock: a running figure, a standing figure, a jump arc, or the two arrows
  c.strokeStyle=INK;c.fillStyle=INK;c.lineWidth=2;c.translate(22,0);
  if(m==='move'){c.beginPath();c.moveTo(-6,0);c.lineTo(6,0);c.moveTo(2,-4);c.lineTo(6,0);c.lineTo(2,4);c.stroke()}
  else if(m==='still'){c.fillRect(-5,-4,3,8);c.fillRect(2,-4,3,8)}
  else if(m==='air'){c.beginPath();c.arc(0,4,7,Math.PI,0);c.stroke();c.beginPath();c.moveTo(4,0);c.lineTo(7,4);c.lineTo(10,0);c.stroke()}
  else if(m==='rewind'){c.beginPath();c.moveTo(-1,-4);c.lineTo(-7,0);c.lineTo(-1,4);c.moveTo(7,-4);c.lineTo(1,0);c.lineTo(7,4);c.stroke()}
  c.restore()}}
function drawSaw(c,r){const cx=r.x+r.w/2,cy=r.y+r.h/2,R=r.w/2-1,a=(L.W||0)*9;c.save();c.translate(cx,cy);c.rotate(a);c.fillStyle=L.def.ground||INK;c.beginPath();
 for(let i=0;i<16;i++){const q=i*Math.PI/8;c.lineTo(Math.cos(q)*R,Math.sin(q)*R);c.lineTo(Math.cos(q+.2)*R*.78,Math.sin(q+.2)*R*.78)}c.closePath();c.fill();
 c.fillStyle='#e9dcc4';c.beginPath();c.arc(0,0,R*.28,0,7);c.fill();c.fillStyle=L.def.ground||INK;c.fillRect(-1.5,-R*.25,3,R*.5);c.restore()}
function movePiece(pc,dt){const old=prect(pc);pc.t=Math.min(1,pc.t+dt/pc.dur);const k=pc.kind==='block'&&(pc.def.ease||L.def.ease)&&!(pc.def.lin&&pc.def.lin.includes(pc.si))?(pc.ty>pc.fy?pc.t*pc.t:pc.t*pc.t*(3-2*pc.t)):pc.t;pc.ox=pc.fx+(pc.tx-pc.fx)*k;pc.oy=pc.fy+(pc.ty-pc.fy)*k;
 if(pc.t>=1){pc.moving=false;if(pc.def.slam){SFX.slam();G.shake=Math.max(G.shake,typeof pc.def.slam==='number'?pc.def.slam:.08)}}
 pushFrom(pc,old);if(TW&&!TW.in&&!TW.dead&&!p.dead){twinDo(()=>{pushFrom(pc,old);if(stuck())die('crush')})}}
function pushFrom(pc,old){if((pc.kind!=='block'&&!(pc.kind==='beam'&&pc.on))||p.dead)return;const nr=prect(pc),dx=nr.x-old.x,dy=nr.y-old.y;let b=pbox();
 const riding=p.onGround&&Math.abs(b.y+b.h-old.y)<3&&b.x+b.w>old.x+1&&b.x<old.x+old.w-1;
 if(riding){if(pc.def.carry)p.x+=dx;if(dy<0||pc.def.carry||((pc.def.cw||pc.cwB)&&!solidsNear(pc).some(s=>Math.abs(s.y-p.y)<.6&&s.x<b.x+b.w&&s.x+s.w>b.x)))p.y+=dy}
 if(pc.kind==='beam')return;
 b=pbox();if(!ov(b,nr)){if(riding&&solidsNear(pc).some(s=>ov(shrink(b),s)))die('crush');return}
 if(dy>0&&!riding&&p.y>Y0+L.floor*T+4)return; // already falling in a pit: a board dropping past doesn't shove you around
 if(pc.def.dash&&Math.abs(dx)>=Math.abs(dy)&&Math.abs(dx)>0){p.x=dx>0?nr.x+nr.w+p.w/2+.01:nr.x-p.w/2-.01;G.shake=Math.max(G.shake,.3);die('crush');return}   // a dashing flat doesn't shove, it flattens you
 if(Math.abs(dx)>=Math.abs(dy)){p.x=dx>0?nr.x+nr.w+p.w/2+.01:nr.x-p.w/2-.01}
 else if(dy<0){p.y=nr.y;p.vy=Math.min(p.vy,0);p.onGround=true}else{p.y=nr.y+nr.h+p.h+.01;p.vy=Math.max(p.vy,0)}
 b=pbox();if(solidsNear(pc).some(s=>ov(b,s)))die('crush')}
/* COUNTERWEIGHTS: two pieces hung on one rope over the flies. Stand on one end and it sinks while the other rises,
   at the rope's rate; step off and they stay (or swing back to level if the pair is set to `rest`). */
function onTop(pc){if(!p.onGround||p.dead)return false;const r=prect(pc),b=pbox();return Math.abs(b.y+b.h-r.y)<3&&p.x>r.x&&p.x<r.x+r.w}
function cwStep(dt){for(const a of Object.values(L.pieces)){const d=a.def;if(!d.cw)continue;const b=L.pieces[d.cw]||null;   // no partner: the rope runs offstage to a weight we never see
  const rate=(d.rate||2)*T*dt,dn=(d.down??3)*T,up=(d.up??3)*T,k=d.ratio||1;let s=a.cs||0;const s0=s;const la=onTop(a)&&(!d.still||p.still>d.still)&&(!d.impact||(p.landT<.22&&p.landOn===a.id)),lb=!!b&&onTop(b);
  if(la&&!lb)s+=rate;else if(lb&&!la)s-=rate;else if(d.rest)s-=Math.sign(s)*Math.min(Math.abs(s),d.rest*T*dt);
  if(a.rel)s-=(d.pull||8)*T*dt;   // the sandbag is cut loose: it drops and yanks this end up, whatever stands on it
  s=Math.max(-up,Math.min(dn,s));if(s===s0)continue;a.cs=s;
  if(!a.moved){a.moved=true;reveal(a);a.startT=G.lvlTime}if(b&&!b.moved){b.moved=true;reveal(b);b.startT=G.lvlTime}
  const oa=prect(a);a.oy=d.plate?Math.min(3,Math.max(0,s)):s;pushFrom(a,oa);if(b){const ob=prect(b);b.oy=-s*k;pushFrom(b,ob)}if(!G.creak||G.lvlTime-G.creak>.35){G.creak=G.lvlTime;SFX.slide()}}}
function drawRopes(c){let i=0;for(const a of Object.values(L.pieces)){const d=a.def;if(!d.cw)continue;const b=L.pieces[d.cw]||a;
  const ra=prect(a),rb=prect(b),top=Y0+(L.def.ropeRow??L.top??2)*T+8+i*7;i++;const ax=ra.x+ra.w/2,bx=rb.x+rb.w/2,by=b.kind==='spike'?rb.y+rb.h:b.def.look==='velvet'?Math.max(top,rb.y):rb.y;
  c.strokeStyle='rgba(226,176,74,.85)';c.lineWidth=2;c.beginPath();c.moveTo(ax,ra.y);c.lineTo(ax,top);
  if(d.hide){c.lineTo(ax+(bx>ax?1:-1)*40,top-30)}else{c.lineTo(bx,top);c.lineTo(bx,by)}c.stroke();
  c.fillStyle=INK;for(const x of d.hide?[ax]:[ax,bx]){c.beginPath();c.arc(x,top,5,0,7);c.fill();c.strokeStyle='rgba(226,176,74,.85)';c.lineWidth=2;c.stroke()}}}
function restartLevel(){loadLevel(L.id);G.state='play';SFX.spawn()}
const dTq=()=>L.def.doorTurn&&(L.turns||[]).find(u=>u.def.id===L.def.doorTurn);
const dX=()=>L.doorX+(L.pieces['@']?L.pieces['@'].ox:0)+((dTq()||{}).ox||0)*T,dY=()=>L.doorY+(L.pieces['@']?L.pieces['@'].oy:0)+((dTq()||{}).oy||0)*T;
function winLevel(){G.state='exit';G.exitT=0;SFX.door();SAVE.done[L.id]=1;persist();
 const d=DOORS.find(dd=>dd.levels.includes(L.id));G.last={id:L.id,time:G.lvlTime,deaths:G.deaths[L.id]||0,actDone:d.levels.indexOf(L.id)===d.levels.length-1,act:DOORS.indexOf(d)};
 const dd=G.last.deaths;G.last.tier=dd<=2?2:dd<=9?1:0;G.last.stars=dd===0?5:dd<=2?4:dd<=5?3:dd<=10?2:1;G.last.review=review(G.last);
 G.bowX=p.x;G.roses=[];const n=[0,2,5][G.last.tier];for(let i=0;i<n;i++){const sx=X0+80+Math.random()*(COLS*T-160);G.roses.push({x:sx,y:Y0+ROWS*T+20,tx:dX()+(i-(n-1)/2)*26+(Math.random()-.5)*10,t0:.35+i*.09+Math.random()*.05,rot:Math.random()*6,spin:(Math.random()-.5)*14,landed:false})}
 if(G.last.tier===0){G.tomato={x:X0+COLS*T*(.3+Math.random()*.4),tx:dX()+(Math.random()<.5?-1:1)*(46+Math.random()*20),t0:.5};SFX.wah()}else G.tomato=null}
/* a critic's notice for the curtain: stars from your falls, one line, an invented paper */
const NOTICES={5:['A flawless debut.','Not one misstep. Suspicious.','The boards barely knew she was there.'],4:['Nearly perfect. Nearly.','A confident turn with one wobble.','Poise, mostly.'],
 3:['Uneven, but the ending lands.','Found her feet eventually.','A bumpy opening night.'],2:['Fell with real commitment.','The trapdoors stole the show.','Bold choices. Many of them wrong.'],
 1:['We came for the falls. We stayed for the falls.','A tragedy, in several parts.','The floor gave the better performance.']};
const PAPERS=['The Evening Prompt','Footlights Weekly','The Gallery Gazette','The Upper Circle'];
function review(l){let h=0;for(const ch of l.id+l.deaths)h=(h*31+ch.charCodeAt(0))>>>0;const pool=NOTICES[l.stars];return {line:pool[h%pool.length],paper:PAPERS[(h>>3)%PAPERS.length]}}
/* ---------- curtain call: the light tightens on you, you bow, the house claps, roses, the curtain falls ---------- */
const CRIMSON='#5E1712',GOLD='#E2B04A';
function replayIcon(c,rx,ry,a=1){G.replayBtn={x:rx-46,y:ry-46,w:92,h:92};c.save();c.globalAlpha*=a;c.strokeStyle=GOLD;c.lineWidth=5;c.lineCap='round';c.beginPath();c.arc(rx,ry,22,-Math.PI*.35,Math.PI*1.45);c.stroke();
 const ex=rx+22*Math.cos(-Math.PI*.35),ey=ry+22*Math.sin(-Math.PI*.35);c.fillStyle=GOLD;c.beginPath();c.moveTo(ex+9,ey-6);c.lineTo(ex-3,ey-12);c.lineTo(ex-2,ey+4);c.closePath();c.fill();c.restore()}
const onReplay=()=>tapAt&&G.replayBtn&&tapAt[0]>G.replayBtn.x&&tapAt[0]<G.replayBtn.x+G.replayBtn.w&&tapAt[1]>G.replayBtn.y&&tapAt[1]<G.replayBtn.y+G.replayBtn.h;
function drawCall(c){const t=G.exitT,k=Math.min(1,t/.25),x=G.bowX+(dX()-G.bowX)*Math.min(1,t/.15),y=dY();
 // the house lights go down around the spotlight
 const g=c.createRadialGradient(x,y-30,30,x,y-30,190);g.addColorStop(0,'rgba(23,16,12,0)');g.addColorStop(1,'rgba(23,16,12,'+(.62*k)+')');c.fillStyle=g;c.fillRect(X0,Y0,COLS*T,ROWS*T);
 // the rehearsals: every failed take replays at once as a faint understudy, and drops where it fell
 if(G.takes&&G.takes.length&&!L.def.noTakes){const maxLen=Math.max(...G.takes.map(q=>q.path.length)),rate=Math.max(90,maxLen/1.0),u=t-.08;
  for(const q of G.takes){const i=Math.floor(u*rate);if(i<0)continue;
   if(i<q.path.length){const [hx,hy,f,pose]=q.path[i];c.save();c.globalAlpha=.42;hero(c,hx,hy,{face:f,pose:pose===2?'jump':pose===1?'run':'stand',step:(i>>2)&1});c.restore()}
   else{const a=Math.min(1,(i-q.path.length)/12);c.strokeStyle='rgba(200,40,30,'+(.85*a)+')';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(q.x-7,q.y-27);c.lineTo(q.x+7,q.y-13);c.moveTo(q.x+7,q.y-27);c.lineTo(q.x-7,q.y-13);c.stroke()}}}
 // the bow: lean forward from the feet and come back up
 const b=t<.22?0:t<.62?Math.sin((t-.22)/.4*Math.PI/2):t<.95?Math.cos((t-.62)/.33*Math.PI/2):0;
 c.save();c.translate(x,y);c.rotate((p.face||1)*.55*b);hero(c,0,0,{face:p.face,sy:1-.06*b});c.restore();
 // roses thrown from the house, landing round your feet
 for(const r of G.roses){const u=t-r.t0;if(u<0)continue;const dur=.55,q=Math.min(1,u/dur);const px=r.x+(r.tx-r.x)*q,py=r.y+(y-r.y)*q-Math.sin(q*Math.PI)*260;
  const ang=r.rot+(q<1?r.spin*u:r.spin*dur);c.save();c.translate(px,py-3);c.rotate(q<1?ang:1.45+(r.tx%1));c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(0,16);c.stroke();
  c.fillStyle='#9C2A22';c.beginPath();c.arc(0,-1,5,0,7);c.fill();c.fillStyle=INK;c.beginPath();c.ellipse(4,8,4,2,.6,0,7);c.fill();c.restore()}
 // the audience rises along the front edge and claps
 const tier=G.last?G.last.tier:2,rise=Math.min(1,Math.max(0,(t-.15)/.3)),ry=(1-(1-rise)**3)*[.75,.55,1][tier];
 for(let i=0;i<22;i++){const hx=X0+20+i*(COLS*T-40)/21+((i*53)%17-8),bob=rise>=1?Math.abs(Math.sin(G.t*(tier===0?13:9)+i*1.7))*[6,3,5][tier]:0,hy=Y0+ROWS*T+40-ry*(58+(i*31)%14)-bob-(tier===2&&rise>=1?14:0);
  c.fillStyle='#21160F';c.beginPath();c.arc(hx,hy,17,0,7);c.fill();c.beginPath();c.ellipse(hx,hy+40,32,26,0,0,7);c.fill();
  c.strokeStyle='rgba(255,236,200,.22)';c.lineWidth=2;c.beginPath();c.arc(hx,hy,17,Math.PI*1.15,Math.PI*1.85);c.stroke()}
 // a standing ovation raises its hands; a rough night earns one tomato (it never hits you)
 if(tier===2&&rise>=1)for(let i=0;i<22;i+=2){const hx=X0+20+i*(COLS*T-40)/21+((i*53)%17-8),hy=Y0+ROWS*T+40-(58+(i*31)%14)-14-22-Math.abs(Math.sin(G.t*9+i))*8;c.fillStyle='#21160F';c.beginPath();c.arc(hx-12,hy,5,0,7);c.arc(hx+12,hy,5,0,7);c.fill()}
 const tm=G.tomato;if(tm){const u=t-tm.t0;if(u>0){const q=Math.min(1,u/.5),tx=tm.x+(tm.tx-tm.x)*q,ty=Y0+ROWS*T+(y-(Y0+ROWS*T))*q-Math.sin(q*Math.PI)*220;
  c.fillStyle='#B8321F';if(q<1){c.beginPath();c.arc(tx,ty-6,7,0,7);c.fill()}else{c.beginPath();c.ellipse(tm.tx,y-2,14,4,0,0,7);c.fill();for(let k=0;k<5;k++){c.beginPath();c.arc(tm.tx+(k-2)*7,y-5-(k%2)*4,2.5,0,7);c.fill()}}}}}
// the curtain: crimson velvet with folds and a gold fringe; it falls between scenes and rises on the next
let FOLDS=null;function folds(c){if(FOLDS)return FOLDS;const g=c.createLinearGradient(X0,0,X0+COLS*T,0),n=24;for(let i=0;i<n;i++){const a=i/n,b2=(i+.5)/n;g.addColorStop(a,'#3E0E0B');g.addColorStop(Math.min(1,b2),CRIMSON);}g.addColorStop(1,'#3E0E0B');return FOLDS=g}
function drawCurtain(c,k){if(k<=0)return;const e=ease3(k),h=ROWS*T*e+24,sway=Math.sin(G.t*2.2)*3*(1-e);
 c.save();c.beginPath();c.rect(X0,Y0,COLS*T,ROWS*T);c.clip();c.fillStyle=folds(c);c.beginPath();c.moveTo(X0,Y0);c.lineTo(X0+COLS*T,Y0);
 const scal=48;let x=X0+COLS*T;c.lineTo(x,Y0+h);for(;x>X0;x-=scal){c.quadraticCurveTo(x-scal/2,Y0+h+12+sway,x-scal,Y0+h)}c.closePath();c.fill();
 c.strokeStyle=GOLD;c.lineWidth=4;c.beginPath();x=X0+COLS*T;c.moveTo(x,Y0+h);for(;x>X0;x-=scal)c.quadraticCurveTo(x-scal/2,Y0+h+12+sway,x-scal,Y0+h);c.stroke();
 c.fillStyle='rgba(0,0,0,.28)';c.fillRect(X0,Y0,COLS*T,18);c.restore()}

/* ---------- drawing ---------- */
let LAYER=null;
function buildLayer(){const o=document.createElement('canvas');o.width=Math.round(W*S);o.height=Math.round(H*S);const c=o.getContext('2d');c.setTransform(S,0,0,S,0,0);
 const GND=L.def.ground||INK;c.fillStyle=GND;c.fillRect(0,0,W,H);
 if(L.def.flat){c.fillStyle=L.def.flat;c.fillRect(X0,Y0,COLS*T,ROWS*T)}else{
 // the lit screen behind everything
 const g=c.createLinearGradient(0,Y0,0,Y0+ROWS*T);g.addColorStop(0,SCR.a);g.addColorStop(.55,SCR.b);g.addColorStop(1,SCR.c);c.fillStyle=g;c.fillRect(X0,Y0,COLS*T,ROWS*T);
 const lamp=c.createRadialGradient(700,230,20,700,230,620);lamp.addColorStop(0,SCR.hi);lamp.addColorStop(.4,'rgba(255,255,255,.18)');lamp.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=lamp;c.fillRect(X0,Y0,COLS*T,ROWS*T);
 // far scenery: soft shadows of puppets held away from the screen
 const far=new Path2D();far.moveTo(X0,Y0+14*T);for(let x=X0;x<=X0+COLS*T;x+=16)far.lineTo(x,Y0+12.2*T+22*Math.sin(x*.007+(L?L.id.length:1))+9*Math.sin(x*.019));far.lineTo(X0+COLS*T,Y0+14*T);far.closePath();
 c.save();c.shadowColor=SCR.far;c.shadowBlur=14*S;c.shadowOffsetX=4000*S;c.translate(-4000,0);c.fill(far);c.restore();
 c.globalAlpha=.05;c.fillStyle='#000';for(let x=X0;x<X0+COLS*T;x+=3)c.fillRect(x,Y0,1,ROWS*T);c.globalAlpha=1;
 // set dressing, far behind the action: a lighting truss with its lamps, fly battens on lines, and the drapes at each side
 {const l0=X0+(L.def.room?L.def.room.l+1:6)*T,r0=X0+(L.def.room?L.def.room.r:30)*T,top=Y0+2*T;c.save();c.globalAlpha=.16;c.fillStyle=INK;c.strokeStyle=INK;
  const ty=top+18;c.fillRect(l0,ty,r0-l0,4);c.fillRect(l0,ty+12,r0-l0,2);c.lineWidth=1.5;for(let x=l0;x<r0;x+=24){c.beginPath();c.moveTo(x,ty+4);c.lineTo(x+12,ty+12);c.lineTo(x+24,ty+4);c.stroke()}
  for(let x=l0+60;x<r0-40;x+=118){c.fillRect(x,ty+14,4,8);c.beginPath();c.moveTo(x-7,ty+22);c.lineTo(x+11,ty+22);c.lineTo(x+14,ty+40);c.lineTo(x-10,ty+40);c.fill()}
  for(const by of [top+72,top+104]){c.fillRect(l0+40,by,r0-l0-80,3);for(let x=l0+60;x<r0-60;x+=150){c.fillRect(x,top,1,by-top)}}
  c.globalAlpha=.22;for(const [x,d] of [[l0,1],[r0,-1]]){c.beginPath();c.moveTo(x,top);c.lineTo(x+d*46,top);for(let k=0;k<=6;k++){const yy=top+k*40;c.quadraticCurveTo(x+d*(30+(k%2)*14),yy+20,x+d*(26+((k+1)%2)*12),yy+40)}c.lineTo(x,top+280);c.closePath();c.fill()}
  c.restore()}
 }
 // ink: every solid tile and spike
 c.fillStyle=GND;for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const ch=L.g[y][x],px=X0+x*T,py=Y0+y*T;
  if(ch==='#'){const op=y>0&&L.g[y-1][x]!=='#',q=Math.max(.6,1.5/S);c.fillRect(px-q,op?py:py-q,T+2*q,op?T+q:T+2*q)}
  else if(ch==='^'||ch===';'){c.beginPath();c.moveTo(px,py+T);c.lineTo(px+T/4,py+T-14);c.lineTo(px+T/2,py+T);c.lineTo(px+3*T/4,py+T-14);c.lineTo(px+T,py+T);c.fill()}
  else if(ch==='v'){c.beginPath();c.moveTo(px,py);c.lineTo(px+T/4,py+14);c.lineTo(px+T/2,py);c.lineTo(px+3*T/4,py+14);c.lineTo(px+T,py);c.fill()}
  else if(ch==='<')spikeAt(c,px,py,'left');else if(ch==='>')spikeAt(c,px,py,'right')}
 // a hairline of light along every top edge, so ground reads crisply

 c.fillStyle=GND;c.fillRect(0,0,W,Y0);c.fillRect(0,Y0+ROWS*T,W,H);c.fillRect(0,0,X0,H);c.fillRect(X0+COLS*T,0,W,H);
 LAYER=o}
/* The goal is not a door: it is your mark, a cross of tape on the stage, lit by a spotlight from the rig above. */
/* The exit is a stage door standing on the boards: an open doorway with light spilling out, ink frame, leaf ajar. */
function doorSupported(x,y){if(tileAt(x,y+3)==='#')return true;for(const q of Object.values(L.pieces)){if(q.kind!=='block'&&q.kind!=='beam')continue;const r=q.kind==='beam'?beamRect(q):prect(q);if(r&&x>=r.x&&x<=r.x+r.w&&Math.abs(r.y-y)<4)return true}return false}
function drawDoor(c){const dq=L.def.doorTurn&&(L.turns||[]).find(u=>u.def.id===L.def.doorTurn);if(dq){const g=turnGeo(dq);c.save();c.translate(g.cx,g.cy);c.rotate(dq.a);c.translate(-g.cx,-g.cy);L.doorFall=0;drawDoor0(c);c.restore();return}drawDoor0(c)}
function drawDoor0(c){const x=dX(),pulse=.85+.15*Math.sin(G.lvlTime*2.2),w=26,h=46;
 // a door never hangs in the air: if the boards under it go, it falls with them
 if(L.def.doorTurn||L.pieces['@']&&(L.pieces['@'].moving||L.pieces['@'].def.glide))L.doorFall=0;else if(!doorSupported(x,dY()+(L.doorFall||0)))L.doorFall=(L.doorFall||0)+9;const y=dY()+(L.doorFall||0);
 const glow=c.createRadialGradient(x,y-h/2,4,x,y-h/2,70);glow.addColorStop(0,'rgba(255,236,190,'+(.45*pulse*(L.doorOpen||0))+')');glow.addColorStop(1,'rgba(255,236,190,0)');c.fillStyle=glow;c.fillRect(x-70,y-h-40,140,h+44);

 // the exit: a dressing-room door with a gold star. It swings open as you come near, spilling warm light.
 const near=Math.max(0,Math.min(1,(3.2*T-Math.abs(p.x-x))/(1.6*T)));L.doorOpen=(L.doorOpen||0)+((p.dead?0:near)-(L.doorOpen||0))*.18;const op=L.doorOpen;
 const W=30,Hh=52,x0=Math.round(x-W/2),y0=Math.round(y-Hh);
 const warm=a=>`rgba(255,222,150,${a})`,S=window.DOORSTYLE??1;
 if(L.doorPoof&&G.lvlTime-L.doorPoof.t<.35){const k=(G.lvlTime-L.doorPoof.t)/.35;c.fillStyle=`rgba(20,14,12,${.55*(1-k)})`;     // dust where it vanished
  for(let n=0;n<7;n++){const a=n*2.4,r=6+k*22;c.beginPath();c.arc(L.doorPoof.x+Math.cos(a)*r,L.doorPoof.y-22+Math.sin(a)*r*.8,5*(1-k)+1,0,7);c.fill()}}
 if(S===0){c.fillStyle=INK;c.fillRect(x0-3,y0-4,W+6,Hh+4);c.fillRect(x0-7,y0-8,W+14,4);c.fillStyle=warm(.35+.65*op);c.fillRect(x0,y0,W,Hh);
  const lw=Math.max(5,Math.round(W*(1-.8*op)));c.fillStyle=INK;c.fillRect(x0,y0,lw,Hh);
  if(lw>14){const sx=x0+lw/2,sy=y0+15,R=7,k=lw/W;c.fillStyle=warm(.85);c.beginPath();for(let n=0;n<10;n++){const a=-Math.PI/2+n*Math.PI/5,r=n%2?R*.42:R;c.lineTo(sx+Math.cos(a)*r*k,sy+Math.sin(a)*r)}c.closePath();c.fill()}return}
 // 1: an arched stage door, a silhouette like the set, with warm light leaking round its edges; it swings open as you near
 const arch=(x,y,w,h)=>{c.beginPath();c.rect(x,y,w,h)};   // a plain square-topped door
 if(S===1){c.fillStyle=warm(.18+.25*op);arch(x0-6,y0-6,W+12,Hh+6);c.fill();          // halo of light behind it
  c.fillStyle=INK;arch(x0-3,y0-3,W+6,Hh+3);c.fill();
  c.fillStyle=warm(.55+.45*op);arch(x0,y0,W,Hh);c.fill();
  const lw=Math.max(4,Math.round(W*(1-.82*op)));c.save();arch(x0,y0,W,Hh);c.clip();c.fillStyle=INK;c.fillRect(x0,y0,lw,Hh);c.restore();
  c.fillStyle=warm(.6*(1-op));c.fillRect(x0+lw,y0+W/2,1,Hh-W/2);
  if(lw>12){c.fillStyle=warm(.75);c.fillRect(x0+lw-6,y0+Hh*.56,2,3)}
  c.fillStyle=INK;c.fillRect(x0-6,y-3,W+12,3);return}
 // 2: an open doorway of light, nothing else: the exit is where the light is
 if(S===2){c.fillStyle=INK;c.fillRect(x0-4,y0-4,W+8,Hh+4);c.fillStyle=warm(.85+.15*pulse);c.fillRect(x0,y0,W,Hh);
  c.fillStyle=`rgba(255,250,235,${.5+.3*op})`;c.fillRect(x0+4,y0+4,W-8,Hh-4);return}
 // 3: a plain door like the rest of the set: solid black with a lit keyhole and a bright crack under it
 if(S===3){c.fillStyle=INK;c.fillRect(x0-2,y0-2,W+4,Hh+2);const lw=Math.max(4,Math.round(W*(1-.82*op)));c.fillStyle=warm(.5+.5*op);c.fillRect(x0+lw,y0,W-lw,Hh);
  c.fillStyle=warm(.9);c.fillRect(x0,y-3,lw,2);if(lw>12){c.beginPath();c.arc(x0+lw-7,y0+Hh*.52,2.2,0,7);c.fill();c.fillRect(x0+lw-8,y0+Hh*.52,2,5)}return}
}
function drawTape(c){}
function spikeAt(c,x,y,f){c.beginPath();if(f==='up'){c.moveTo(x,y+T);c.lineTo(x+T/4,y+T-14);c.lineTo(x+T/2,y+T);c.lineTo(x+3*T/4,y+T-14);c.lineTo(x+T,y+T)}
 else if(f==='down'){c.moveTo(x,y);c.lineTo(x+T/4,y+14);c.lineTo(x+T/2,y);c.lineTo(x+3*T/4,y+14);c.lineTo(x+T,y)}
 else if(f==='left'){c.moveTo(x+T,y);c.lineTo(x+T-14,y+T/4);c.lineTo(x+T,y+T/2);c.lineTo(x+T-14,y+3*T/4);c.lineTo(x+T,y+T)}
 else{c.moveTo(x,y);c.lineTo(x+14,y+T/4);c.lineTo(x,y+T/2);c.lineTo(x+14,y+3*T/4);c.lineTo(x,y+T)}c.closePath();c.fill()}
function drawBeams(c){for(const pc of Object.values(L.pieces)){if(pc.kind!=='beam')continue;const r0=prect(pc),L0=pc.def.from==='R',lx=L0?r0.x+r0.w:r0.x,ly=r0.y+r0.h/2;
  if(pc.def.from==='U'){const bx=r0.x+r0.w/2,by=r0.y+r0.h,lit=pc.st==='grow'||pc.st==='hold'||pc.st==='shrink';   // a lamp set in the floor, shining straight up
   c.fillStyle=INK;c.fillRect(bx-12,by-6,24,8);c.fillStyle=lit?'#FFF1C9':'rgba(255,241,201,.25)';c.fillRect(bx-7,by-6,14,3);
   const left=pc.st==='hold'&&pc.def.hold!==undefined?1-pc.bt/pc.def.hold:pc.st==='grow'?1:0;c.fillStyle='rgba(23,16,12,.9)';c.fillRect(bx-12,by+4,24,4);c.fillStyle='#FFF1C9';c.fillRect(bx-12,by+4,24*left,4);
   const r=beamRect(pc);if(!r)continue;c.fillStyle='rgba(255,241,201,.18)';c.fillRect(r.x-8,r.y,r.w+16,r.h-6);c.fillStyle='rgba(255,246,220,.9)';c.fillRect(r.x,r.y,r.w,r.h-6);c.fillStyle='#fff';c.fillRect(r.x,r.y,r.w,3);continue}
  // the lamp: a dark housing bolted into the edge it shines from
  c.fillStyle=INK;const hx=L0?lx-16:lx+2;if(pc.def.gel){c.save();c.fillStyle=pc.def.gel==='B'?'#6FA8D6':'#D99A3E';c.fillRect(hx-1,ly-27,16,5);c.restore()}c.fillRect(hx,ly-22,14,20);c.fillRect(hx+(L0?10:-4),ly-16,8,12);c.fillRect(hx+5,ly-4,4,6);   // the lamp: a housing on the ledge, its lens aimed across
  let a=pc.on?1:0;if(pc.flk!==undefined){const k=G.lvlTime-pc.flk,dur=pc.flkLong?.55:.1;if(k<dur)a=((k*30|0)%2)?.15:1;else if(pc.flkLong)pc.flkLong=0}
  const GEL=(pc.def.gel||pc.def.tint)==='B'?'40,120,235':(pc.def.gel||pc.def.tint)==='A'?'255,170,60':'255,241,201';
  if(!pc.on&&!(pc.offAt))a=0;if(pc.def.grow!==undefined&&(pc.st==='dark'||pc.st==='spent'))a=0;c.fillStyle=`rgba(${GEL},${.95*a})`;c.fillRect(L0?lx-2:lx-2,ly-15,4,10);if(a<=0)continue;
  if(pc.def.grow!==undefined){const left=pc.st==='hold'&&pc.def.hold!==undefined?1-pc.bt/pc.def.hold:pc.st==='grow'?1:pc.st==='shrink'?0:0;
   c.fillStyle='rgba(23,16,12,.9)';c.fillRect(L0?lx-14:lx+3,ly-22,10,4);c.fillStyle='#FFF1C9';c.fillRect(L0?lx-14:lx+3,ly-22,10*left,4);if(pc.st==='dark'||pc.st==='spent')continue}
  const r=beamRect(pc)||(pc.on?null:r0);if(!r)continue;
  c.save();c.globalAlpha=a;const far=L0?r.x+r.w:r.x;c.fillStyle=`rgba(${GEL},.2)`;c.beginPath();c.moveTo(lx,ly-14);c.lineTo(far,r.y-12);c.lineTo(far,r.y+r.h+8);c.lineTo(lx,ly-4);c.fill();
  c.fillStyle=(pc.def.gel||pc.def.tint)?`rgba(${GEL},1)`:'rgba(255,246,220,.92)';c.fillRect(r.x,r.y,r.w,r.h);if(pc.def.gel||pc.def.tint){c.fillStyle='rgba(23,16,12,.55)';c.fillRect(r.x,r.y+r.h-2,r.w,2)}c.fillStyle='rgba(255,255,255,.95)';c.fillRect(r.x,r.y,r.w,2);c.restore()}}
// velvet: the curtains of door 7. Deep red cloth hanging in folds, with a gold fringe on the edge that leads.
// Clipped to the open stage, so a curtain waiting in the fly space or the wings slides out of the dark.
function openClip(c){if(!L.openPath){const P=new Path2D();for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(L.g[y][x]!=='#')P.rect(X0+x*T-.5,Y0+y*T-.5,T+1,T+1);L.openPath=P}c.clip(L.openPath)}
// a scenery flat (door 7): a painted wall lowered from the flies. Real windows are cut out - you see the stage
// through them, and you can stand in them; painted windows are just paint on the wall, with glass and glazing bars.
function drawFlat(c,r,d){c.save();openClip(c);const P=new Path2D();P.rect(r.x,r.y,r.w,r.h);
 for(const w of d.win||[]){P.rect(r.x+w[0]*T,r.y+w[1]*T,(w[2]-w[0]+1)*T,(w[3]-w[1]+1)*T)}c.clip(P,'evenodd');
 c.fillStyle=d.col||'#b49470';c.fillRect(r.x,r.y,r.w,r.h);c.fillStyle='rgba(60,35,20,.18)';for(let y=r.y+r.h-T;y>r.y;y-=T*.5)c.fillRect(r.x,y,r.w,1.5);
 c.fillStyle='rgba(255,240,210,.18)';c.fillRect(r.x,r.y,4,r.h);c.fillStyle='rgba(40,20,10,.35)';c.fillRect(r.x+r.w-4,r.y,4,r.h);c.fillStyle=INK;c.fillRect(r.x,r.y+r.h-5,r.w,5);
 c.restore();c.save();openClip(c);
 const frame=(w,fake)=>{const x=r.x+w[0]*T,y=r.y+w[1]*T,W=(w[2]-w[0]+1)*T,H=(w[3]-w[1]+1)*T;
  if(fake){c.fillStyle='#3b4652';c.fillRect(x,y,W,H);c.fillStyle='rgba(255,255,255,.16)';c.beginPath();c.moveTo(x+4,y+H-4);c.lineTo(x+W*.45,y+4);c.lineTo(x+W*.62,y+4);c.lineTo(x+12,y+H-4);c.fill();
   c.fillStyle=INK;c.fillRect(x+W/2-2,y,4,H);c.fillRect(x,y+H/2-2,W,4)}
  c.fillStyle=INK;c.fillRect(x-5,y-5,W+10,5);c.fillRect(x-5,y,5,H);c.fillRect(x+W,y,5,H);if(w[3]<(r.h/T-1))c.fillRect(x-7,y+H,W+14,5)};
 for(const w of d.win||[])frame(w,0);for(const w of d.fake||[])frame(w,1);c.restore()}
// a scrim (door 7): gauze painted like the stage. Lit from in front it's solid paint; when the lamp behind it flashes
// it turns see-through and shows what's back there.
function drawScrim(c,r,d){const t=G.lvlTime,b=pbox();if(d.fail!==undefined&&b.x>X0+d.fail*T)L.scrimOut=1;
 const lit=d.flash&&!L.scrimOut&&((t+(d.ph||0))%d.flash[0])<d.flash[1];const a=lit?.16:1,fy=Y0+d.floorRow*T,bot=Y0+ROWS*T+900;
 c.save();if(d.top!==undefined){c.beginPath();c.rect(r.x,Y0+d.top*T,r.w,bot);c.clip()}const P=new Path2D();P.rect(r.x,r.y,r.w,Math.min(bot,r.y+r.h)-r.y);
 if(d.radius){P.moveTo(p.x+d.radius*T,p.y-p.h/2);P.arc(p.x,p.y-p.h/2,d.radius*T,0,Math.PI*2)}
 for(const w of d.tears||[])P.rect(X0+w[0]*T,Y0+w[1]*T,(w[2]-w[0]+1)*T,(w[3]-w[1]+1)*T);
 c.clip(P,'evenodd');c.globalAlpha=a;c.fillStyle=L.def.flat;c.fillRect(r.x,r.y,r.w,fy-r.y);c.fillStyle=L.def.ground||INK;c.fillRect(r.x,fy,r.w,bot-fy);
 for(const f of d.paint||[]){   // the scene painted on the gauze - it needn't match what's behind it
  if(f.pit){c.fillStyle=L.def.flat;c.fillRect(X0+f.pit[0]*T,fy,(f.pit[1]-f.pit[0]+1)*T,2.2*T)}
  if(f.block){c.fillStyle=L.def.ground||INK;const q=f.block;c.fillRect(X0+q[0]*T,Y0+q[1]*T,(q[2]-q[0]+1)*T,(q[3]-q[1]+1)*T)}
  if(f.door!==undefined){const x0=X0+f.door*T+1,y1=Y0+(f.row??d.floorRow)*T,W=30,Hh=52;c.fillStyle=INK;c.fillRect(x0-3,y1-Hh-3,W+6,Hh+3);c.fillStyle='rgba(255,222,150,.6)';c.fillRect(x0,y1-Hh,W,Hh);c.fillStyle=INK;c.fillRect(x0,y1-Hh,Math.round(W*.86),Hh);c.fillStyle='rgba(255,222,150,.75)';c.fillRect(x0+W*.86-6,y1-Hh*.44,2,3);c.fillStyle=INK;c.fillRect(x0-6,y1-3,W+12,3)}}
 c.globalAlpha=lit?.3:.5;c.fillStyle='rgba(90,70,50,.10)';for(let x=r.x+3;x<r.x+r.w;x+=6)c.fillRect(x,r.y,1,Math.min(fy,r.y+r.h)-r.y);c.restore();
 if(r.y+r.h<fy+2*T){c.save();c.fillStyle='rgba(60,40,30,.45)';c.fillRect(r.x,r.y+r.h-3,r.w,3);c.restore()}
 if(d.radius&&!lit){c.save();const g=c.createRadialGradient(p.x,p.y-p.h/2,d.radius*T*.55,p.x,p.y-p.h/2,d.radius*T);const hx=L.def.flat,rgb=[1,3,5].map(i=>parseInt(hx.slice(i,i+2),16)).join(',');g.addColorStop(0,'rgba('+rgb+',0)');g.addColorStop(1,'rgba('+rgb+',1)');
  c.beginPath();c.rect(r.x,r.y,r.w,fy-r.y);c.clip();c.fillStyle=g;c.beginPath();c.arc(p.x,p.y-p.h/2,d.radius*T,0,7);c.fill();c.restore()}
 c.save();c.fillStyle=INK;c.fillRect(r.x-3,r.y,r.w+6,5);
 if(d.flash||d.lamp!==undefined){const lx=X0+(d.lamp??(d.rect[0]+d.rect[2])/2)*T,ly=r.y+5;c.fillRect(lx-8,ly,16,9);c.fillStyle=lit?'#ffe9a8':L.scrimOut||!d.flash?'#3a2c2c':'#7a6a4a';c.beginPath();c.arc(lx,ly+12,6,0,7);c.fill();
  if(lit){c.fillStyle='rgba(255,233,168,.10)';c.beginPath();c.moveTo(lx-6,ly+12);c.lineTo(lx-160,fy);c.lineTo(lx+160,fy);c.lineTo(lx+6,ly+12);c.fill()}}c.restore()}
function velvet(c,r,d){if(d.look==='flat'){drawFlat(c,r,d);return}if(d.look==='scrim'){drawScrim(c,r,d);return}const edge=d.edge||'down';c.save();if(!d.show&&d.kind!=='drape')openClip(c);
 if(d.look==='cloth'){   // a painted backcloth: the stage itself, painted on canvas - only the hem, the batten and a few soft folds give it away
  c.beginPath();c.rect(X0,Y0,COLS*T,ROWS*T);c.clip();c.fillStyle=L.def.flat;c.fillRect(r.x,r.y,r.w,r.h);
  for(let x=r.x+22;x<r.x+r.w;x+=29){c.fillStyle='rgba(60,40,30,.05)';c.fillRect(x,r.y,6,r.h)}
  c.fillStyle='rgba(60,40,30,.16)';c.fillRect(r.x,r.y,2,(d.floorRow!==undefined?Y0+d.floorRow*T+(r.y-(Y0+d.rect[1]*T)):r.y+r.h)-r.y);c.fillStyle=INK;c.fillRect(r.x-4,r.y,r.w+8,5);
  const fy=d.floorRow!==undefined?Y0+d.floorRow*T+(r.y-(Y0+d.rect[1]*T)):r.y+r.h;   // a painted floor rides up with the cloth
  if(d.floorRow!==undefined){c.fillStyle=L.def.ground||INK;c.fillRect(r.x,fy,r.w,r.y+r.h-fy)}
  c.fillStyle='rgba(60,40,30,.28)';c.fillRect(r.x,fy-5,r.w,2);
  if(d.paint!==undefined){const px=r.x+d.paint*T+T/2,py=fy,W=30,Hh=52,x0=Math.round(px-W/2),y0=py-Hh;
   c.fillStyle='rgba(255,222,150,.18)';c.fillRect(x0-6,y0-6,W+12,Hh+6);c.fillStyle=INK;c.fillRect(x0-3,y0-3,W+6,Hh+3);c.fillStyle='rgba(255,222,150,.55)';c.fillRect(x0,y0,W,Hh);
   c.fillStyle=INK;c.fillRect(x0,y0,Math.round(W*.86),Hh);c.fillStyle='rgba(255,222,150,.75)';c.fillRect(x0+W*.86-6,y0+Hh*.56,2,3);c.fillStyle=INK;c.fillRect(x0-6,py-3,W+12,3)}
  c.restore();return}
 c.beginPath();c.rect(r.x,r.y,r.w,r.h);c.clip();c.fillStyle='#7d1a27';c.fillRect(r.x,r.y,r.w,r.h);const sw=14;
 for(let x=r.x;x<r.x+r.w;x+=sw){const k=Math.round((x-r.x)/sw);c.fillStyle=k%2?'rgba(255,190,170,.10)':'rgba(30,0,8,.28)';c.fillRect(x,r.y,sw/2,r.h);c.fillStyle='rgba(30,0,8,.35)';c.fillRect(x+sw-2,r.y,1.5,r.h)}
 c.fillStyle='#d6a34a';const fr=(x,y,w,h)=>c.fillRect(x,y,w,h);
 if(edge==='down'){fr(r.x,r.y+r.h-7,r.w,3);for(let x=r.x+2;x<r.x+r.w-2;x+=6)fr(x,r.y+r.h-4,2,4)}
 else if(edge==='left'){fr(r.x+4,r.y,3,r.h);for(let y=r.y+2;y<r.y+r.h-2;y+=6)fr(r.x,y,4,2)}
 else if(edge==='right'){fr(r.x+r.w-7,r.y,3,r.h);for(let y=r.y+2;y<r.y+r.h-2;y+=6)fr(r.x+r.w-4,y,4,2)}
 else if(edge==='both'){fr(r.x+4,r.y,3,r.h);fr(r.x+r.w-7,r.y,3,r.h)}
 if(d.paint!==undefined){   // a door painted on the cloth: the same door, but the folds run straight through it
  const px=r.x+d.paint*T+T/2,py=r.y+(d.paintRow??(r.h/T-1))*T+T,W=30,Hh=52,x0=Math.round(px-W/2),y0=py-Hh;
  c.fillStyle='rgba(255,222,150,.22)';c.fillRect(x0-6,y0-6,W+12,Hh+6);c.fillStyle=INK;c.fillRect(x0-3,y0-3,W+6,Hh+3);c.fillStyle='rgba(255,222,150,.6)';c.fillRect(x0,y0,W,Hh);
  c.fillStyle=INK;c.fillRect(x0,y0,Math.round(W*.86),Hh);c.fillStyle='rgba(255,222,150,.75)';c.fillRect(x0+W*.86-6,y0+Hh*.56,2,3);c.fillStyle=INK;c.fillRect(x0-6,py-3,W+12,3);
  for(let x=r.x;x<r.x+r.w;x+=sw){if(x+sw<x0-6||x>x0+W+6)continue;c.fillStyle='rgba(125,26,39,.30)';c.fillRect(x+sw-3,y0-6,3,Hh+6)}}
 c.restore()}
// pull cords (door 7): a cord with a gold tassel hangs from the grid; its line runs along the ceiling to every curtain
// it works, so you can always see what a cord will move. Touch the tassel (usually with a jump) and it is pulled.
function drawCords(c){const K=L.def.cords;if(!K)return;const b=pbox();K.forEach(k=>{const x=X0+k.x*T+T/2,y0=Y0+k.top*T+3,ty=Y0+k.y*T;
  const hit=b.x<x+7&&b.x+b.w>x-7&&b.y<ty+12&&b.y+b.h>ty-6;k.pt=hit?Math.min(1,(k.pt||0)+.25):Math.max(0,(k.pt||0)-.08);const py=ty+k.pt*7;
  c.strokeStyle='rgba(226,176,74,.9)';c.lineWidth=2;c.beginPath();for(const id of k.to){const pc=L.pieces[id];if(!pc)continue;const r=prect(pc);const cx=r.x+r.w/2;c.moveTo(x,y0);c.lineTo(cx,y0);c.lineTo(cx,Math.max(y0,Math.min(r.y+r.h,y0+6)))}c.stroke();
  c.beginPath();c.moveTo(x,y0);c.lineTo(x,py);c.stroke();c.fillStyle=INK;c.beginPath();c.arc(x,y0,4,0,7);c.fill();
  c.fillStyle='#d6a34a';c.beginPath();c.moveTo(x,py-2);c.lineTo(x+6,py+12);c.lineTo(x-6,py+12);c.closePath();c.fill();c.fillRect(x-1.5,py-5,3,5);
  if(k.flip){c.fillStyle=INK;c.fillRect(x-4,py+5,8,2)}})}
function drawPieces(c){drawBeams(c);c.fillStyle=L.def.ground||INK;for(const pc of Object.values(L.pieces)){if(pc.kind==='door'||pc.kind==='beam'||pc.kind==='track'||pc.kind==='hunter'||pc.kind==='buzz'||pc.kind==='portal')continue;const r=prect(pc);
  if(pc.def.look==='none'||pc.def.look==='scrim')continue;
  if(pc.def.look==='velvet'||pc.kind==='drape'){velvet(c,r,pc.def);c.fillStyle=L.def.ground||INK;continue}
  if(pc.def.look==='hatch'){c.fillRect(r.x,r.y,r.w,r.h);c.fillStyle='#9b7a52';for(let x=r.x+5;x<r.x+r.w-3;x+=9)c.fillRect(x,r.y+3,2,r.h-6);c.fillRect(r.x+2,r.y+r.h/2-1,r.w-4,2);c.fillStyle=L.def.ground||INK;continue}
  if(pc.def.look==='crack'){c.fillRect(r.x,r.y,r.w,r.h);c.strokeStyle='#a8865f';c.lineWidth=1.5;c.beginPath();for(let x=r.x+6;x<r.x+r.w-4;x+=T){c.moveTo(x,r.y+2);c.lineTo(x+7,r.y+r.h*.45);c.lineTo(x+3,r.y+r.h*.7);c.lineTo(x+11,r.y+r.h-2);c.moveTo(x+7,r.y+r.h*.45);c.lineTo(x+16,r.y+r.h*.35)}c.stroke();continue}
  if(pc.def.look==='plank'){c.fillRect(r.x,r.y,r.w,r.h);c.fillStyle='#d6a34a';c.fillRect(r.x+1,r.y,r.w-2,4);c.fillRect(r.x+4,r.y+r.h-5,r.w-8,2);c.fillStyle=L.def.ground||INK;continue}
  if(pc.def.look==='lift'){c.fillRect(r.x,r.y,r.w,r.h);c.fillStyle='#d6a34a';c.fillRect(r.x+1,r.y,r.w-2,4);c.fillRect(r.x+4,r.y+r.h-4,r.w-8,2);c.strokeStyle='#d6a34a';c.lineWidth=2;c.beginPath();c.moveTo(r.x+r.w/2,r.y);c.lineTo(r.x+r.w/2,Y0);c.stroke();c.fillStyle=L.def.ground||INK;continue}
  if(pc.def.cw&&L.def.flat){c.fillRect(r.x,r.y,r.w,r.h);c.fillStyle='#d6a34a';c.fillRect(r.x+2,r.y,r.w-4,3);c.fillRect(r.x+2,r.y+5,2,r.h-5);c.fillRect(r.x+r.w-4,r.y+5,2,r.h-5);c.fillStyle=L.def.ground||INK;continue}
  if(pc.kind==='saw'){drawSaw(c,r);c.fillStyle=L.def.ground||INK;continue}
  if(pc.kind==='spike'){for(let y=r.y;y<r.y+r.h-1;y+=T)for(let x=r.x;x<r.x+r.w-1;x+=T)spikeAt(c,x,y,pc.face);continue}
  {const q=Math.max(.6,1.5/S),bot=r.y+r.h>=Y0+ROWS*T-1?12:q;c.fillRect(r.x-q,r.y,r.w+2*q,r.h+bot)}
  // same light rim as plain ground on a top face that sits under open air: a trap block reads exactly like floor
}}
function hero(c,x,y,o={}){
 // legs with knees: hip -> knee -> foot, the knee bending forward; a running stride is one full turn of o.ph
 const L1=14.5,ik=(hx,hy,fx,fy)=>{const dx=fx-hx,dy=fy-hy,d=Math.min(Math.hypot(dx,dy),2*L1-.01),h=Math.sqrt(Math.max(0,L1*L1-d*d/4)),mx=(hx+fx)/2,my=(hy+fy)/2,nx=-dy/(d||1),ny=dx/(d||1);let kx=mx+nx*h,ky=my+ny*h;if(kx<mx){kx=mx-nx*h;ky=my-ny*h}return[kx,ky]};
 const ph=o.ph||0,run=o.pose==='run',air=o.pose==='jump';let bob=0,lean=0,feet,arms;
 if(run){bob=-Math.abs(Math.sin(ph))*3;lean=.09;feet=[0,1].map(i=>{const a=ph+i*Math.PI;return[13*Math.sin(a),-3-Math.max(0,Math.cos(a))*9]});arms=[0,1].map(i=>{const a=ph+(1-i)*Math.PI;return[(i?18:-18)+11*Math.sin(a),-42+3*Math.cos(a)]})}
 else if(air){const up=(o.vy||0)<0;feet=up?[[-6,-14],[9,-11]]:[[-9,-2],[11,-4]];arms=up?[[-24,-74],[24,-76]]:[[-29,-56],[29,-58]];bob=0}
 else{bob=Math.sin(G.t*3)*.8;feet=[[-9,-3],[9,-3]];arms=[[-25,-42],[25,-42]]}
 c.save();c.translate(x,y);c.scale(.40*(o.face||1)*(o.sx||1),.33*(o.sy||1));c.fillStyle=INK;c.strokeStyle=INK;c.lineCap='round';c.lineJoin='round';
 c.lineWidth=6;c.beginPath();for(const [i,[fx,fy]] of feet.entries()){const hx=i?7:-7,[kx,ky]=ik(hx,-30+bob,fx,fy);c.moveTo(hx,-30+bob);c.lineTo(kx,ky);c.lineTo(fx,fy)}c.stroke();
 c.beginPath();for(const [fx,fy] of feet)c.ellipse(fx+2,fy,7,4,0,0,7);c.fill();
 c.translate(0,bob);c.rotate(lean);
 c.beginPath();c.moveTo(-11,-58);c.lineTo(arms[0][0],arms[0][1]);c.moveTo(11,-58);c.lineTo(arms[1][0],arms[1][1]);c.stroke();
 c.beginPath();c.moveTo(-24,-28);c.quadraticCurveTo(0,-24,24,-28);c.lineTo(12,-64);c.quadraticCurveTo(0,-68,-12,-64);c.closePath();c.fill();
 c.beginPath();c.arc(0,-80,16,0,7);c.fill();c.beginPath();c.moveTo(-2,-95);c.lineTo(-26,-110);c.lineTo(-21,-86);c.closePath();c.moveTo(2,-95);c.lineTo(26,-110);c.lineTo(21,-86);c.closePath();c.fill();
 const bl=(Math.sin(G.t*2.3)>.985)?.6:3.2;c.fillStyle=SCR.hi;c.beginPath();c.ellipse(2,-82,2.6,bl,0,0,7);c.ellipse(11,-82,2.6,bl,0,0,7);c.fill();c.restore()}
// a hole under a floor piece stays ink until the piece moves: nothing below the floor is shown early
function drawRims(c){if(L.def.flat)return;const top=new Map();const add=(y,x0,x1)=>{const k=Math.round(y*2)/2;if(!top.has(k))top.set(k,[]);top.get(k).push([x0,x1])};
 const blocks=Object.values(L.pieces).filter(pc=>pc.kind==='block').map(prect);const under=(x,y)=>blocks.some(r=>x+T/2>r.x&&x+T/2<r.x+r.w&&y+T/2>r.y&&y+T/2<r.y+r.h);
 for(let y=1;y<ROWS;y++)for(let x=0;x<COLS;x++){const px=X0+x*T,py=Y0+y*T;if(L.g[y][x]==='#'&&L.g[y-1][x]===' '&&!under(px,py-T))add(py,px,px+T)}
 for(const r of blocks){const cy=Math.round((r.y-Y0)/T)-1,cx0=Math.floor((r.x-X0)/T);if(cy<0||r.y>=Y0+ROWS*T-1)continue;let open=false;for(let x=cx0;x<cx0+Math.round(r.w/T);x++){const ch=L.g[cy]&&L.g[cy][x];if(ch===' '||ch===undefined)open=true}
  if(open&&!blocks.some(o=>o!==r&&r.x+r.w/2>o.x&&r.x+r.w/2<o.x+o.w&&r.y-T/2>o.y&&r.y-T/2<o.y+o.h))add(r.y,r.x,r.x+r.w)}
 c.fillStyle=SCR.rim;c.globalAlpha=.35;for(const [y,segs] of top){segs.sort((a,b)=>a[0]-b[0]);let [a0,a1]=segs[0];for(let i=1;i<=segs.length;i++){const sgm=segs[i];if(sgm&&sgm[0]<=a1+.9)a1=Math.max(a1,sgm[1]);else{c.fillRect(a0,y,a1-a0,1.5);if(sgm)[a0,a1]=sgm}}}c.globalAlpha=1}
function coverHidden(c){const groups=new Map();for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const ch=L.g[y][x];if(ch!==','&&ch!==';')continue;
  const r=L.rev[x+','+y];const a=r===undefined?1:1-Math.min(1,(G.lvlTime-r)/.1);if(a<=0)continue;
  if(!groups.has(a))groups.set(a,new Path2D());{const q=Math.max(.6,1.5/S);groups.get(a).rect(X0+x*T-q,Y0+y*T-q,T+2*q,T+2*q)}}
 c.fillStyle=L.def.ground||INK;for(const [a,path] of groups){c.globalAlpha=a;c.fill(path,'nonzero')}c.globalAlpha=1}
function drawCue(c){const q=L.cue;if(!q||q.ph==='green')return;let a=0,col='255,170,40';if(q.ph==='warn')a=.16+.14*((q.t*14|0)%2);else{col='210,30,24';a=.38*Math.min(1,q.t/.05)}
 c.save();c.globalCompositeOperation='multiply';c.fillStyle=`rgba(${col},${a+.2})`;c.fillRect(X0,Y0,COLS*T,ROWS*T);c.restore();c.fillStyle=`rgba(${col},${a*.5})`;c.fillRect(X0,Y0,COLS*T,ROWS*T)}
function drawWinds(c){if(!L.def.winds)return;const t=G.lvlTime;for(const w of L.def.winds){const on=windOn(w),[c0,r0,c1,r1]=w.rect,x0=X0+c0*T,y0=Y0+r0*T,x1=X0+(c1+1)*T,y1=Y0+(r1+1)*T;
  // the machine: a drum with blades, on the side the wind comes from
  const fx=w.dir==='L'?x1+T*.1:w.dir==='R'?x0-T*.1:(x0+x1)/2,fy=w.dir==='U'?y1+T*.1:w.at!==undefined?Y0+(w.at+.5)*T:(y0+y1)/2;w.ang=(w.ang||0)+(on?.5:.04);
  c.save();c.translate(fx,fy);c.fillStyle=INK;c.beginPath();c.arc(0,0,T*.62,0,7);c.fill();c.strokeStyle=on?'#e8dcc4':'#6d6458';c.lineWidth=4;
  for(let k=0;k<3;k++){const a=w.ang+k*2.094;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*T*.48,Math.sin(a)*T*.48);c.stroke()}c.restore();
  if(!on)continue;c.save();openClip(c);c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.clip();c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;
  const n=Math.round((w.dir==='U'?(x1-x0):(y1-y0))/12);for(let i=0;i<n;i++){const s=(i*97.3)%1,ph=((t*(w.power*1.6)+s*7+i*.37)%1);
   if(w.dir==='U'){const x=x0+(i+.5)*(x1-x0)/n,y=y1-ph*(y1-y0);c.beginPath();c.moveTo(x,y);c.lineTo(x,y+14);c.stroke()}
   else{const y=y0+(i+.5)*(y1-y0)/n,x=w.dir==='L'?x1-ph*(x1-x0):x0+ph*(x1-x0);c.beginPath();c.moveTo(x,y);c.lineTo(x+(w.dir==='L'?18:-18),y);c.stroke()}}c.restore()}}
function drawLevel(c){c.drawImage(LAYER,0,0,W,H);
 // where you died before: tiny cuts of light in the floor line
 drawDoor(c);drawFakes(c);coverHidden(c);drawRopes(c);drawPieces(c);drawCords(c);drawRopes2(c);drawTurns(c);drawCrowd(c);drawRims(c);drawTape(c);drawWinds(c);drawClock(c);c.save();openClip(c);drawPortals(c);drawHunters(c);drawBuzz(c);c.restore();for(const pc of Object.values(L.pieces))if(pc.def.look==='scrim')drawScrim(c,prect(pc),pc.def);
 if(TW){c.save();c.globalAlpha=TW.in?.85:.5;c.fillStyle=INK;c.fillRect(L.twX-13,L.twY-46,26,46);c.globalAlpha=.9;c.strokeStyle=INK;c.lineWidth=2;c.strokeRect(L.twX-16,L.twY-49,32,49);c.restore();
  if(!TW.in&&!TW.dead&&!p.dead&&G.state!=='exit'){let pz='stand';if(!TW.onGround)pz='jump';else if(Math.abs(TW.vx)>20)pz='run';c.save();c.globalAlpha=.55;hero(c,TW.x,TW.y,{pose:pz,step:TW.step,ph:TW.ph,vy:TW.vy,face:TW.face,sx:TW.sx,sy:TW.sy});c.restore()}}
 if(!p.in&&!p.dead&&G.state!=='exit'&&!(G.state==='wipeIn'&&G.last&&G.last.id===L.id)){let pose='stand';if(!p.onGround)pose='jump';else if(Math.abs(p.vx)>20)pose='run';if((p.gs||1)<0){c.save();c.translate(0,2*p.y);c.scale(1,-1)}hero(c,p.x,p.y,{pose,step:p.step,ph:p.ph,vy:-(p.gs||1)*-p.vy,face:p.face,sx:p.sx,sy:p.sy});if((p.gs||1)<0)c.restore()}
 if(G.state==='exit'||(G.state==='wipeIn'&&G.last&&G.last.id===L.id&&G.roses))drawCall(c);
 if(G.state==='exit'&&G.exitT>.3)replayIcon(c,640,82,Math.min(1,(G.exitT-.3)*5));
 const scr=Object.values(L.pieces).filter(pc=>pc.def.look==='scrim').map(pc=>prect(pc));
 for(const q of parts){if(scr.some(r=>q.x>r.x&&q.x<r.x+r.w&&q.y>r.y&&Math.hypot(q.x-p.x,q.y-p.y)>40))continue;c.globalAlpha=Math.max(0,1-q.age/q.life);c.fillStyle=q.c;c.fillRect(q.x,q.y,q.s,q.s)}c.globalAlpha=1;drawCue(c)}
function pips(c,x,y,n,done,size=10,gap=16){for(let i=0;i<5;i++){c.fillStyle=i===n?SCR.a:done(i)?SCR.b:'rgba(255,255,255,.16)';c.fillRect(x+i*gap,y,size,size)}}
function fmt(t){const m=Math.floor(t/60),s=t%60;return m+':'+(s<10?'0':'')+s.toFixed(1)}
function setMute(m){G.muted=m;try{localStorage.setItem('exittrap_mute',m?'1':'0')}catch(e){}if(MG)MG.gain.value=m?0:.5}
/* CrazyGames SDK v3, if present: gameplayStart/Stop around actual play, loading events, and its mute setting. */
const CG={sdk:null,on:false,init(){try{const S=window.CrazyGames&&window.CrazyGames.SDK;if(!S)return;S.init().then(()=>{CG.sdk=S;try{S.game.loadingStop()}catch(e){}try{if(S.game.settings&&S.game.settings.muteAudio)setMute(true);S.game.addSettingsChangeListener&&S.game.addSettingsChangeListener(st=>{if('muteAudio' in st)setMute(!!st.muteAudio)})}catch(e){}}).catch(()=>{})}catch(e){}},
 play(on){if(on===CG.on)return;CG.on=on;if(!CG.sdk)return;try{on?CG.sdk.game.gameplayStart():CG.sdk.game.gameplayStop()}catch(e){}}};
function pauseVeil(c){if(!G.paused||G.state!=='play')return;c.fillStyle='rgba(10,8,8,.62)';c.fillRect(0,0,W,H);c.fillStyle='#f3ead8';c.fillRect(W/2-34,H/2-40,24,80);c.fillRect(W/2+10,H/2-40,24,80)}
function hud(c){pauseVeil(c);if(!CROP)return hud0(c);const D=CX0+8-X0;
 c.save();c.beginPath();c.rect(0,0,640,Y0);c.clip();c.translate(D,0);hud0(c);c.restore();const rb=G.rBtn&&{...G.rBtn,x:G.rBtn.x+D},pb=G.pBtn&&{...G.pBtn,x:G.pBtn.x+D},mb=G.mBtn&&{...G.mBtn,x:G.mBtn.x+D},sb=G.sBtn&&{...G.sBtn,x:G.sBtn.x+D};
 c.save();c.beginPath();c.rect(640,0,W,Y0);c.clip();c.translate(-D,0);hud0(c);c.restore();G.rBtn=rb;G.pBtn=pb;G.mBtn=mb;G.sBtn=sb;if(G.skipBtn&&G.skipBtn.x>640&&!G.skipBtn.moved){G.skipBtn={...G.skipBtn,x:G.skipBtn.x-D,moved:1}}}
function hud0(c){const [d,i]=L.id.split('-').map(Number);txt(c,String(d),X0,36,28,'Bungee',SCR.a);pips(c,X0+34,20,i-1,k=>SAVE.done[d+'-'+(k+1)]);
 {const bx=X0+150,by=8,bw=40,bh=34;G.rBtn={x:bx,y:by,w:bw,h:bh};c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.roundRect?c.roundRect(bx,by,bw,bh,10):c.rect(bx,by,bw,bh);c.fill();   // restart button
  c.strokeStyle=SCR.a;c.lineWidth=3;c.lineCap='round';c.beginPath();c.arc(bx+bw/2,by+bh/2,9,-Math.PI*.15,Math.PI*1.55);c.stroke();const ax=bx+bw/2+9*Math.cos(-Math.PI*.15),ay=by+bh/2+9*Math.sin(-Math.PI*.15);c.fillStyle=SCR.a;c.beginPath();c.moveTo(ax+5,ay-1);c.lineTo(ax-5,ay-3);c.lineTo(ax+1,ay+6);c.fill()}
 {const by=8,bw=40,bh=34,px=X0+198,mx=X0+246;G.pBtn={x:px,y:by,w:bw,h:bh};G.mBtn={x:mx,y:by,w:bw,h:bh};c.fillStyle='rgba(255,255,255,.12)';   // pause + back-to-map buttons
  for(const x of [px,mx]){c.beginPath();c.roundRect?c.roundRect(x,by,bw,bh,10):c.rect(x,by,bw,bh);c.fill()}c.fillStyle=SCR.a;c.fillRect(px+13,by+9,5,16);c.fillRect(px+22,by+9,5,16);
  c.strokeStyle=SCR.a;c.lineWidth=3;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(mx+25,by+9);c.lineTo(mx+15,by+17);c.lineTo(mx+25,by+25);c.stroke()}
 {const by=8,bw=40,bh=34,sx=X0+294;G.sBtn={x:sx,y:by,w:bw,h:bh};c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.roundRect?c.roundRect(sx,by,bw,bh,10):c.rect(sx,by,bw,bh);c.fill();   // sound on/off
  c.fillStyle=SCR.a;c.beginPath();c.moveTo(sx+10,by+13);c.lineTo(sx+15,by+13);c.lineTo(sx+21,by+8);c.lineTo(sx+21,by+26);c.lineTo(sx+15,by+21);c.lineTo(sx+10,by+21);c.fill();
  c.strokeStyle=SCR.a;c.lineWidth=2.5;c.lineCap='round';c.beginPath();if(G.muted){c.moveTo(sx+25,by+12);c.lineTo(sx+33,by+22);c.moveTo(sx+33,by+12);c.lineTo(sx+25,by+22)}else{c.arc(sx+23,by+17,5,-.9,.9);c.moveTo(sx+28,by+11);c.arc(sx+23,by+17,9,-.75,.75)}c.stroke()}
 const dn=G.deaths[L.id]||0;c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(1004,20);c.lineTo(1018,34);c.moveTo(1018,20);c.lineTo(1004,34);c.stroke();
 txt(c,String(dn),1030,36,24,'Bungee',p.dead?'#FF7A5C':SCR.a);txt(c,fmt(G.lvlTime),X0+COLS*T,36,20,'Bungee',SCR.a,'right');
 if(dn>=3){G.skipBtn={x:900,y:12,w:70,h:30};c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.roundRect?c.roundRect(900,12,70,30,15):c.rect(900,12,70,30);c.fill();
  c.fillStyle=SCR.a;c.beginPath();c.moveTo(920,19);c.lineTo(934,27);c.lineTo(920,35);c.closePath();c.moveTo(934,19);c.lineTo(948,27);c.lineTo(934,35);c.closePath();c.fill();c.fillRect(950,19,4,16)}else G.skipBtn=null}
/* ---------- the playbill: sixteen acts, five scenes each ---------- */
const ROMAN=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI'];
function mapPos(i){const col=i%6,row=Math.floor(i/6);return [640+(col-2.5)*150,Y0+300+row*168]}
function unlocked(i){if(i===0)return true;const prev=DOORS[i-1];return DOORS[i].levels.length&&prev.levels.length&&prev.levels.every(id=>SAVE.done[id])}
function doorProgress(i){return DOORS[i].levels.filter(id=>SAVE.done[id]).length}
function ticket(w,h,r=9){const q=new Path2D(),x=-w/2,y=-h/2;q.moveTo(x+r,y);q.lineTo(x+w-r,y);q.arc(x+w,y,r,Math.PI,Math.PI/2,true);q.lineTo(x+w,y+h-r);
 q.arc(x+w,y+h,r,-Math.PI/2,Math.PI,true);q.lineTo(x+r,y+h);q.arc(x,y+h,r,0,-Math.PI/2,true);q.lineTo(x,y+r);q.arc(x,y,r,Math.PI/2,0,true);q.closePath();return q}
function drawMap(c){SCR=SCREENS[0];c.fillStyle=INK;c.fillRect(0,0,W,H);const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,SCR.a);g.addColorStop(1,SCR.c);c.fillStyle=g;c.fillRect(X0,Y0,COLS*T,ROWS*T);
 const lamp=c.createRadialGradient(640,240,20,640,240,640);lamp.addColorStop(0,SCR.hi);lamp.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=lamp;c.fillRect(X0,Y0,COLS*T,ROWS*T);
 // curtain valance with scallops and folds
 c.fillStyle=INK;c.fillRect(X0,Y0,COLS*T,46);for(let x=X0;x<X0+COLS*T;x+=48){c.beginPath();c.arc(x+24,Y0+46,24,0,Math.PI);c.fill()}
 c.strokeStyle='rgba(255,246,220,.10)';c.lineWidth=2;for(let x=X0+24;x<X0+COLS*T;x+=48){c.beginPath();c.moveTo(x,Y0+4);c.lineTo(x,Y0+62);c.stroke()}
 txt(c,'EXIT TRAP',640,Y0+160,76,'Bungee',INK,'center');
 // spotlight on the chosen act
 {const [x,y]=mapPos(G.sel);const ty=y-80;const cone=c.createLinearGradient(0,Y0+60,0,ty);cone.addColorStop(0,'rgba(255,252,235,.05)');cone.addColorStop(1,'rgba(255,252,235,.35)');
  c.fillStyle=cone;c.beginPath();c.moveTo(x-8,Y0+62);c.lineTo(x+8,Y0+62);c.lineTo(x+70,ty+150);c.lineTo(x-70,ty+150);c.closePath();c.fill()}
 for(let i=0;i<DOORS.length;i++){let [x,y]=mapPos(i);const open=unlocked(i)&&DOORS[i].levels.length,sel=G.sel===i,built=DOORS[i].levels.length;if(sel)y-=10+Math.sin(G.t*3)*2;
  c.save();c.translate(x,y);c.rotate(((i*37)%7-3)*.006);const q=ticket(104,140);
  c.fillStyle='rgba(23,16,12,.35)';c.save();c.translate(3,5);c.fill(q);c.restore();
  c.fillStyle=open?'#FFF6DC':'#3A2A20';c.fill(q);if(sel){c.strokeStyle=INK;c.lineWidth=3;c.stroke(q)}
  const fg=open?INK:'rgba(255,246,220,.35)';
  txt(c,ROMAN[i],0,8,ROMAN[i].length>3?28:ROMAN[i].length>2?34:40,'Bungee',fg,'center');
  c.strokeStyle=fg;c.lineWidth=1.5;c.setLineDash([4,4]);c.beginPath();c.moveTo(-44,34);c.lineTo(44,34);c.stroke();c.setLineDash([]);
  const pr=doorProgress(i);for(let k=0;k<5;k++){c.beginPath();c.arc(-34+k*17,51,5,0,7);if(k<pr){c.fillStyle=fg;c.fill()}else{c.strokeStyle=fg;c.lineWidth=1.5;c.stroke()}}
  if(!open){c.fillStyle='rgba(255,246,220,.35)';c.fillRect(30,-56,12,9);c.strokeStyle='rgba(255,246,220,.35)';c.lineWidth=2.5;c.beginPath();c.arc(36,-56,4,Math.PI,0);c.stroke()}
  c.restore()}
 c.fillStyle=INK;c.fillRect(X0,Y0+ROWS*T-54,COLS*T,54);
 txt(c,String(SAVE.deaths),X0+COLS*T-30,Y0+ROWS*T-16,26,'Bungee','#FFF6DC','right');
 c.strokeStyle='#FFF6DC';c.lineWidth=4;c.lineCap='round';const kx=X0+COLS*T-100-String(SAVE.deaths).length*20,ky=Y0+ROWS*T-38;c.beginPath();c.moveTo(kx,ky);c.lineTo(kx+16,ky+16);c.moveTo(kx+16,ky);c.lineTo(kx,ky+16);c.stroke()}
function mapInput(){const n=DOORS.length;if(hit(KR))G.sel=(G.sel+1)%n,SFX.tick();if(hit(KL))G.sel=(G.sel+n-1)%n,SFX.tick();if(hit(['ArrowDown','KeyS']))G.sel=(G.sel+6)%n,SFX.tick();
 if(tapAt){for(let i=0;i<DOORS.length;i++){const [x,y]=mapPos(i);if(Math.abs(tapAt[0]-x)<56&&Math.abs(tapAt[1]-y)<72){if(G.sel===i)pressed.Enter=true;G.sel=i;SFX.tick()}}tapAt=null}
 if(hit(['Enter','Space'])){if(unlocked(G.sel)&&DOORS[G.sel].levels.length){const d=DOORS[G.sel];const first=d.levels.find(id=>!SAVE.done[id])||d.levels[0];startWipe(first)}else SFX.nope()}}
/* ---------- flow ---------- */
function startWipe(next){G.next=next;G.state='wipeIn';G.wipe=0}
function drawWipe(c,k){drawCurtain(c,k)}
function frame(ts){requestAnimationFrame(frame);const now=ts/1000;let dt=Math.min(.1,now-(frame.last||now));frame.last=now;if(window.__freeze)dt=0;G.t+=dt;
 const c=ctx;c.setTransform(S,0,0,S,0,0);
 if(G.state==='map'){mapInput();drawMap(c);for(const k in pressed)delete pressed[k];return}
 if(G.state==='wipeIn'){G.wipe=Math.min(1,G.wipe+dt*3.2);G.exitT+=dt;if(G.wipe>=1){if(G.next==='map'){if(G.last&&G.last.actDone&&G.state!=='bravo'){G.state='bravo';G.cardT=0;return}G.state='map';G.wipe=0;layoutPad();return}loadLevel(G.next);G.state='card';G.cardT=0;layoutPad()}}
 else if(G.state==='bravo'){G.cardT+=dt;if(G.cardT>1.6||(G.cardT>.4&&(hit(KJ)||pressed.TouchJump||tapAt))){tapAt=null;G.last=null;G.state='map';G.wipe=0;layoutPad();return}}
 else if(G.state==='card'){G.cardT+=dt;
  if(G.last&&G.cardT>.3&&(onReplay()||hit(['KeyR']))){const id=G.last.id;G.last=null;tapAt=null;loadLevel(id);G.cardT=0;layoutPad();return}
  if(G.cardT>(G.last?2.6:.9)||(G.cardT>.3&&(hit(KJ)||pressed.TouchJump||tapAt))){G.state='wipeOut';tapAt=null}}
 else if(G.state==='wipeOut'){G.wipe=Math.max(0,G.wipe-dt*3.2);if(G.wipe<=0){G.state='play';layoutPad()}}
 else if(G.state==='play'&&!PORTRAIT){const inB=b=>b&&tapAt&&tapAt[0]>b.x-6&&tapAt[0]<b.x+b.w+6&&tapAt[1]>b.y-6&&tapAt[1]<b.y+b.h+6;
  if(inB(G.mBtn)||hit(['KeyM'])){tapAt=null;G.paused=false;G.state='map';G.wipe=0;layoutPad();return}
  if(inB(G.sBtn)||hit(['KeyN'])){tapAt=null;setMute(!G.muted)}
  if(inB(G.pBtn)||hit(['KeyP','Escape'])){tapAt=null;G.paused=!G.paused}
  CG.play(!G.paused);
  if(G.paused){if(tapAt){tapAt=null;G.paused=false}for(const k in pressed)delete pressed[k];return}
  if(G.hit>0)G.hit-=dt;else{frame.acc=(frame.acc||0)+dt;while(frame.acc>=1/120){step(1/120);frame.acc-=1/120;for(const k in pressed)delete pressed[k]}}
  if(tapAt&&G.rBtn){const b=G.rBtn;if(tapAt[0]>b.x-6&&tapAt[0]<b.x+b.w+6&&tapAt[1]>b.y-6&&tapAt[1]<b.y+b.h+6){tapAt=null;restartLevel();return}}
  if(tapAt&&G.skipBtn){const b=G.skipBtn;if(tapAt[0]>b.x&&tapAt[0]<b.x+b.w&&tapAt[1]>b.y&&tapAt[1]<b.y+b.h)skipLevel()}tapAt=null;if(hit(['KeyK'])&&G.skipBtn)skipLevel()}
 else if(G.state==='exit'){G.exitT+=dt;if(G.exitT>.3&&(onReplay()||hit(['KeyR']))){tapAt=null;const id=L.id;loadLevel(id);G.state='card';G.cardT=0;layoutPad();return}
  if(G.exitT>2.2||(G.exitT>.35&&(hit(KJ)||pressed.TouchJump||tapAt))){tapAt=null;advance()}}
 if(G.state!=='play'){for(const k in pressed)delete pressed[k];if(G.state==='map')CG.play(false)}
 G.shake=Math.max(0,G.shake-dt);updParts(dt);
 if(!L)return;const sh=G.shake*10;c.save();c.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);drawLevel(c);c.restore();
 c.fillStyle=INK;c.fillRect(0,0,W,Y0-2);hud(c);
 if(G.state==='play'&&p.dead&&p.deadT>.3){const a=Math.min(1,(p.deadT-.3)*5);c.save();c.globalAlpha=.35*a;c.fillStyle=INK;c.fillRect(X0,Y0,COLS*T,ROWS*T);c.restore();c.save();c.translate(640,300);c.scale(1.6,1.6);replayIcon(c,0,0,a);c.restore()}
 drawWipe(c,G.state==='card'||G.state==='bravo'?1:G.wipe);
 if(G.state==='card'||G.state==='bravo'){const a=Math.min(1,G.cardT*6);c.save();c.globalAlpha=a;
  if(G.state==='bravo'){txt(c,ROMAN[G.last.act],640,300,44,'Bungee',GOLD,'center');txt(c,'BRAVO',640,420,130,'Bungee','#F6D58E','center')}
  else txt(c,L.id.replace('-',' – '),640,400,120,'Bungee','#F6D58E','center');
  if(G.last&&G.state==='card'){const s=G.last.id.replace('-',' – ')+'    '+fmt(G.last.time)+'    '+G.last.deaths;txt(c,s,640,250,26,'Bungee',GOLD,'center');
   const sa=Math.min(1,Math.max(0,(G.cardT-.15)*5));c.globalAlpha=a*sa;for(let k=0;k<5;k++){const cx=640+(k-2)*44,cy=466;c.beginPath();for(let j=0;j<10;j++){const r=j%2?7.5:17,an=-Math.PI/2+j*Math.PI/5;c.lineTo(cx+r*Math.cos(an),cy+r*Math.sin(an))}c.closePath();if(k<G.last.stars){c.fillStyle=GOLD;c.fill()}else{c.strokeStyle=GOLD;c.lineWidth=2;c.stroke()}}c.globalAlpha=a;
   const w=measure(c,s,26,'Bungee'),xx=640+w/2+18;c.strokeStyle=GOLD;c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(xx,231);c.lineTo(xx+14,245);c.moveTo(xx+14,231);c.lineTo(xx,245);c.stroke()
   replayIcon(c,640,566)}
  c.restore()}}
function skipLevel(){SAVE.done[L.id]=1;persist();advance()}
function advance(){const d=DOORS.find(dd=>dd.levels.includes(L.id));const i=d.levels.indexOf(L.id);startWipe(i<d.levels.length-1?d.levels[i+1]:'map')}
// Upright phone (TALL): the scene is shown upright at the top, zoomed onto the stage itself (logical x 224..1056,
// y 0..640, HUD pulled in), and the buttons sit in the free space below. Landscape is unchanged.
let TALL=false,CROP=false;const CX0=224,CW=832,CH=640;
function padSize(){return Math.round(Math.max(76,Math.min(132,(TALL?VW*.27:VH*.26))))}
function fitView(){const inLvl=TALL&&!!L&&G.state!=='map';CROP=inLvl;let k,x,y;
 if(!TALL){k=Math.min(VW/W,VH/H);x=(VW-W*k)/2;y=(VH-H*k)/2}
 else{const sz=padSize(),m=Math.round(Math.max(16,VW*.05)),padTop=VH-m-sz-m;
  if(CROP){k=VW/CW;x=-CX0*k;y=Math.max(0,Math.round((padTop-CH*k)/2))}else{k=VW/W;x=0;y=Math.max(0,Math.round((padTop-H*k)/2))}}
 Object.assign(CVR,{x,y,w:W*k,h:H*k});Object.assign(cv.style,{left:x+'px',top:y+'px',transform:'none',width:W*k+'px',height:H*k+'px'})}
function resize(){SIDE=false;VW=innerWidth;VH=innerHeight;TALL=isTouch&&VH>VW;stage.style.width=VW+'px';stage.style.height=VH+'px';stage.style.transform='none';
 const k=TALL?VW/CW:Math.min(VW/W,VH/H);const dpr=Math.min(2,window.devicePixelRatio||1);S=Math.max(.5,Math.min(2,k*dpr));cv.width=Math.round(W*S);cv.height=Math.round(H*S);if(L)buildLayer();layoutPad()}
addEventListener('resize',resize);
window.SF={get TW(){return TW},win:()=>winLevel(),fireAll:()=>L.trig.forEach(t=>fire(t)),G,p,keys,pressed,LEVELS,DOORS,SAVE,load:(id)=>{loadLevel(id);G.state='play';layoutPad()},get L(){return L},step:dt=>step(dt),
 snap:()=>JSON.stringify({p,crowd:L.crowd,turns:(L.turns||[]).map(q=>({a:q.a,st:q.st,t:q.t,acc:q.acc,ht:q.ht,from:q.from,armed:q.armed,used:q.used})),cue:L.cue,t:G.lvlTime,timers:G.timers,warn:G.warn||null,rev:L.rev,trig:L.trig.map(t=>({fired:t.fired,acc:t.acc,enabled:t.enabled})),
  pieces:Object.fromEntries(Object.entries(L.pieces).map(([k,pc])=>[k,{ox:pc.ox,oy:pc.oy,fx:pc.fx,fy:pc.fy,tx:pc.tx,ty:pc.ty,t:pc.t,dur:pc.dur,moving:pc.moving,moved:pc.moved,si:pc.si,startT:pc.startT,cs:pc.cs||0,rel:!!pc.rel,on:pc.on,offAt:pc.offAt??null,flk:pc.flk,st:pc.st,bt:pc.bt,len:pc.len}]))}),
 restore:j=>{const o=JSON.parse(j);Object.assign(p,o.p);if(o.crowd)L.crowd=o.crowd;if(o.turns)o.turns.forEach((u,i)=>Object.assign(L.turns[i],u));if(o.cue)L.cue=o.cue;G.lvlTime=o.t;G.timers=o.timers;G.warn=o.warn;L.rev=o.rev;o.trig.forEach((t,i)=>Object.assign(L.trig[i],t));for(const k in o.pieces)Object.assign(L.pieces[k],o.pieces[k])},rebuild:()=>buildLayer(),doorTile:()=>(dX()-X0)/T,Room,T,X0,Y0};
// a scene that was rebuilt is a new scene: an old 'done' mark for that id must not carry over
function resetChanged(){const sig=SAVE.sig||(SAVE.sig={});for(const l of LEVELS){const d=DOORS.find(dd=>dd.levels.includes(l.id));const s=(d?d.name:'')+'|'+String(l.build).length+'|'+JSON.stringify(l.triggers||[]).length+'|'+Object.keys(l.pieces||{}).join('');if(sig[l.id]!==s){if(sig[l.id]!==undefined||d&&d.name!=='Trapdoors')delete SAVE.done[l.id];sig[l.id]=s}}persist()}
try{G.muted=localStorage.getItem('exittrap_mute')==='1'}catch(e){}CG.init();
window.__boot=()=>fontLoad.then(()=>{resetChanged();resize();G.state='map';G.sel=Math.max(0,DOORS.findIndex((d,i)=>unlocked(i)&&d.levels.some(id=>!SAVE.done[id])));requestAnimationFrame(frame);window.__ready=1});
}
