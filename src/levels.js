/* ================= EXIT TRAP — levels =================
   One room per scene. Hidden triggers make parts of the set slide in straight lines at constant speed.
   The hero moves like Level Devil's (in tiles): 1 tile wide, runs 5.1 tiles/s, jumps 1.3 high and 2.3 long,
   no step-up — so a one-tile step needs a jump, a one-tile gap swallows a walker, and every hop is deliberate.
   Triggers fire on touch, on foot or in the air (Level Devil's rule); only stage-fright traps have conditions:
   'still' (you froze), 'dark' (you left the spotlight), 'air' (you jumped where you should have walked).
   Each act: introduce · double · flip the habit · pressure · combine. Columns 6-29 are the room; floor top row 14. */
(()=>{const {LEVELS,DOORS}=SF;
const RM={l:5,r:30};
const add=(id,o)=>LEVELS.push(Object.assign({id,room:RM,start:7,door:28},o));
const DROP=(n=7)=>({states:[[0,0],[0,Math.max(n,7)]]});                               // a hidden board falls out of sight
const SLIDE=(dx,dy=0,o={})=>Object.assign({states:[[0,0],[dx,dy]]},o);    // a board slides along its track
const POP=(o={})=>Object.assign({kind:'spike',base:'#',states:[[0,0],[0,-1]]},o); // a spike hidden in the boards comes up
const WAG=(dx,o={})=>SLIDE(dx,0,Object.assign({kind:'spike'},o));        // a spike on a wagon rolls along the floor
const BAR=(n=3)=>({states:[[0,0],[0,n],[0,0]],speed:14,base:'#',slam:true}); // a fly bar: down to the boards, back up
const ON=(c0,c1=c0)=>[c0,13,c1-c0+1,1];          // touching the floor at these columns (on foot or in a low hop)
const CRUSH=(R,x0,x1,b,s)=>{R.fill(x0,2,x1,11,b);R.fill(x0,12,x1,12,s)};
const CRUSHP2=(t=16)=>({b:{states:[[0,0],[0,1],[0,0]],speed:t,slam:true},c:{kind:'spike',face:'down',states:[[0,0],[0,1],[0,0]],speed:t}});
const ONr=(c0,c1,row)=>[c0,row-1,c1-c0+1,1];     // touching a raised surface whose top is `row`
const AIR=(c0,c1=c0)=>[c0,9,c1-c0+1,5];          // anywhere in these columns
const IDS='abcdefghijklmnopqrstuvwxyz';
const FREEZE=(x,row,id='f')=>({r:[x-1,row-1,3,1],cond:'still',wait:1.1,fire:[[id,0,1]]}); // stand frozen at the start and the boards bite
const STILL=(r,id,w=.3)=>({r,cond:'still',wait:w,fire:[[id,0,1]]});
const BEAM=(R,x0,x1,top=11)=>{R.fill(x0,top,x1,top,'#');R.fill(x0,top+1,x1,top+1,'v')};  // a low spiked beam: walk under it, never jump there

/* ---------- ACT I · TRAPDOORS & THE LIGHT ---------- */
// DOOR 1 · THE FLOOR MOVES. The boards themselves are the trap: they rise, drop, sink, slide in, slide away. Built on
// what Level Devil's first door does (moving ground, no carrying, its speeds), in our own rooms and colours.
const D1={flat:'#a8d8cf',ground:'#24304a',ease:1};
const ROOM=(R,top,l,r)=>{R.fill(0,0,35,top,'#');R.fill(0,top+1,l-1,13,'#');R.fill(r+1,top+1,35,13,'#')};   // a closed box: open rows top+1..13, cols l..r
const FALL=d=>({states:[[0,0],[0,37.5]],durs:[0,1.1]}); // boards fall like gravity (eased), faster than you fall so you drop off them        // drops out of sight; 2.5 s ≈ 15 tiles/s, 5 s ≈ a slow sink
add('1-1',{...D1, // a board rises into a bump as you come; hop it, and the boards you land on drop. Hop again.
 start:7,door:27,
 build:R=>{ROOM(R,10,6,29);R.fill(15,14,15,18,'r');R.fill(17,14,18,18,'d')},
 pieces:{r:{tail:1,states:[[0,0],[0,-1]],durs:[0,.12]},d:FALL(2.5)},
 triggers:[{r:ON(12),fire:[['r',0,1]]},{r:AIR(17,18),fire:[['d',.12,1]]}]});
add('1-2',{...D1, // a plain floor... until the middle of it slides off into the wall. Stop and it comes back — one tile short:
            // hop the little gap. The board past it drops; stop on the bridge and it leaves again.
 start:7,door:27,
 build:R=>{ROOM(R,10,6,29);R.fill(18,14,22,18,'b');R.fill(24,14,24,18,'e');R.fill(25,14,25,18,'u')},
 pieces:{b:{states:[[0,0],[12,0],[1,0],[12,0]],durs:[0,.75,.75,.6]},e:FALL(2.5),u:{tail:1,states:[[0,0],[0,-.6]],durs:[0,.08]}},
 triggers:[{r:ON(16),fire:[['b',0,1],['b',1.5,2]]},{r:AIR(24),fire:[['e',.08,1],['u',0,1]]},{r:ON(19,23),cond:'still',wait:.35,fire:[['b',0,3]]}]});
add('1-3',{...D1, // a wall in the way; walk up and two boards rise into steps. The top step drops as you land on it: go from
            // the low step straight up to the ledge. On the ledge a board sinks in front of you: hop it.
 start:7,door:26,doorRow:12,
 build:R=>{ROOM(R,7,6,29);R.fill(16,12,29,13,'#');R.fill(14,14,14,18,'s');R.fill(15,14,15,18,'t');R.fill(20,12,21,18,'k');R.fill(24,12,24,18,'L')},
 pieces:{s:{tail:1,states:[[0,0],[0,-1]],durs:[0,.2]},t:{tail:1,states:[[0,0],[0,-2],[0,37.5]],durs:[0,.25,2.5]},k:FALL(2.5),L:{tail:1,states:[[0,0],[0,-4],[0,0]],durs:[0,.15,.5]}},
 triggers:[{r:ON(11),fire:[['s',0,1],['t',.1,1]]},{r:[15,11.2,1,.8],cond:'ground',fire:[['t',.1,2]]},{r:[19,10.5,1,1.5],fire:[['k',0,1]]},{r:[24.35,11,.3,1],cond:'ground',fire:[['L',0,1],['L',1.1,2]]}]});
add('1-4',{...D1, // the floor ahead slides away as you set off, then comes back. Wait at the edge and the edge pulls back from under
            // you; wait a step back. Step onto the returning floor and it's a chase: everything behind you slides off toward the door
            // almost exactly as fast as you run, and a bump pops up in your path. Hop it without slowing down.
 start:7,door:28,keep:[[28,14,29,18]],
 build:R=>{ROOM(R,10,6,29);R.fill(11,14,12,18,'e');R.fill(13,14,22,18,'a');R.fill(23,14,23,18,'k');R.fill(24,14,27,18,'C')},
 pieces:{e:{states:[[0,0],[-2,0]],durs:[0,.4]},a:{states:[[0,0],[10,0],[0,0],[17,0]],durs:[0,.8,.8,3.47],lin:[3]},
  k:{tail:1,states:[[0,0],[0,-1],[5,0]],durs:[0,.12,1.02],lin:[2]},C:{states:[[0,0],[5,0]],durs:[0,1.02],lin:[1]}},
 triggers:[{r:ON(9),fire:[['a',0,1],['a',2.2,2]]},{r:ON(11,12),cond:'still',wait:.5,fire:[['e',0,1]]},
  {r:[13.4,9,9.6,5],fire:[['a',.05,3],['k',2.09,2],['C',2.29,1]]},{r:ON(20),fire:[['k',0,1]]}]});
add('1-5',{...D1, // everything you've learned, then the door: reach it and it jumps back near the start. The floor under you slides
            // back into the wall, so get moving. The bump you climbed sinks flat - an easy walk home? The board in front of the door
            // slides aside as you step up to it: hop the gap.
 start:7,door:27,doorMove:{to:[-18,0]},
 build:R=>{ROOM(R,10,6,29);R.fill(23,14,29,18,'F');R.fill(10,14,10,18,'h');R.fill(12,14,12,18,'r');R.fill(14,14,15,18,'d');R.fill(18,14,22,18,'b')},
 pieces:{F:{states:[[0,0],[7,0]],durs:[0,1.4]},h:{states:[[0,0],[1,0]],durs:[0,.22]},r:{tail:1,states:[[0,0],[0,-1],[0,0]],durs:[0,.12,.3]},
  d:{states:[[0,0],[2,0]],durs:[0,.22]},b:{states:[[0,0],[12,0],[0,0]],durs:[0,.75,.75]}},
 triggers:[{r:ON(10),fire:[['r',0,1]]},{r:AIR(14,15),fire:[['d',.1,1]]},{r:ON(16),fire:[['b',0,1],['b',1.5,2]]},
  {r:[24,9,3,5],fire:[['@',0,1]]},
  {id:'onDoor',enabled:false,fire:[['F',1.6,1],['r',.5,2]],enable:['hx']},
  {id:'hx',enabled:false,r:[10,9,2,5],fire:[['h',0,1]]}]});

/* ---------- ACT III · WINGS : the walls move. Flats slide sideways on tracks: hanging flats (walk under them, but jump
   under one and you hit your head), floor wagons that roll at you, full flats that shove, and the door itself is painted
   on a flat that slides in and out of the wings. ---------- */
const D3={flat:'#f0c79a',ground:'#3a1f2b',ease:1};
add('3-1',{...D3, // THE SHOVE. Blocks hide in the floor at the far side of every gap; as you jump, one rises and shoves your
            // landing away. Let it fire, then go. Gap 1: wait at the edge. Gap 2: wait - but not on the edge tile, it slides
            // away under anyone who stands on it. Gap 3: a low block shoots out of the wall past the door as you land: hop it.
 start:9,door:28,doorRow:13,
 build:R=>{ROOM(R,7,8,29);R.pit(14,15);R.fill(17,14,17,15,'S');R.pit(18,20);R.fill(18,14,18,18,'E');
   R.fill(22,13,29,13,'#');R.fill(22,13,22,14,'K');R.pit(24,25);R.fill(24,13,25,13,' ');R.fill(30,12,30,12,'J')},
 pieces:{S:{dash:1,slam:.18,tail:1,states:[[0,0],[0,-2],[-1,-2],[0,-2],[0,0]],durs:[0,.1,.1,.2,.15]},
  E:{states:[[0,0],[-1,0]],durs:[0,.12]},
  K:{dash:1,slam:.18,tail:1,states:[[0,0],[0,-1],[-1,-1],[0,-1],[0,0]],durs:[0,.1,.1,.2,.15]},
  J:{dash:1,slam:.18,states:[[0,0],[-5,0],[0,0]],durs:[0,.25,.3],lin:[1,2]}},
 triggers:[{r:[13.45,9,.55,5],fire:[['S',0,1],['S',.1,2],['S',1.0,3],['S',1.25,4]]},
  {r:[18.45,9,.55,5],fire:[['K',0,1],['K',.1,2],['K',1.0,3],['K',1.25,4]]},
  {r:[18,13,1,1],cond:'still',wait:.3,fire:[['E',0,1]]},
  {r:ONr(26,26,13),cond:'ground',fire:[['J',.2,1],['J',1.2,2]]}]});

add('3-2',{...D3, // THE RELAY. Step on the board and it carries you out over the drop - then stops dead and drops away.
            // The floor you started on has followed you out: a second board slid up right behind you. Step back onto it
            // before yours goes. It carries you on and stops short of the far side; a flat slams out past the door.
            // Wait for it to pull back, then jump across before this board drops too.
 start:7,door:28,
 build:R=>{ROOM(R,6,6,29);R.pit(9,25);R.fill(9,14,10,14,'a');R.fill(7,14,8,14,'b');R.fill(30,12,31,13,'K')},
 pieces:{a:{dash:1,slam:.12,carry:1,states:[[0,0],[8,0],[8,37]],durs:[0,2.4,1.0],lin:[1]},
  b:{dash:1,slam:.12,carry:1,states:[[0,0],[8,0],[16,0],[16,37]],durs:[0,1.3,1.4,1.0],lin:[1,2]},K:{dash:1,slam:.18,states:[[0,0],[-4,0],[0,0]],durs:[0,.12,.25]}},
 triggers:[{r:ON(9,10),cond:'ground',fire:[['a',.1,1],['a',3.0,2],['b',1.2,1],['b',3.6,2],['K',5.15,1],['K',5.6,2],['b',6.4,3]]}]});

add('3-3',{...D3, // THE SWEEP. Flats shoot across the stage from the wings, fast. A tall one: duck into the slot in the
            // boards and let it fly over. A low one: hop it - and don't hide in the second slot, it drops away. The last one
            // comes from behind you and pins you to the step under the door: hop it as it passes.
 start:7,startRow:13,door:28,doorRow:12,
 build:R=>{ROOM(R,7,6,29);R.fill(6,13,26,13,'#');R.fill(27,12,29,13,'#');R.pit(9,10);R.fill(9,13,10,13,' ');R.set(14,13,' ');
   R.pit(19,19);R.set(19,13,' ');R.fill(19,14,19,18,'F');R.fill(30,11,30,12,'A');R.fill(31,12,31,12,'B');R.fill(4,12,5,12,'C')},
 pieces:{A:{dash:1,slam:.18,states:[[0,0],[-25,0]],durs:[0,.85],lin:[1]},B:{dash:1,slam:.18,states:[[0,0],[-26,0]],durs:[0,.95],lin:[1]},F:FALL(),
  C:{dash:1,slam:.18,states:[[0,0],[23,0]],durs:[0,.75],lin:[1]}},
 triggers:[{r:ONr(13,13.4,13),fire:[['A',.25,1]]},{r:ONr(16.6,17,13),fire:[['B',.2,1]]},
  {r:[19,13,1,1],cond:'still',wait:.3,fire:[['F',0,1]]},{r:ONr(22.4,22.8,13),fire:[['C',0,1]]}]});
add('3-4',{...D3, // THE STAIRS. The steps up to the door slide out of the wall one by one - and slide back in a moment
            // later. Keep pace: too early and there's nothing there, too late and it's gone from under you. The third step is
            // a tease: it snaps back as soon as it appears; wait for it to come again. Then a flat sweeps the ledge: stay down
            // on the third step while it flies over your head, then climb.
 start:7,door:27,doorRow:10,
 build:R=>{ROOM(R,4,6,29);R.pit(9,14);R.fill(15,10,29,13,'#');
   R.fill(15,13,16,13,'a');R.fill(15,12,16,12,'b');R.fill(15,11,16,11,'c');R.fill(30,9,31,9,'K')},
 pieces:{a:{dash:1,slam:.18,states:[[0,0],[-6,0],[0,0]],durs:[0,.2,.2]},b:{dash:1,slam:.18,states:[[0,0],[-4,0],[0,0]],durs:[0,.18,.2]},
  c:{dash:1,slam:.18,states:[[0,0],[-2,0],[0,0],[-2,0],[0,0]],durs:[0,.12,.1,.12,.2]},
  K:{dash:1,slam:.18,states:[[0,0],[-18,0],[0,0]],durs:[0,.5,.5],lin:[1,2]}},
 triggers:[{r:ON(7.8,8.4),fire:[['a',.15,1],['a',2.0,2],['b',1.0,1],['b',3.3,2],['c',1.9,1],['c',2.3,2],['c',2.9,3],['c',5.2,4],
   ['K',3.6,1],['K',4.3,2]]}]});
add('3-5',{...D3, // THE CHASE. A full flat slides in from the left and chases you, almost as fast as you run. A bump pops up
            // out of the floor in front of you: hop it. A wall rises past the next gap and sinks again: ease off for a beat so
            // you jump as it drops - not so long the flat catches you. Last, a low flat shoots out past the door: hop it, or
            // it pins you to the wall behind.
 start:7,door:28,
 build:R=>{ROOM(R,7,6,29);R.fill(14,8,25,9,'#');R.fill(4,11,5,13,'Z');R.pit(11,12);R.fill(16,14,16,15,'P');R.pit(20,21);R.fill(22,14,22,15,'S');R.fill(30,13,31,13,'W')},
 pieces:{Z:{dash:1,states:[[0,0],[21,0]],durs:[0,4.4],lin:[1]},P:{slam:.18,tail:1,states:[[0,0],[0,-1]],durs:[0,.08]},
  S:{slam:.18,tail:1,states:[[0,0],[0,-2],[0,0]],durs:[0,.1,.15]},W:{dash:1,slam:.18,states:[[0,0],[-25,0]],durs:[0,.8],lin:[1]}},
 triggers:[{r:ON(8),fire:[['Z',.35,1]]},{r:ON(15.3,15.6),fire:[['P',0,1]]},{r:[19.35,9,.6,5],fire:[['S',0,1],['S',.6,2]]},
  {r:ON(24,24.4),fire:[['W',.25,1]]}]});

/* ---------- ACT IV · TURNTABLES : planks on pivot posts, spikes all along their undersides. A plank turns half
   over (spikes up) when you stay on it too long, when you land on it, on a beat, or when a trap cues it. ---------- */
const TOSS=(from,d=0,o={})=>['!toss',d,Object.assign({from},o)];
const CRUSHP=(t=16)=>({b:{states:[[0,0],[0,1],[0,0]],speed:t,slam:true},s:{kind:'spike',face:'down',states:[[0,0],[0,1],[0,0]],speed:t}});
const TT=(id,c0,c1,mode,o={})=>Object.assign({id,c0,c1,mode},o);
const TURN=(id,d=0)=>['!turn',d,id];
const D4={flat:'#c9b6e4',ground:'#2a2140',ease:1};   // door 4: a violet stage; the planks are the only thing that moves
add('4-1',{...D4, // the low ceiling. First a strip of floor turns over, spikes up, as you step on it: wait, let it right
            // itself. Then a row of spiked planks hangs low from the flies - walk under them, but jump and you're cut. Under
            // that ceiling two floor planks turn over on a beat, and you can't jump them: walk through as each lies flat.
            // Last, a spiked plank waits above the door and drops as you come: stop short, let it fall and lift, then go.
 start:7,door:28,
 build:R=>{ROOM(R,6,6,29)},
 turns:[TT('h',11,13,'none',{hide:1,hold:.7}),
  TT('k1',16,17,'none',{row:12.15,hang:1,sharp:1}),TT('k2',18,19,'none',{row:12.15,hang:1,sharp:1}),TT('k3',20,21,'none',{row:12.15,hang:1,sharp:1}),TT('k4',22,23,'none',{row:12.15,hang:1,sharp:1}),
  TT('b1',17,18,'beat',{every:1.4,phase:1.4}),TT('b2',21,22,'beat',{every:1.4,phase:.7}),
  TT('x',26,27,'none',{row:10,hang:1,sharp:1})],
 triggers:[{r:ON(9.9,10.2),fire:[TURN('h',0)]},{r:ON(24.6,25),fire:[['!slide',0,{id:'x',to:[0,2.6],dur:.14}],['!slide',.9,{id:'x',to:[0,0],dur:.5}]]}]});
add('4-2',{...D4, // the chase. The floor behind you is planks: step past the start and they turn over one after another,
            // spikes up, a wave rolling after you almost as fast as you run - and they stay up. Run. Over the gap, the boards
            // where you land turn over just ahead of you and come back: jump a beat late, with the wave at your heels.
 start:7,door:28,doorRow:13,
 build:R=>{ROOM(R,5,6,29);R.fill(10,6,13,9,'#');R.fill(23,6,29,8,'#');R.fill(14,13,29,13,'#');R.pit(20,21);R.fill(20,13,21,13,' ')},
 turns:[TT('w0',9,10,'none',{row:14,hide:1,hold:Infinity,dur:.2}),TT('w1',11,12,'none',{row:14,hide:1,hold:Infinity,dur:.2}),TT('w2',13,13,'none',{row:14,hide:1,hold:Infinity,dur:.2}),TT('w3',14,15,'none',{row:13,hide:1,hold:Infinity,dur:.2}),TT('w4',16,17,'none',{row:13,hide:1,hold:Infinity,dur:.2}),TT('w5',18,19,'none',{row:13,hide:1,hold:Infinity,dur:.2}),TT('w6',22,23,'none',{row:13,hide:1,hold:Infinity,dur:.2}),TT('w7',24,25,'none',{row:13,hide:1,hold:Infinity,dur:.2}),TT('w8',26,27,'none',{row:13,hide:1,hold:Infinity,dur:.2}),TT('j',24,25,'none',{row:13,hide:1,hold:.45,dur:.2})],
 triggers:[{r:ON(8.6,9),fire:[TURN('w0',0.50),TURN('w1',0.98),TURN('w2',1.45),TURN('w3',1.69),TURN('w4',2.17),TURN('w5',2.64),TURN('w6',3.90),TURN('w7',4.37),TURN('w8',4.85)]},{r:[20,8,1.5,5],fire:[TURN('j',.42)]}]});
add('4-3',{...D4, // cross-wired. Set foot on the first plank and it's the NEXT one that turns over - wait on the first until
            // the second lies flat again. The third lies spikes-up; it rights itself only while you stand still in front of
            // it. Between them a plank hangs low over the step: it swings over as you pass beneath - wait until its spikes
            // point up, then duck under. And stepping onto the third drops the plank before the door out of sight: wait on it till it comes back up.
 start:7,door:28,
 build:R=>{ROOM(R,6,6,29);R.pit(10,12);R.fill(13,13,14,13,'#');R.pit(15,17);R.fill(18,13,19,13,'#');R.pit(21,23);R.pit(25,27)},
 turns:[TT('a',10,12,'stand',{wait:1.7,hold:.8}),TT('b',15,17,'none',{row:13,hang:1,hold:.6}),TT('c',21,23,'stand',{flipped:1,hold:Infinity,wait:2.4}),
  TT('d',25,27,'none',{hold:.35}),TT('o',18,19,'none',{row:11.45,hang:1,hold:1.2})],
 triggers:[{r:ON(10,12),cond:'ground',fire:[TURN('b',.45)]},{r:ONr(17.75,18,13),fire:[TURN('o',.1)]},{r:[19.3,9,1.7,5],cond:'still',wait:.3,fire:[TURN('c',0)]},
  {r:ON(21,23),cond:'ground',fire:[['!slide',.1,{id:'d',to:[0,10],dur:.2}],['!slide',1.5,{id:'d',to:[0,0],dur:.45}]]}]});
add('4-4',{...D4, // the wave, under a spiked ceiling - no jumping it. A bridge of planks turns over one after another, a wave of spikes rolling toward the door a
            // little slower than you walk. Follow it - close behind, never into it: stop, go, stop. Run into it and
            // the spikes come up through you; hang back and the plank under you turns over too. The last plank isn't in
            // the wave at all - it turns the instant you touch it: from the one before, jump straight for the floor.
            // And as you land, a spiked blade hidden in the wall shoots out past the door along the floor at you: hop it.
 start:7,door:28,
 build:R=>{ROOM(R,6,6,29);R.fill(13,7,20,9,'#');R.pit(10,23)},
 turns:[TT('a',10,11,'beat',{hang:1,every:1.2,phase:1.2}),TT('b',12,13,'beat',{hang:1,every:1.2,phase:0.7}),TT('c',14,15,'beat',{hang:1,every:1.2,phase:0.2}),TT('d',16,17,'beat',{hang:1,every:1.2,phase:2.1}),TT('e',18,19,'beat',{hang:1,every:1.2,phase:1.6}),TT('f',20,21,'beat',{hang:1,every:1.2,phase:1.1}),TT('g',22,23,'step',{hang:1,wait:.06,hold:.9}),TT('k1',12,13,'none',{row:12.15,hang:1,sharp:1}),TT('k2',15,16,'none',{row:12.15,hang:1,sharp:1}),TT('k3',18,19,'none',{row:12.15,hang:1,sharp:1}),TT('z',30,31,'none',{row:13.3,hang:1,sharp:1,hide:1})],
 triggers:[{r:ON(24,25),cond:'ground',fire:[['!slide',.3,{id:'z',to:[-9,0],dur:.55}]]}]});
add('4-5',{...D4, // finale, two tiers. Ride a plank across the drop under a spiked plank sweeping just above your head -
            // it sweeps right over the far end as you arrive: wait for it to pass. Jump to the lift, which rises toward
            // a second spiked plank patrolling the flies: jump for the high ledge only when that one is away. Land, and the
            // boards behind you start turning over; the board before the door turns up too: no stopping - jump it.
 start:7,door:29,doorRow:11,
 build:R=>{ROOM(R,3,6,29);R.fill(6,4,10,6,'#');R.pit(9,23);R.fill(24,11,29,13,'#')},
 turns:[TT('m',9,10,'none',{hang:1,path:[[9,0],[9.4,0]],pdur:1.6}),TT('k',12,14,'none',{row:12.1,hang:1,sharp:1,path:[[5.5,0]],pdur:1.3,pphase:1.3}),
  TT('e',21,22,'none',{hang:1,path:[[0,0],[0,-2.2],[0,-2.4]],pdur:1.0,pphase:3.2}),TT('k2',19,20,'none',{row:9.2,hang:1,sharp:1,path:[[5,0]],pdur:1.0}),
  TT('w',24,25,'none',{row:11,hide:1,hold:Infinity,dur:.2}),TT('f',27,27,'none',{row:11,hide:1,hold:1.2,dur:.2})],
 triggers:[{r:ONr(24,25,11),fire:[TURN('f',0),TURN('w',.6)]}]});
/* ---------- ACT V · THE UNDERSTUDY : a second figure on the upper stage does whatever you do, mirrored - you run
   right, it runs left; you jump, it jumps. Same traps, and if it dies, you die. Each needs its own door; whoever gets
   there first steps in and waits. A step in one lane holds that figure still while the other walks on. ---------- */
const D5={flat:'#bcd8b0',ground:'#1d2a22',ease:1};
const LANES=R=>{ROOM(R,1,6,29);R.fill(6,7,29,9,'#')};   // upper stage: floor row 7; lower stage: floor row 14
add('5-1',{...D5, // meet the understudy. A gap in both lanes: jump together. A gap only in ITS lane, under your feet nothing:
            // jump anyway. A spike pops up in your lane - jump it; then one pops up in its lane while yours is clear.
 start:7,door:28,twin:{start:28,row:7,door:7},
 build:R=>{LANES(R);R.pit(11,12);R.fill(23,7,24,7,' ');R.fill(23,8,24,8,'^');R.fill(17,7,18,7,' ');R.fill(17,8,18,8,'^');R.set(22,14,'p');R.set(10,7,'q')},
 pieces:{p:POP(),q:POP()},
 triggers:[{r:ON(20.6,21),fire:[['p',.02,1]]},{r:[11.2,3,.6,4],fire:[['q',.02,1]]}]});
add('5-2',{...D5, // hold it back. A step in its lane stops the understudy while you walk on - that puts it out of step with
            // you. You need that: under the spiked ceiling in your lane you can't jump, and its gap comes up right there
            // unless it's a step or two behind you. Walk on past the step, then hop to lift it over.
 start:7,door:28,twin:{start:28,row:7,door:7},
 build:R=>{LANES(R);R.set(25,6,'#');R.fill(15,10,19,11,'#');R.fill(15,12,19,12,'v');R.set(14,7,' ');R.set(14,8,'^');R.pit(24,24);R.set(11,7,' ');R.set(11,8,'^')}});
add('5-3',{...D5, // the copy. This understudy doesn't mirror you - it copies, running the same way. A gap in your lane and a
            // step in its: one jump does both. Then a step in YOUR lane holds you back while it walks on ahead - you'll want
            // that: its next gap sits under your spiked ceiling. Last, a spike pops up in its lane out of nowhere.
 start:7,door:28,twin:{start:7,row:7,door:28,copy:1},
 build:R=>{LANES(R);R.pit(11,12);R.set(12,6,'#');R.set(14,13,'#');R.fill(16,10,18,11,'#');R.fill(16,12,18,12,'v');R.set(19,7,' ');R.set(19,8,'^');R.set(25,7,'q')},
 pieces:{q:POP()},
 triggers:[{r:[23.4,3,.6,4],fire:[['q',.02,1]]}]});
add('5-4',{...D5, // cross-wired lanes. What one of you steps on springs a trap on the OTHER. Lift it over its step and its
            // footsteps fire a block that dashes along YOUR floor - hop it. And its last gap sits right under the spiked ceiling
            // in your lane: hold it on its step, walk on a few paces, then lift it over.
            // Past the ceiling a spike pops up under you just as it reaches its last gap - one jump has to clear both.
 start:7,door:28,twin:{start:28,row:7,door:7},
 build:R=>{LANES(R);R.pit(11,12);R.fill(23,7,24,7,' ');R.fill(23,8,24,8,'^');R.fill(30,13,31,13,'K');R.set(26,14,'p');R.set(20,6,'#');R.fill(22,10,24,11,'#');R.fill(22,12,24,12,'v');R.set(10,7,' ');R.set(10,8,'^')},
 pieces:{K:{dash:1,slam:.18,states:[[0,0],[-25,0]],durs:[0,1.3],lin:[1]},p:POP()},
 triggers:[{r:[19.2,3,.6,4],fire:[['K',.05,1]]},{r:ON(24.9,25.3),fire:[['p',.02,1]]}]});
add('5-5',{...D5, // finale: the chase is upstairs. A wall slides in behind the understudy and follows it - stop and it's
            // caught, and so are you. Jump the gaps together. Then a step in YOUR lane stops you while it runs on ahead: its
            // next gap is under your spiked ceiling otherwise. Hop the step - and a block dashes at you along your floor just as you reach the spiked ceiling, where you can't
            // jump: stop short and hop it, quickly, the wall upstairs is still coming. Then the spike by your door.
 start:7,door:28,twin:{start:28,row:7,door:7},
 build:R=>{LANES(R);R.pit(12,13);R.fill(22,7,23,7,' ');R.fill(22,8,23,8,'^');R.set(16,13,'#');R.fill(20,10,23,11,'#');R.fill(20,12,23,12,'v');
   R.set(13,7,' ');R.set(13,8,'^');R.fill(30,2,31,6,'Z');R.set(27,14,'p');R.fill(30,13,31,13,'K')},
 pieces:{Z:{dash:1,states:[[0,0],[-21,0]],durs:[0,4.8],lin:[1]},p:POP(),K:{dash:1,slam:.18,states:[[0,0],[-25,0]],durs:[0,1.2],lin:[1]}},
 triggers:[{r:ON(8.2,8.6),fire:[['Z',.3,1]]},{r:ON(25.3,25.7),fire:[['p',.02,1]]},{r:ON(17.4,18.4),cond:'ground',fire:[['K',.05,1]]}]});
/* ---------- ACT VI · THE UPSIDE-DOWN STAGE : ropes hang from the flies; touch one and the stage turns over for you -
   you fall up and run along the ceiling until you touch another. Holes in the ceiling drop you into the sky; spikes
   that hung harmlessly overhead are now under your feet. The door is on the floor: come down to reach it. ---------- */
const D6={flat:'#e7c2b4',ground:'#2c1b22',ease:1};
add('6-1',{...D6, // the first rope. A spiked pit too wide to jump: jump for the rope and you fall UP onto the ceiling. Walk
            // it upside down - a jump goes down now. Jump the hole, hop the spike hanging there, and then a slab of ceiling
            // slides away right under your feet: jump it too. The second rope brings you back down - and a spike
            // pops up between you and the door as you land: hop it.
 start:7,startRow:13,door:28,doorRow:13,ropes:[[10,9,11],[23,9,11]],
 build:R=>{ROOM(R,8,6,29);R.fill(6,13,10,13,'#');R.pit(11,22);R.fill(11,13,22,13,' ');R.fill(15,0,16,8,' ');R.set(18,9,'v');R.fill(21,0,22,8,'c');R.fill(24,13,29,13,'#');R.set(26,13,'q')},
 pieces:{c:{states:[[0,0],[2,0]],durs:[0,.12],slam:.15},q:POP()},
 triggers:[{r:[20.1,9,.5,1.5],fire:[['c',0,1]]},{r:[24.6,12,1.3,1],cond:'ground',fire:[['q',.06,1]]}]});
add('6-2',{...D6, // zig-zag. Spikes along the floor, and the first rope rides back and forth on a track in the ceiling:
            // time your jump for it and cross upside down. Walking the ceiling you run
            // straight into a second rope that hangs down to the floor - down you go, onto a spike that pops up as you
            // land: jump the moment you touch down. Then a gap - and a spike pops up
            // where you land: jump long.
 start:7,door:29,ropes:[[10,9,12,'m'],[16,9,13]],
 build:R=>{ROOM(R,8,6,29);R.set(10,8,'m');R.fill(10,13,15,13,'^');R.fill(18,0,19,8,' ');R.set(19,14,'p');R.pit(22,22);R.set(26,14,'q')},
 pieces:{p:POP(),q:POP(),m:{kind:'track',base:'#',states:[[0,0],[3,0]],durs:[.7,.7],loop:{every:1.1,phase:0}}},
 triggers:[{r:[17.6,13,1.2,1],fire:[['p',.08,1]]},{r:[24.2,9,.6,5],fire:[['q',0,1]]}]});
add('6-3',{...D6, // the chase. Grab the first rope and a wall starts sliding in behind you, the full height of the stage:
            // up or down, it doesn't care. Cross the ceiling, jump its hole, drop down the long rope, leap the gap straight
            // into the next rope, hop the spike hanging from the ceiling, and as you land
            // a ram shoots along the ceiling out of the far wall at you: hop it too, then drop to the door. Don't stop.
 start:7,door:28,ropes:[[9,9,11],[15,9,13],[20,9,12],[25,9,13]],
 build:R=>{ROOM(R,8,6,29);R.fill(10,13,14,13,'^');R.fill(12,0,13,8,' ');R.pit(19,20);R.fill(21,13,24,13,'^');R.set(23,9,'v');R.fill(4,9,5,13,'Z');R.set(30,9,'J')},
 pieces:{Z:{dash:1,states:[[0,0],[23,0]],durs:[0,3.9],lin:[1]},J:{dash:1,base:'#',slam:.15,states:[[0,0],[-7,0],[0,0]],durs:[0,.5,.4],lin:[1,2]}},
 triggers:[{r:[8.4,9,1.2,4],fire:[['Z',.35,1]]},{r:[20.5,9,1,1.5],fire:[['J',.55,1],['J',.55+.65,2]]}]});
add('6-4',{...D6, // the crumbling ceiling. The floor is all spikes - up the rope you go. But behind you the ceiling starts
            // sliding away, slab after slab, opening onto the sky: keep walking - hop the spike, and hop the stub of rope too
            // (touch it and you drop onto the spikes below). At the end there's no rope down - only a
            // hole, with a rope hanging inside it. Fall up into the hole on purpose, touch that rope, and drop - then hop the spike
            // that pops up between you and the door.
 start:7,door:29,ropes:[[9,9,11],[19,9,8.55],[24,3,7]],
 build:R=>{ROOM(R,8,6,29);R.fill(10,13,21,13,'^');R.set(15,9,'v');R.fill(23,0,24,8,' ');R.fill(12,0,13,8,'a');R.fill(14,0,15,8,'b');R.fill(16,0,17,8,'c');R.fill(18,0,19,8,'d');R.fill(20,0,21,8,'e');R.set(28,14,'q')},
 pieces:{a:{states:[[0,0],[0,-9]],durs:[0,.25],slam:.12},b:{states:[[0,0],[0,-9]],durs:[0,.25],slam:.12},c:{states:[[0,0],[0,-9]],durs:[0,.25],slam:.12},d:{states:[[0,0],[0,-9]],durs:[0,.25],slam:.12},e:{states:[[0,0],[0,-9]],durs:[0,.25],slam:.12},q:POP()},
 triggers:[{r:[10.5,9,1,1.5],fire:[['a',.75,1],['b',1.15,1],['c',1.55,1],['d',1.95,1],['e',2.35,1]]},{r:[25.8,13,1.2,1],cond:'ground',fire:[['q',.1,1]]}]});
add('6-5',{...D6, // finale, with the wall chasing. Up the first rope; hop the hanging spike; fall up into the hole on
            // purpose and touch the rope inside to come down; leap the gap into the rope above it. The last rope rides
            // on a track over the spikes: grab it over the spikes and you drop onto them - wait on the ceiling for it to
            // reach the far end by the door, then run for it before the wall arrives.
 start:7,door:29,ropes:[[9,9,11],[17,3,7],[22,9,12],[24,9,13,'m']],
 build:R=>{ROOM(R,8,6,29);R.fill(10,13,15,13,'^');R.set(12,9,'v');R.fill(16,0,17,8,' ');R.pit(22,23);R.fill(24,13,27,13,'^');R.fill(4,9,5,13,'Z');R.set(24,7,'m');R.set(29,9,'v')},
 pieces:{Z:{dash:1,states:[[0,0],[23,0]],durs:[0,5.2],lin:[1]},m:{kind:'track',base:'#',states:[[0,0],[3,0]],durs:[.55,.55],loop:{every:1.0,phase:1.5}}},
 triggers:[{r:[8.4,9,1.2,4],fire:[['Z',.4,1]]}]});
/* ---------- ACT VII · CURTAIN : red velvet, and it is solid. The main curtain comes DOWN; the travellers close in from
   the wings; borders bob over the stage; a backcloth can carry a painted door. A curtain that closes on you crushes you.
   Psychology: the falling curtain makes you hurry, and hurrying is what the traps feed on. */
const D7={flat:'#dccbab',ground:'#221819',ease:1};
const CURT=(o={})=>Object.assign({look:'velvet',lin:[1,2,3,4,5]},o);
// FLAT(col, real-window rows [r0,r1] or null, opts): a one-tile-thick scenery flat hanging from the flies down to `bot`.
// Solid above and below a real window (you can pass through the hole); a painted window is solid paint.
const FLAT=(id,col,win,o={})=>{const bot=o.bot??13,top=-14,m={states:o.states||[[0,0]],durs:o.durs||[0],lin:[0,1,2,3],loop:o.loop,slam:o.slam};const P={};
 if(win){P[id+'1']={...m,look:'none',rect:[col,top,col,win[0]-1]};if(win[1]<bot)P[id+'2']={...m,look:'none',rect:[col,win[1]+1,col,bot]}}
 else P[id+'1']={...m,look:'none',rect:[col,top,col,bot]};
 P[id]={...m,kind:'drape',look:'flat',rect:[col,top,col,bot],win:win?[[0,win[0]-top,0,win[1]-top]]:[],fake:(o.fake||[]).map(f=>[0,f[0]-top,0,f[1]-top])};return P};
add('7-1',{...D7, // flats. Painted walls, one tile thick, hang across the stage from the flies - each with a window cut in it.
            // A cut-out window shows the stage through it: go through it. A painted one has glass and glazing bars:
            // it's a wall. The first flat bobs up and down - walk through when its window is down at the floor. The second
            // has its painted window at the floor and its real one high up: jump through from the crate. The third rises and
            // falls fast over a pit - leap through its window as it passes.
 start:7,door:28,doorRow:13,
 build:R=>{ROOM(R,1,6,29);R.fill(14,13,20,13,'#');R.set(15,12,'#');R.set(12,12,'v');R.pit(21,22);R.fill(23,13,29,13,'#')},
 pieces:{...FLAT('f',11,[12,13],{bot:19,states:[[0,0],[0,-5]],durs:[.3,.3],loop:{every:1.0,phase:1.0}}),
  ...FLAT('g',17,[9,10],{fake:[[11,12]],bot:12}),
  ...FLAT('h',24,[11,12],{bot:19,states:[[0,0],[0,-4]],durs:[.22,.22],loop:{every:.7,phase:.35}}),
  A:CURT({rect:[-7,2,6,13],edge:'right',states:[[0,0],[22,0]],durs:[0,5.6]}),
  C:CURT({rect:[6,-8,29,1],states:[[0,0],[0,12]],durs:[0,1.5]})},
 triggers:[{r:[6,2,24,12],fire:[['C',10,1]]},{r:[7.9,2,1,12],fire:[['A',0,1]]}]});
add('7-2',{...D7, // pull cords. Curtains closed to the floor bar the way, and a cord with a gold tassel hangs before each.
            // Follow the cord's line along the ceiling - it shows which curtains it works. Two cords hang at the start: the first one's line runs to
            // the border right over it - pull that and it falls on you. Walk under it and jump into the second: its curtain
            // flies out for a moment - run under. The second works two: the far curtain opens, but the border right in
            // front of you drops first - pull, wait for it to lift, then go. The last opens the curtain in front of the
            // door - with a pit between, so pull it, and go at once. And the ceiling curtain is coming down from your first
            // step: once it's low, the pits can't be jumped.
 start:7,door:28,ropeRow:4,
 cords:[{x:8,top:4.2,y:12.2,to:['D'],rearm:1.5,fire:[['D',.15,1],['D',.9,0]]},{x:10,top:4.2,y:12.2,to:['P'],rearm:1.8,fire:[['P',0,1],['P',1.2,0]]},
  {x:17,top:4.2,y:12.2,to:['R','Q'],rearm:3.4,fire:[['R',.3,1],['R',1.2,0],['R',1.8,1],['R',1.8+.6,0],['Q',1.2,1],['Q',3.0,0]]},
  {x:22,top:4.2,y:12.2,to:['E'],rearm:1.5,fire:[['E',.12,1],['E',.9,0]]},{x:23,top:4.2,y:12.2,to:['S'],rearm:2.2,fire:[['S',0,1],['S',1.3,0]]}],
 build:R=>{ROOM(R,3,6,29);R.pit(14,15);R.pit(25,26)},
 pieces:{C:CURT({rect:[6,-8,29,4],states:[[0,0],[0,7.3],[0,9]],durs:[0,5.85,1.2]}),
  D:CURT({rect:[8,-8,9,7],states:[[0,0],[0,6]],durs:[.4,.14],slam:.15}),
  P:CURT({rect:[12,-8,13,13],states:[[0,0],[0,-6]],durs:[.22,.3],slam:.12}),
  R:CURT({rect:[18,-8,19,7],states:[[0,0],[0,6]],durs:[.3,.16],slam:.12}),
  Q:CURT({rect:[20,-8,21,13],states:[[0,0],[0,-6]],durs:[.22,.3],slam:.12}),
  E:CURT({rect:[22,-8,23,7],states:[[0,0],[0,6]],durs:[.4,.14],slam:.15}),
  S:CURT({rect:[27,-8,27,13],states:[[0,0],[0,-6]],durs:[.22,.3],slam:.12})},
 triggers:[{r:[7.9,4,1,10],fire:[['C',0,1],['C',6.05,2]]}]});
add('7-3',{...D7, // counterweight lifts. The door is up on a ledge under the grid. Each plank is roped over a pulley to a lift:
            // stand on the plank and your weight hauls the lift down to you - jump across onto it, and with the plank let
            // go it flies back up with you on it. Ride it up to the shelf, and do it again for the top. On the shelf, two
            // planks: one rope runs to the lift - the other to the border hanging over it. Read the ropes. And the ceiling
            // curtain is coming down onto the top ledge the whole time. A side curtain sweeps the
            // floor behind you at the start, and up top the door won't wait for you: it hops back along the ledge.
 start:7,door:28,doorRow:4,ropeRow:1,doorMove:{to:[-6,0]},
 build:R=>{ROOM(R,0,6,29);R.pit(9,10);R.fill(9,14,10,14,'a');R.pit(11,12);
   R.fill(13,9,18,9,'#');R.set(14,9,'r');R.fill(16,9,17,9,'b');R.fill(21,4,29,4,'#');R.set(27,3,'k')},
 pieces:{C:CURT({rect:[6,-8,29,0],states:[[0,0],[0,1.6],[0,14]],durs:[0,10,1.2]}),
  a:{cw:'A',down:.5,up:0,rate:2,rest:.12,ratio:-10},A:{rect:[11,9,12,9],carry:1},
  r:{cw:'E',down:.5,up:0,rate:3,rest:3,ratio:-16},E:CURT({rect:[14,-8,15,4]}),
  b:{cw:'B',down:.5,up:0,rate:2,rest:.12,ratio:-10}, B:{rect:[19,4,20,4],carry:1},T:CURT({rect:[-7,10,6,13],edge:'right',states:[[0,0],[6,0]],durs:[0,1.6]}),k:{dash:1,slam:.15,states:[[0,0],[-3,0]],durs:[0,.3],lin:[1]}},
 triggers:[{r:[7.9,1,1,13],fire:[['C',0,1],['C',10.3,2]]},{r:[20.6,2,2,2],cond:'ground',fire:[['k',.3,1]]},{r:[7.9,1,1,13],fire:[['T',0,1]]},{r:[25,1,2,3.5],fire:[['@',0,1]]}]});
const BORDER=(c0,c1,o={})=>CURT(Object.assign({rect:[c0,-6,c1,7],states:[[0,0],[0,6]],durs:[.4,.22],slam:.06},o));
add('7-4',{...D7, // the fly bars. A door stands on the floor under the walkway - painted on a cloth over a pit: walk up and the
            // cloth drops away. The real door is right up in the flies, on a ledge under the grid. Two battens fly borders up
            // and down: ride the first out of the orchestra pit to the walkway, and step off while it pauses - it carries
            // on up to the grid and crushes anyone still on it. Don't jump on the walkway: a cord hangs at head height and
            // brings a curtain down. Then the second batten: on at the walkway, off at the door's ledge - and the main
            // curtain is coming down onto that ledge all the while.
 start:7,door:28,doorRow:4,
 cords:[{x:19,top:1.2,y:6.1,to:['Z'],flip:1,rearm:1.2,fire:[['Z',0,1],['Z',.7,0]]}],
 build:R=>{ROOM(R,0,6,29);R.pit(14,16);R.fill(17,8,21,8,'#');R.pit(21,26);R.fill(24,4,29,4,'#')},
 pieces:{C:CURT({rect:[6,-8,29,1],states:[[0,0],[0,1.2],[0,12]],durs:[0,3.6,1.2]}),
  B:{rect:[14,13,16,13],states:[[0,0],[0,-5],[0,-12]],durs:[.45,.8,.5],lin:[0,1,2],carry:1,loop:{every:1.05,phase:1.6}},
  H:CURT({rect:[14,14,16,26],states:[[0,0],[0,-5],[0,-12]],durs:[.45,.8,.5],lin:[0,1,2],loop:{every:1.05,phase:1.6}}),
  G:{rect:[22,8,23,8],states:[[0,0],[0,-4],[0,-7]],durs:[.4,.55,.35],lin:[0,1,2],carry:1,loop:{every:.9,phase:1.4}},
  J:CURT({rect:[22,9,23,24],states:[[0,0],[0,-4],[0,-7]],durs:[.4,.55,.35],lin:[0,1,2],loop:{every:.9,phase:1.4}}),
  Z:CURT({rect:[17,-8,20,4],states:[[0,0],[0,4]],durs:[.5,.15],slam:.15}),
  D:{kind:'drape',look:'cloth',rect:[21,9,26,18],floorRow:14,paint:3,states:[[0,0],[0,10]],durs:[0,.5]}},
 triggers:[{r:[19.6,9,1,5],cond:'ground',fire:[['D',0,1]]},{r:[17,6,3,2.2],cond:'ground',fire:[['C',0,1],['C',3.6+.3,2]]}]});
add('7-5',{...D7, // curtain call. The left traveller sweeps in behind you from the first step - but the border ahead keeps
            // its own beat, so you wait for it with the cloth at your back. Jump the pit, and the backcloth flies: the
            // door on the floor was paint, and so was the floor - it's a pit. The steps and the high walkway were behind it,
            // and now the main curtain is coming down. Climb, wait out the border on the walkway,
            // pull the cord for the door's curtain at the right moment - it
            // only stays open a beat - and don't step on the last plank: its rope drops the border over it.
 start:7,door:28,doorRow:10,ropeRow:5,
 cords:[{x:23,top:5.2,y:8.2,to:['S'],rearm:1.4,fire:[['S',0,1],['S',1.2,0]],fire2:[['S',0,0]]}],
 build:R=>{ROOM(R,3,6,29);R.pit(14,15);R.set(18,13,'#');R.fill(19,12,19,13,'#');R.fill(20,11,20,13,'#');R.fill(21,10,21,13,'#');R.fill(22,10,29,10,'#');R.pit(22,29);R.set(26,10,'v')},
 pieces:{A:CURT({rect:[-7,5,6,13],edge:'right',states:[[0,0],[23,0]],durs:[0,9.6]}),
  a:BORDER(11,12,{loop:{every:.9,phase:.35}}),
  b:BORDER(24,25,{states:[[0,0],[0,2]],durs:[.35,.2],loop:{every:1.0,phase:0}}),
  v:{cw:'L',down:1,up:0,rate:3,rest:3,ratio:-3.2},L:CURT({rect:[26,-8,27,7]}),
  S:CURT({rect:[27,-8,27,9],states:[[0,0],[0,-4]],durs:[.2,.25],slam:.12}),
  C:CURT({rect:[6,-8,29,4],states:[[0,0],[0,4.6]],durs:[0,4.3]}),
  D:{kind:'drape',look:'cloth',rect:[17,5,29,18],floorRow:14,paint:10,states:[[0,0],[0,-16]],durs:[0,.9]}},
 triggers:[{r:[7.9,4,1,10],fire:[['A',0,1]]},{r:[16,12,1.6,2],cond:'ground',fire:[['D',0,1],['C',.4,1]]}]});
/* ---------- ACT VIII · SCRIM : the stage is hidden behind a gauze painted to look like an empty stage. What's
   painted on it is a lie; what's behind it is only seen by the light that shows through - a lamp that flashes, the
   footlight you carry, a tear in the cloth. Every level hides the stage a different way. */
const D8={flat:'#d6ccbd',ground:'#1d191f',ease:1,noTakes:1};
const SCRIM=(o)=>Object.assign({kind:'drape',look:'scrim',floorRow:14},o,{rect:[o.rect[0],o.rect[1],o.rect[2],Math.max(o.rect[3],40)]});
add('8-1',{...D8, // the scrim. Most of the stage is hidden behind a gauze painted to look like the empty stage. A lamp behind it
            // flashes, briefly, now and then, and for that moment the gauze goes see-through: a pit, a step with a blade
            // hanging over it, a crate that shoots out, another pit, a spike in the floor right before the door. And the side curtain is sweeping
            // in behind you, so there's no standing about waiting for flashes. Past the middle the lamp blows: the rest
            // is memory.
 start:7,door:29,
 build:R=>{ROOM(R,2,6,29);R.pit(11,12);R.fill(15,13,17,13,'#');R.set(16,10,'v');R.set(23,13,'k');R.pit(24,25);R.set(27,13,'^')},
 pieces:{k:{dash:1,slam:.15,states:[[0,0],[-2,0]],durs:[0,.25],lin:[1]},q:POP(),
  C:CURT({rect:[6,-8,29,2],states:[[0,0],[0,12]],durs:[0,1.5]}),
  S:{kind:'drape',look:'scrim',rect:[10,3,28,40],floorRow:14,flash:[1.6,.16],ph:.3,fail:17,lamp:18},
  A:CURT({rect:[-7,3,6,13],edge:'right',states:[[0,0],[20,0]],durs:[0,5.0]})},
 triggers:[{r:[6,3,24,11],fire:[['C',12,1]]},{r:[7.9,3,1,11],fire:[['A',0,1]]},{r:[18,12,1.6,2],cond:'ground',fire:[['k',.1,1]]}]});


add('8-2',{...D8, // the footlight. No lamp at all - you carry the only light, and it shows a couple of tiles around you.
            // Up the steps to the walkway over a floor of spikes: a hole, a blade hanging at jump height, a wider hole,
            // a crate that shoots at you, and a spike that comes up out of the walkway right before the door. Find it by feel - and remember it.
 start:7,door:29,doorRow:10,
 build:R=>{ROOM(R,0,6,29);R.set(9,13,'#');R.fill(10,12,10,13,'#');R.fill(11,11,11,13,'#');R.fill(12,10,12,13,'#');
   R.fill(13,10,29,10,'#');R.set(27,10,'q');R.set(15,10,' ');R.fill(19,10,20,10,' ');R.fill(13,13,29,13,'^');R.set(23,7,'v');R.set(17,7,'v');R.set(26,9,'k')},
 pieces:{q:POP(),k:{dash:1,slam:.15,states:[[0,0],[-2,0]],durs:[0,.25],lin:[1]},
  C:CURT({rect:[6,-8,29,0],states:[[0,0],[0,14]],durs:[0,1.5]}),
  S:SCRIM({rect:[8,2,28,18],radius:2.3})},
 triggers:[{r:[6,1,24,13],fire:[['C',14,1]]},{r:[21,8,1.6,2],cond:'ground',fire:[['k',.1,1]]},{r:[26.3,8,1.3,2],cond:'ground',fire:[['q',.06,1]]}]});
add('8-3',{...D8, // the strobe. The lamp behind the gauze stutters - a blink of light every half second - and everything back
            // there is moving: a crusher pumping, a plank shuttling over a wide pit, a ram sliding along the floor, a second
            // crusher by the door. Each blink is one frozen frame: read the rhythm from the frames.
 start:7,door:29,
 build:R=>{ROOM(R,2,6,29);R.pit(14,18);R.fill(14,13,15,13,'m');R.set(20,13,'y')},
 pieces:{x:{rect:[11,-6,12,3],states:[[0,0],[0,9.6]],durs:[.35,.16],lin:[0,1],slam:.08,loop:{every:.7,phase:0}},
  m:{carry:1,states:[[0,0],[3,0]],durs:[.6,.6],lin:[0,1],loop:{every:1.0,phase:0}},
  y:{dash:1,states:[[0,0],[3,0]],durs:[.7,.7],lin:[0,1],loop:{every:1.3,phase:0}},
  z:{rect:[25,-6,26,3],states:[[0,0],[0,9.6]],durs:[.3,.14],lin:[0,1],slam:.08,loop:{every:.6,phase:.3}},
  C:CURT({rect:[6,-8,29,2],states:[[0,0],[0,12]],durs:[0,1.5]}),
  S:SCRIM({rect:[9,3,28,18],flash:[.5,.07],lamp:19})},
 triggers:[{r:[6,3,24,11],fire:[['C',14,1]]}]});
add('8-4',{...D8, // flown in. For a moment the stage is bare - a row of little platforms over a pit of spikes. Then the gauze
            // flies in from the top and comes down over everything. Look hard while you can: one platform drops when you
            // land on it, a crusher pumps over another, and the last two are single boards.
 start:7,door:29,doorRow:13,
 build:R=>{ROOM(R,2,6,29);R.pit(9,26);R.fill(10,13,11,13,'#');R.fill(13,12,14,12,'#');R.fill(17,12,18,12,'f');R.fill(20,11,21,11,'#');R.set(24,12,'#');R.fill(27,13,29,13,'#')},
 pieces:{f:{states:[[0,0],[0,8]],durs:[0,.5],lin:[1]},x:{rect:[20,-6,21,3],states:[[0,0],[0,7.6]],durs:[.35,.16],lin:[0,1],slam:.08,loop:{every:1.0,phase:1.6}},
  C:CURT({rect:[6,-8,29,2],states:[[0,0],[0,12]],durs:[0,1.5]}),
  S:{kind:'drape',look:'scrim',floorRow:14,top:3,rect:[8,-46,28,3],states:[[0,0],[0,48]],durs:[0,13],lin:[1]}},
 triggers:[{r:[6,3,24,11],fire:[['C',14,1],['S',.6,1]]},{r:[17,10,2,2],cond:'ground',fire:[['f',.45,1]]}]});
add('8-5',{...D8, // the lie. The gauze is painted with a whole stage of its own - a pit where the floor is sound, smooth
            // boards over the real pits, and a door halfway along that isn't there. The real door is hidden behind it at
            // the far end. The lamp flashes the truth now and then, your footlight shows a little, and the side curtain
            // is sweeping in behind you.
 start:7,door:27,
 build:R=>{ROOM(R,2,6,29);R.pit(10,11);R.set(13,13,'#');R.set(19,13,'k');R.pit(21,22);R.set(25,14,'q');R.set(19,11,'v')},
 pieces:{k:{dash:1,slam:.15,states:[[0,0],[-2,0]],durs:[0,.25],lin:[1]},q:POP(),
  C:CURT({rect:[6,-8,29,2],states:[[0,0],[0,12]],durs:[0,1.5]}),
  S:SCRIM({rect:[8,3,29,18],flash:[1.4,.15],ph:.2,radius:1.6,lamp:18,paint:[{pit:[15,16]},{door:17},{block:[24,12,24,13]}]}),
  A:CURT({rect:[-7,3,6,13],edge:'right',states:[[0,0],[21,0]],durs:[0,4.7]})},
 triggers:[{r:[6,3,24,11],fire:[['C',13,1]]},{r:[7.9,3,1,11],fire:[['A',0,1]]},{r:[15.5,12,1.5,2],cond:'ground',fire:[['k',.1,1]]},{r:[24.3,12,1.2,2],cond:'ground',fire:[['q',.06,1]]}]});
/* ---------- ACT IX · WIND MACHINE : big fans blow across the stage - left, right or straight up. The streaks
   show where the wind is and which way; a solid block between you and the fan is shelter. A headwind stops you dead
   and blows a jump short; a tailwind throws you twice as far; an updraft lifts you. */
const D9={flat:'#cfdbe0',ground:'#1a2027',ease:1};
const GUST=(every,phase=0)=>({kind:'track',rect:[0,0,0,0],states:[[0,0],[0,0]],durs:[0,0],loop:{every,phase}});
add('9-1',{...D9, // headwind. A wind machine at the far end blows in gusts, harder than you can run. Hide in the lee of each crate
            // while it blows, and jump the next pit in the lull - a jump caught by a gust drops short.
 start:7,door:27,
 winds:[{rect:[6,5,28,13],dir:'L',power:7,sw:'w'}],
 build:R=>{ROOM(R,4,6,29);R.set(10,13,'#');R.pit(11,12);R.set(15,13,'#');R.pit(16,17);R.set(20,13,'#');R.pit(21,22);R.set(25,13,'#')},
 pieces:{w:GUST(1.0,1.0),C:CURT({rect:[6,-8,29,4],states:[[0,0],[0,10]],durs:[0,1.5]})},
 triggers:[{r:[6,5,24,9],fire:[['C',16,1]]}]});
add('9-2',{...D9, // updrafts. Fans under grilles in the floor blow straight up. Drop into the first and it lifts you up to the
            // high ledge - drift across onto it. The next two blow in pulses, each on its own beat, over open pits: float
            // across while it's on - when it cuts out, you drop.
 start:7,door:29,doorRow:10,
 winds:[{rect:[10,4,12,13],dir:'U',power:7},{rect:[17,3,21,13],dir:'U',power:7,sw:'u'},{rect:[25,3,27,13],dir:'U',power:7,sw:'v'}],
 build:R=>{ROOM(R,1,6,29);R.pit(10,12);R.fill(13,7,16,13,'#');R.pit(17,21);R.fill(22,7,24,13,'#');R.pit(25,27);R.fill(28,10,29,13,'#');R.fill(25,2,27,2,'v')},
 pieces:{u:GUST(1.3,.6),v:GUST(1.0,.3),C:CURT({rect:[6,-8,29,1],states:[[0,0],[0,12]],durs:[0,1.5]})},
 triggers:[{r:[6,2,24,12],fire:[['C',16,1]]}]});
add('9-3',{...D9, // crosswinds. Two machines, one at each end, take turns. The pits are too wide to jump - unless the wind is at
            // your back. And when it turns, it blows you back the way you came: get into the lee of the next crate before it does.
 start:7,door:28,
 winds:[{rect:[6,4,28,13],dir:'R',power:5,sw:'a'},{rect:[6,4,28,13],dir:'L',power:6,sw:'b'}],
 build:R=>{ROOM(R,3,6,29);R.pit(10,13);R.fill(15,13,16,13,'#');R.pit(17,20);R.fill(22,13,23,13,'#');R.pit(24,26)},
 pieces:{a:GUST(1.1,1.1),b:GUST(1.1,0),C:CURT({rect:[6,-8,29,3],states:[[0,0],[0,11]],durs:[0,1.5]})},
 triggers:[{r:[6,4,24,10],fire:[['C',16,1]]}]});
add('9-4',{...D9, // the crate. The pit is too wide, and the only thing that can fill it is the big crate on the far side. Wait
            // in the lee of the block: the first gust shoves the crate across and down into the pit - and you can walk over
            // it in the lull. Then a grille in the floor lifts you to the door's ledge - but it pulses, and the headwind
            // blows you back while you're up there. Go up when the fan's on and the wind is down.
 start:7,door:28,doorRow:10,
 winds:[{rect:[6,4,22,13],dir:'L',power:7,sw:'w'},{rect:[21,4,22,13],dir:'U',power:9,sw:'u'}],
 build:R=>{ROOM(R,3,6,29);R.set(9,13,'#');R.pit(11,14);R.set(19,13,'#');R.pit(21,22);R.fill(23,10,29,13,'#')},
 pieces:{w:GUST(1.2,1.2),u:GUST(1.2,0),
  k:{rect:[16,13,19,13],dash:1,slam:.2,states:[[0,0],[-5,0],[-5,1]],durs:[0,.7,.12],lin:[1,2]},
  C:CURT({rect:[6,-8,29,3],states:[[0,0],[0,11]],durs:[0,1.5]})},
 triggers:[{r:[6,4,24,10],fire:[['C',16,1],['k',1.2+.15,1],['k',1.2+.85,2]]}]});
add('9-5',{...D9, // the storm. Both machines again, taking turns: ride the tailwind over the first pit and get into the crate's lee
            // before it turns. Then the grille: it lifts you to the high ledge - but there are spikes in the ceiling over it,
            // so get off it, onto the ledge, before it carries you up into them. Up there the wind still turns: one more
            // gap to throw yourself over on the tailwind, and the door.
 start:7,door:28,doorRow:9,
 winds:[{rect:[6,2,28,13],dir:'R',power:5,sw:'a',at:4},{rect:[6,2,28,13],dir:'L',power:6,sw:'b',at:4},{rect:[18,3,19,13],dir:'U',power:11,sw:'u'}],
 build:R=>{ROOM(R,1,6,29);R.pit(10,13);R.fill(15,13,16,13,'#');R.pit(18,19);R.fill(18,2,19,2,'v');R.fill(20,9,23,13,'#');R.fill(22,8,23,8,'#');R.pit(24,26);R.fill(27,9,29,13,'#')},
 pieces:{a:GUST(1.4,1.4),b:GUST(1.4,0),u:GUST(1.4,1.4),C:CURT({rect:[6,-8,29,1],states:[[0,0],[0,12]],durs:[0,1.5]})},
 triggers:[{r:[6,2,24,12],fire:[['C',18,1]]}]});
/* ---------- ACT X · FLOORS : the boss door. One stage, three floors stacked over each other - a house of traps.
   Trapdoors, lifts, cords and a cage that runs up and down the middle connect them, and every one of them runs on its
   own clock: read the rhythm, then go. ---------- */
const D10={flat:'#e3cdb0',ground:'#1c1716',ease:1};
const HOUSE=R=>{ROOM(R,0,6,29);R.fill(6,9,29,9,'#');R.fill(6,4,29,4,'#')};   // floors: ground row 14, middle row 9, top row 4
const HATCH=(dx,every,phase=0)=>({look:'hatch',states:[[0,0],[0,0],[dx,0]],durs:[.12,0,.12],lin:[0,1,2],loop:{every,phase}});   // shut for 2 beats, open for 1
const POUND=(c0,c1,row,n,every,phase=0)=>({rect:[c0,row,c1,row],states:[[0,0],[0,n]],durs:[.35,.11],lin:[0,1],slam:.08,loop:{every,phase}});
add('10-1',{...D10, // trapdoors. You start on the top floor, and the iron curtain is already coming down on the house: get
            // down to the ground floor and out. Two trapdoors flap open on their own beats - the first drops you into the
            // spike room, the second is the only way down. The hole at the end looks like the way: look what's under it.
 start:7,startRow:4,door:7,
 build:R=>{HOUSE(R);R.fill(10,4,11,4,'t');R.fill(7,8,14,8,'^');R.fill(15,5,16,8,'#');R.fill(13,1,14,1,'v');R.set(15,3,'#');R.fill(18,4,19,4,'u');R.set(23,3,'#');
   R.set(27,4,' ');R.set(28,4,' ');R.fill(27,8,28,8,'^');R.set(25,9,' ');R.set(26,9,' ');
   R.pit(17,18);R.set(14,13,'w');R.set(8,14,'q')},
 pieces:{t:HATCH(2,.5,0),u:HATCH(2,.55,.2),
  K:POUND(21,22,5,3,.75,.3),
  w:{kind:'spike',states:[[0,0],[-4,0]],durs:[.8,.8],lin:[0,1],loop:{every:1.0,phase:0}},
  Q:POUND(21,22,10,3,.8,.1),q:POP(),
  C:CURT({rect:[6,-8,29,0],states:[[0,0],[0,2],[0,7],[0,13]],durs:[0,4,4,5.5],lin:[1,2,3]})},
 triggers:[{r:[7.9,0,1,4],fire:[['C',0,1],['C',4,2],['C',8,3]]},{r:[10,12,1,2],cond:'ground',fire:[['q',.05,1]]}]});
add('10-2',{...D10, // lifts. The door is on the top floor. Two lifts run up the house - and the shaft is a hole whenever the
            // lift is away. The first carries you up to the middle floor. The second stops at the top only for a moment,
            // then rises into the spikes under the grid: step off, quick. Up top the floor has holes over the spikes below.
 start:7,door:28,doorRow:4,doorMove:{to:[-4,0]},
 build:R=>{HOUSE(R);R.pit(11,12);R.set(15,13,'#');R.pit(25,26);R.set(25,9,' ');R.set(26,9,' ');
   R.fill(27,5,29,8,'#');R.fill(22,8,22,8,'^');R.set(16,8,'^');
   R.set(8,9,' ');R.set(9,9,' ');R.set(8,4,' ');R.set(9,4,' ');R.fill(8,1,9,1,'v');
   R.set(16,4,' ');R.fill(19,1,20,1,'v');R.set(27,3,'w')},
 pieces:{A:{look:'lift',rect:[25,14,26,14],carry:1,states:[[0,0],[0,-5]],durs:[.7,.7],lin:[0,1],loop:{every:1.6,phase:0}},
  P:POUND(19,20,10,3,.8,.2),
  J:POUND(19,20,5,3,.7,.35),
  w:{kind:'spike',states:[[0,0],[-4,0]],durs:[.75,.75],lin:[0,1],loop:{every:.95,phase:0}},
  K:POUND(12,13,5,3,.7,0),
  B:{look:'lift',rect:[8,9,9,9],carry:1,states:[[0,0],[0,0],[0,-5],[0,-7]],durs:[.9,0,.6,.3],lin:[0,2,3],loop:{every:1.0,phase:.5}},
  C:CURT({rect:[6,-8,29,0],states:[[0,0],[0,13]],durs:[0,1.5]})},
 triggers:[{r:[26,1,1,3],fire:[['@',0,1]]},{r:[6,0,24,14],fire:[['C',26,1]]}]});
add('10-3',{...D10, // the cord. The way out is on the ground floor - behind a shutter. The cord that lifts it hangs at the far
            // end of the top floor. Ride the fan up through the house, pull the cord - and the shutter is open for a few
            // seconds only: drop down through the house and race it. Pull it on the right beat, or the crusher on the
            // middle floor makes you wait. The other cord on the top floor is not yours.
 start:7,door:28,ropeRow:1,
 winds:[{rect:[19,3,20,13],dir:'U',power:10,sw:'u'}],
 cords:[{x:8,top:.6,y:2.5,tassel:1,to:['G'],rearm:7,fire:[['G',0,1],['G',6.2,0]]},
  {x:15,top:.6,y:2.5,tassel:1,to:['t'],rearm:1.5,fire:[['t',0,1],['t',1.2,0]]}],
 build:R=>{HOUSE(R);R.pit(12,13);R.set(16,13,'#');R.set(19,9,' ');R.set(20,9,' ');R.set(19,4,' ');R.set(20,4,' ');R.fill(19,1,20,1,'v');
   R.set(6,4,' ');R.set(7,4,' ');R.set(12,8,'^');R.set(15,4,'t');R.set(22,9,' ');R.set(23,9,' ')},
 pieces:{u:GUST(1.6,0),G:{rect:[25,10,25,13],states:[[0,0],[0,-5]],durs:[.35,.25],lin:[0,1]},
  t:{look:'hatch',states:[[0,0],[1,0]],durs:[.1,.1],lin:[0,1]},
  K:POUND(16,17,5,3,.75,.2),
  C:CURT({rect:[6,-8,29,0],states:[[0,0],[0,13]],durs:[0,1.5]})},
 triggers:[{r:[6,0,24,14],fire:[['C',30,1]]}]});
const CRACK=(d=.6)=>({look:'crack',states:[[0,0],[0,14]],durs:[0,d],lin:[1]});   // a cracked board: it gives way a moment after you land on it
const STEPON=(c0,c1,row,id,wait)=>({r:[c0,row-1,c1-c0+1,1],cond:'ground',fire:[[id,wait,1]]});
const SWEEP=(r0,r1,dur,dir=-1)=>CURT({rect:dir<0?[30,r0,36,r1]:[-1,r0,5,r1],edge:dir<0?'left':'right',states:[[0,0],[dir*25,0]],durs:[0,dur],lin:[1]});
add('10-4',{...D10, // collapse. The house is coming down. Start at the top with a curtain sweeping the floor behind you; the
            // cracked boards give way a moment after you land on them. One of them is the way down - the other drops you
            // onto spikes. Every floor has its own sweep coming after you, and the cracked boards don't wait.
 start:28,startRow:4,door:28,
 build:R=>{HOUSE(R);R.fill(23,4,24,4,'a');R.fill(22,8,25,8,'^');R.fill(19,1,20,1,'v');R.fill(15,4,17,4,'b');R.set(12,3,'#');
   R.fill(12,9,13,9,'c');R.set(7,9,' ');R.set(8,9,' ');
   R.pit(12,13);R.set(15,13,'w');R.pit(21,22);R.fill(21,14,22,14,'d');R.set(25,13,'#')},
 pieces:{a:CRACK(),b:CRACK(),c:CRACK(),d:CRACK(),
  K:POUND(9,10,5,3,.7,.1),Q:POUND(18,19,10,3,.75,.4),
  w:{kind:'spike',states:[[0,0],[-1,0],[0,0],[1,0]],durs:[.3,.3,.3,.3],lin:[0,1,2,3],loop:{every:.4,phase:0}},
  S3:SWEEP(1,3,6.5),S2:SWEEP(5,8,6.0),S1:SWEEP(10,13,6.5,1)},
 triggers:[{r:[27,1,1,3],fire:[['S3',.3,1]]},STEPON(23,24,4,'a',.3),STEPON(15,17,4,'b',.3),
  {r:[13,5,5,4],cond:'ground',fire:[['S2',0,1]]},STEPON(12,13,9,'c',.25),
  {r:[6,10,4,4],cond:'ground',fire:[['S1',.7,1]]},STEPON(21,22,14,'d',.3)]});
add('10-5',{...D10, // the house. The cage runs up and down the middle of the house without stopping for long - three tiles of
            // shaft that you can only cross while the cage is standing at your floor, with spikes under its floor. The way out
            // is on the ground floor behind the shutter; its cord is at the far end of the top floor. Ride the cage up, pull
            // the cord, and get back down through the house before the shutter drops: a trapdoor, a crusher, the cage again.
 start:7,door:28,ropeRow:1,
 cords:[{x:8,top:.6,y:2.5,tassel:1,to:['G'],rearm:10,fire:[['G',0,1],['G',8.0,0]]}],
 build:R=>{HOUSE(R);R.pit(10,11);R.set(13,13,'w');R.pit(16,18);R.fill(16,9,18,9,' ');R.fill(16,4,18,4,' ');
   R.set(12,3,'x');R.fill(14,1,15,1,'v');R.fill(6,4,7,4,'t');R.set(13,8,'^');R.fill(20,9,21,9,' ')},
 pieces:{Z:{look:'lift',rect:[16,14,18,14],carry:1,states:[[0,0],[0,-5],[0,-10],[0,-5]],durs:[.7,.7,.7,.7],lin:[0,1,2,3],loop:{every:1.3,phase:0}},
  V:{kind:'spike',face:'down',rect:[16,15,18,15],states:[[0,0],[0,-5],[0,-10],[0,-5]],durs:[.7,.7,.7,.7],lin:[0,1,2,3],loop:{every:1.3,phase:0}},
  w:{kind:'spike',states:[[0,0],[-1,0],[0,0],[1,0]],durs:[.25,.25,.25,.25],lin:[0,1,2,3],loop:{every:.35,phase:0}},
  x:{kind:'spike',states:[[0,0],[-2,0]],durs:[.45,.45],lin:[0,1],loop:{every:.8,phase:0}},
  t:HATCH(2,.45,0),
  K:POUND(9,10,5,3,.7,.2),Q:POUND(23,24,10,3,.7,.3),
  G:{rect:[26,10,26,13],states:[[0,0],[0,-5]],durs:[.35,.25],lin:[0,1]},
  C:CURT({rect:[6,-8,29,0],states:[[0,0],[0,13]],durs:[0,1.5]})},
 triggers:[{r:[6,0,24,14],fire:[['C',45,1]]}]});
/* ---------- ACT XI · PORTALS : gates in pairs. Walk into one, step out of its twin - with all your speed, at the
   same height you went in. The ring is the gate's own colour, the swirl inside is the colour of where it goes:
   watch the swirls, because gates move, and gates get re-wired. ---------- */
const D11={flat:'#dfe3ea',ground:'#161a22',ease:1};
const DOWN=(c0,c1,top,n,every,phase=0)=>({rect:[c0,top,c1,top],states:[[0,0],[0,n]],durs:[.35,.11],lin:[0,1],slam:.08,loop:{every,phase}});
const GATE=(c,r,link,col,o={})=>Object.assign({kind:'portal',rect:[c,r,c,r],link,col},o);
const BLUE='#2f8cff',ORNG='#ff8a1e',GRN='#27c26b',PINK='#ee3d8f';
const ROLL=(c,r,vx,o={})=>({kind:'buzz',rect:[0,0,0,0],bz:Object.assign({c:[c,r],r0:.45,path:'roll',vx,wait:.1,stop:o.stop??(vx<0?-5:40)},o)});
const HID=(c,r,link)=>({kind:'portal',rect:[c,r,c,r],link,hidden:1});
const WARP=(c,r,to,o={})=>Object.assign({kind:'portal',rect:[c,r,c,r],link:to},o);
add('11-1',{...D11, // the warp run. A saw comes rolling after you from the start, through walls and all. Two squares in the
            // first pit throw you back to the start, and a spike pops up where you land past it. The square by the wall
            // ducks into the ceiling as you come and drops back down a moment later. Out of the ceiling over the spikes,
            // catch the sliding square - not the one hanging still, that one goes back to the start - and come out
            // over a cracked board, with spikes coming up behind you.
 start:7,door:28,
 build:R=>{ROOM(R,2,6,29);R.pit(9,10);R.set(12,14,'p');R.fill(14,2,14,13,'#');R.fill(19,13,21,13,'^');R.set(17,14,'q');R.pit(26,27);R.fill(26,14,27,14,'k');R.set(25,14,'r')},
 pieces:{d1:WARP(9,16,'s',{rect:[9,15,9,16]}),d2:WARP(10,16,'s',{rect:[10,15,10,16]}),s:HID(7,6,''),p:POP(),
  a:WARP(13,13,'x',{states:[[0,0],[0,-2]],durs:[.12,.12],lin:[0,1],on:[['q',1.25,1]]}),x:HID(16,5,''),q:POP(),
  b:WARP(18,12,'y',{states:[[0,0],[4,0]],durs:[.45,.45],lin:[0,1],loop:{every:1.4,phase:0},on:[['r',1.3,1]]}),y:HID(24,5,''),
  c:WARP(20,10,'s'),k:CRACK(.3),r:POP(),
  S:ROLL(5.4,13.55,3.6,{stop:40,wait:.1})},
 triggers:[{r:[7.6,10,.5,4],fire:[['S',.9,'arm']]},{r:[10.8,12,1,2],cond:'ground',fire:[['p',.08,1]]},
  {r:[11.9,10,.6,4],fire:[['a',0,1],['a',.75,0]]},STEPON(26,27,14,'k',.12)]});
add('11-2',{...D11, // the long drop. A trapdoor flaps open and shut at the edge of a pit far too wide to jump. Two squares slide
            // over it, crossing - one throws you back to the start - and a third hangs higher for anyone who jumps too
            // big. Out of the ceiling, hold on to make the far side; a spike comes up where you land. Then a gap with two
            // squares in it: run off the edge and the far one takes you back to the start - stop, and drop into the near
            // one. It drops you by the door, and the floor there comes up behind you. A saw rolls after you all the way.
 start:7,door:29,
 build:R=>{ROOM(R,2,6,29);R.fill(8,14,9,14,'t');R.pit(11,22);R.set(24,14,'q');R.pit(26,27);R.set(28,14,'r')},
 pieces:{t:HATCH(2,.5,.25),a:WARP(12,12,'x',{states:[[0,0],[4,0]],durs:[.5,.5],lin:[0,1],loop:{every:1.5,phase:0},on:[['q',1.15,1]]}),x:HID(20,4,''),
  d:WARP(16,12,'s',{states:[[0,0],[-4,0]],durs:[.5,.5],lin:[0,1],loop:{every:1.5,phase:0}}),e:WARP(14,9,'s'),s:HID(7,6,''),q:POP(),
  w:WARP(26,16,'z',{rect:[26,15,26,16],on:[['r',.95,1]]}),v:WARP(27,16,'s',{rect:[27,15,27,16]}),z:HID(27,5,''),r:POP(),
  f:WARP(24,10,'s',{states:[[0,0],[-1,0]],durs:[.3,.3],lin:[0,1],loop:{every:.9,phase:0}}),
  S:ROLL(5.4,13.55,3.2,{stop:40,wait:.1}),g1:WARP(25,11,'s'),g2:WARP(28,11,'s'),g3:WARP(18,9,'s')},
 triggers:[{r:[7.6,10,.5,4],fire:[['S',1.2,'arm']]}]});
add('11-3',{...D11, // two walls. A spike pops up as you set off. The square by the first wall runs into the ceiling - fall
            // through the cracked board behind you instead, into the square hidden under the floor. Over the wall a saw
            // starts rolling at you, a spike comes up where you land, and the square by the next wall runs away too -
            // wait for it to come back. One square hangs in the air: it goes back to the start. Past the second wall,
            // a cracked board over a gap and a spike that comes up before the door.
 start:7,door:28,
 build:R=>{ROOM(R,2,6,29);R.set(9,14,'p');R.pit(11,11);R.set(11,14,'k');R.fill(15,2,15,13,'#');R.set(17,14,'q');R.fill(22,2,22,13,'#');R.pit(25,26);R.fill(25,14,26,14,'m');R.set(27,14,'r')},
 pieces:{p:POP(),k:CRACK(.4),w:WARP(11,16,'z',{on:[['S',.25,'arm'],['q',1.3,1]]}),z:HID(17,5,''),
  a:WARP(13,13,'x',{states:[[0,0],[0,-10]],durs:[.3,.3],lin:[0,1]}),x:HID(7,6,''),q:POP(),
  b:WARP(20,13,'y',{states:[[0,0],[0,-8]],durs:[.25,.25],lin:[0,1],on:[['r',1.4,1]]}),y:HID(24,5,''),
  c:WARP(18,10,'x'),S:ROLL(21.4,13.55,-4.5,{stop:15.5,wait:.1}),m:CRACK(.3),r:POP(),g1:WARP(25,10,'x'),g2:WARP(28,11,'x')},
 triggers:[{r:[8.0,12,.5,2],cond:'ground',fire:[['p',.2,1]]},{r:[12.0,10,1,4],fire:[['a',0,1]]},STEPON(11,11,14,'k',.4),
  {r:[18.6,10,.6,4],rearm:2.0,fire:[['b',0,1],['b',1.1,0]]},STEPON(25,26,14,'m',.1)]});
add('11-4',{...D11, // the void. No floor - a row of squares in the dark, and most of them throw you back to the start. Walk
            // off and you're back; jump well and the second one drops you out of the ceiling - over a square that slides
            // back and forth: fall into it while it's under you. Miss, and the ones around it send you back. A square
            // hangs in the air for anyone drifting. Land by the door and spikes come up behind you; stand still at the
            // start and the saw gets you.
 start:7,door:28,doorRow:10,
 build:R=>{ROOM(R,2,6,29);R.pit(9,24);R.fill(25,10,29,13,'#');R.fill(26,10,27,10,'p');R.set(29,10,'u')},
 pieces:{u:POP(),g1:WARP(14,9,'s'),g2:WARP(24,9,'s'),a:WARP(9,15,'s',{rect:[9,14,9,15]}),s:HID(7,6,''),b:WARP(11,15,'c',{rect:[11,14,11,15]}),c:HID(19,6,''),
  d:WARP(13,15,'s',{rect:[13,14,13,15]}),h:WARP(16,15,'s',{rect:[16,14,16,15]}),i:WARP(23,15,'s',{rect:[23,14,23,15]}),
  j:WARP(17,9,'s'),k:WARP(22,9,'s'),
  f:WARP(20,15,'g',{rect:[20,14,20,15],states:[[0,0],[1,0]],durs:[.2,.2],lin:[0,1],loop:{every:.8,phase:0},on:[['p',.75,1],['u',.9,1]]}),g:HID(26,6,''),p:POP(),
  S:ROLL(5.4,13.55,3.0,{stop:8.6,wait:.1})},
 triggers:[{r:[6.4,10,2,4],fire:[['S',1.6,'arm']]}]});
add('11-5',{...D11, // the last warps. A gate sliding over the first drop; out of the ceiling past the wall; a gap with two
            // squares in the dark - the near one throws you back to the start - and the door that jumps back when you
            // come out of the far one.
 start:7,door:28,doorMove:{to:[-3,0]},
 build:R=>{ROOM(R,2,6,29);R.pit(10,13);R.fill(15,2,15,13,'#');R.pit(19,24);R.set(17,14,'q');R.set(26,14,'t');R.set(29,14,'r')},
 pieces:{m:WARP(10,12,'x',{states:[[0,0],[3,0]],durs:[.45,.45],lin:[0,1],loop:{every:1.4,phase:.2}}),x:HID(16,4,''),q:POP(),
  a:WARP(20,16,'s',{rect:[20,14,20,16]}),s:HID(7,6,''),b:WARP(22,16,'c',{rect:[22,14,22,16],on:[['@',.25,1],['t',1.4,1],['r',.9,1]]}),c:HID(27,6,''),t:POP(),r:POP(),
  S:ROLL(5.4,13.55,2.6,{stop:9.9,wait:.1}),e1:WARP(11,9,'s'),e2:WARP(13,9,'s'),a3:WARP(24,16,'s',{rect:[24,14,24,16]}),h:WARP(21,10,'s')},
 triggers:[{r:[6.4,10,2,4],fire:[['S',1.8,'arm']]},{r:[16.2,12,2,2],cond:'ground',fire:[['q',.12,1]]}]});
/* ---------- ACT II · LIGHT BRIDGES : lamps on the ledges throw beams across the pits, and light is solid ----------
   The rule, always visible: a lamp lights when you step up beside it; its beam GROWS across at a steady speed, HOLDS while
   the lamp's gauge runs down, then SHRINKS back home. Cross on it: outrun the tip and you fall off the end; dawdle and it
   pulls out from under you. Some lamps are lit by stepping onto the far ledge instead, and some beams die from the lamp end. */
const DROPSPIKES=(R,x0,x1,row)=>{R.fill(x0,2,x1,row-1,'#');R.fill(x0,row,x1,row,'v')};   // a spiked block hung from the grid, reaching down to `row`
const LB=(from,o={})=>Object.assign({kind:'beam',from,grow:6,hold:1,shrink:5,near:2},o);
const LIGHT=(id,d=0)=>[id,d,'light'],CUT=(id,d=0)=>[id,d,'cut'];
const D2={flat:'#8fb6d9',ground:'#1e2638',ease:1};   // door 2: a blue-lit stage; the beams are the only bright thing in it
add('2-1',{...D2, // light is solid. The first lamp lights as you walk up, but its beam grows slower than you run: run on and you
            // overtake the tip. The second bridge is already lit - near its end the lamp flickers and dies: jump when it
            // flickers. Land, and the lamp on the post by the door fires a solid RAM at you, body high, to punch you back into
            // the pit: jump on top of it and ride it to the door.
 start:7,door:28,build:R=>{ROOM(R,6,6,29);R.pit(10,13);R.fill(10,14,13,14,'a');R.pit(17,21);R.fill(17,14,21,14,'b');R.pit(25,26);R.fill(22,13,26,13,'r');R.set(27,13,'#')},
 pieces:{a:LB('L',{grow:3.5,hold:4,shrink:4,near:2}),b:LB('L',{lit:1,hold:undefined,near:undefined}),r:LB('R',{ram:1,near:undefined,grow:5.5,hold:1.4,shrink:4})},
 triggers:[{r:ON(20.2,21),cond:'ground',fire:[['b',0,'flick'],['b',.3,'off']]},{r:ON(22.4,23.4),fire:[LIGHT('r',.3)]}]});
add('2-2',{...D2, // wait for it - but not there. The first pit's lamp is on the far side and lights only while you wait at the edge;
            // its beam comes, waits, and pulls back - go. Stop where you land and the ceiling comes down on you: walk on to the
            // next edge and wait there. That beam reaches you and then dies from its far end, so the ledge drifts away - run
            // and jump. And the door? Reach it and it jumps all the way back to the start: cross both pits the other way.
 start:7,door:28,doorMove:{to:[-20,0]},build:R=>{ROOM(R,6,6,29);R.pit(10,15);R.fill(10,14,15,14,'a');R.pit(19,24);R.fill(19,14,24,14,'b');R.fill(16,6,17,6,'k')},
 pieces:{a:LB('R',{near:undefined,grow:6,hold:1.8,shrink:3.5,relight:1}),b:LB('R',{near:undefined,grow:6,hold:.5,back:'lamp',shrink:2.2,relight:1}),k:{...BAR(7),base:undefined,speed:22}},
 triggers:[{r:[9.4,13,1.6,1],cond:'still',wait:.2,rearm:.5,fire:[LIGHT('a',.05)]},{r:[16.6,13,1.4,1],cond:'still',wait:.45,fire:[['k',0,1],['k',.9,2]]},
  {r:[18.2,13,.8,1],cond:'still',wait:.2,rearm:.5,fire:[LIGHT('b',.05)]},{r:[26.6,9,2.2,5],fire:[['@',0,1]]},
  {id:'onDoor',enabled:false,enable:['bk2','ak2']},{id:'bk2',enabled:false,r:[25,13,1.4,1],cond:'still',wait:.2,rearm:.5,fire:[LIGHT('b',.05)]},
  {id:'ak2',enabled:false,r:[16,13,.35,1],cond:'still',wait:.2,rearm:.5,fire:[LIGHT('a',.05)]}]});
add('2-3',{...D2, // the switch. The blue lamp lights as you walk up; let its beam reach the far side (it grows slower than you run).
            // You walk out on it; halfway, an amber beam grows over your head from the far side
            // and the blue one flickers and dies - jump up onto the amber. The amber dies from its lamp end, so the far ledge
            // drifts away: keep running and jump for the post. Land on the post and the floor between it and the door slides
            // away into the wall: jump from the post straight to the door.
 start:7,door:29,build:R=>{ROOM(R,6,6,30);R.pit(10,25);R.fill(10,14,25,14,'a');R.fill(12,13,25,13,'c');R.set(26,13,'#');R.fill(27,14,28,18,'s')},
 pieces:{a:LB('L',{grow:4.5,hold:undefined,near:2,tint:'B'}),c:LB('R',{near:undefined,grow:9,hold:.3,back:'lamp',shrink:2.6,tint:'A'}),s:{states:[[0,0],[2,0]],durs:[0,.22]}},
 triggers:[{r:ON(14),cond:'ground',fire:[LIGHT('c',0),['a',.55,'flick'],['a',.85,'off']]},{r:ONr(26,26,13),cond:'ground',fire:[['s',.12,1]]}]});
add('2-4',{...D2, // a lamp set in the floor throws a COLUMN of light that lifts you. It's the only way up - but it keeps rising
            // into the ceiling: step off at the top. Jump for the ledge and its first boards slide away under your feet: ride
            // higher, jump later. Up top, a beam lights across a slot as you reach it; a spike pops up on the far side.
 start:7,door:28,doorRow:10,build:R=>{ROOM(R,6,6,29);R.fill(16,10,29,13,'#');R.fill(15,10,15,18,' ');R.fill(14,7,14,13,'u');R.fill(16,10,17,13,'f');R.fill(16,14,16,18,',');R.fill(20,10,21,15,' ');R.fill(20,10,21,10,'a');R.set(22,10,'o')},
 pieces:{u:LB('U',{grow:2.4,hold:.6,shrink:3,near:.35}),a:LB('L',{grow:5,hold:1.2,shrink:4,near:.9}),f:{states:[[0,0],[1,0]],durs:[0,.25]},o:POP()},
 triggers:[{r:AIR(21),fire:[['o',.05,1]]},{r:AIR(15,16),cond:'air',fire:[['f',.08,1]]}]});
add('2-5',{...D2, // finale. The first lamp lights as you walk up - wait for it to reach across. Step on and the bridges die from the
            // lamp end one after another behind you: run. Halfway, the far lamp fires a ram at body height over the last pillar:
            // jump on top of it and ride it. Reach the door and it jumps back to the first pillar. Wait by the post: the ram
            // relights as a bridge going your way; walk it, and the dead bridge ahead lights again as you come - just in time.
 start:7,door:28,doorMove:{to:[-13,0]},build:R=>{ROOM(R,8,6,29);R.pit(10,14);R.fill(10,14,14,14,'a');R.pit(16,20);R.fill(16,14,20,14,'b');R.pit(22,26);R.fill(21,13,26,13,'r');R.set(27,13,'#')},
 pieces:{a:LB('L',{grow:4.5,hold:undefined,back:'lamp',shrink:4.6,near:2}),b:LB('L',{lit:1,hold:undefined,back:'lamp',shrink:4.6,near:undefined,grow:6,relight:1}),r:LB('R',{ram:1,near:undefined,grow:10,hold:1.6,shrink:3,relight:1})},
 triggers:[{r:ON(11),fire:[CUT('a',.05),CUT('b',1.36)]},{r:ON(18),fire:[LIGHT('r',0)]},{r:[27.4,9,1.6,5],fire:[['@',0,1]]},
  {id:'onDoor',enabled:false,enable:['rb']},{id:'rb',enabled:false,r:[27.7,13,1.3,1],cond:'still',wait:.2,rearm:.6,fire:[LIGHT('r',.05),LIGHT('b',.6)]}]});

/* ---------- the sixteen acts ---------- */
const NAMES=['The floor moves','Light bridges','Wings','Turntables','The understudy','Upside down','Curtain','Scrim','Wind machine','Floors','Portals'];
LEVELS.sort((p,q)=>p.id.localeCompare(q.id,undefined,{numeric:true}));
NAMES.forEach((n,i)=>DOORS.push({n:i+1,name:n,levels:LEVELS.filter(l=>l.id.split('-')[0]==String(i+1)).map(l=>l.id)}));
})();
