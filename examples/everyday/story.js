// EVERYDAY: an ordinary moment around the same people. They stay in a real place, and a thought cloud shows only
// what is being talked about. Here: Mika says how many pancakes she wants.
(()=>{'use strict';
const {thought,pop,at}=PROPS;
const S=.56,feet=(id,y)=>y+590*S*scaleOf(id);
const pancake=(x,y,k=1)=>at(x,y,k,()=>{E(0,0,92,24,'#c98a45',OUT,7);E(0,-7,80,15,'#f0c479')});
SCENES.table={dur:7,draw(t,o){
  wall('#e9f1e4','#d8e6d2','#d9b9a4',1010);RR(90,560,170,210,10,'#fffaf0',OUT,8);P('M100 760L150 680L190 720L220 670L250 760Z','#8cc789','',0);E(210,620,22,22,'#f9cf5c');
  const n=Math.floor(cl((t-1.5)/3.2)*9);                                     // the tower grows while she counts
  puppet('saba',u=>{const wow=ez((u-3.4)/.4);return{x:330,y:feet('saba',1050),s:S,noLegs:1,tilt:2+wow*3+Math.sin(u*2)*1,lean:-wow*2,look:u<1.2?[.8,.2]:[.4,-.7*wow-.2],brow:wow,
    armR:{to:[150,-800,220],hand:'relax'},armL:mixArm({to:[-160,-800,220],hand:'relax'},{to:[-230,-1190,150],el:[-1,.5,0],hand:'open',over:1},wow),mouth:wow>.5?'o':'smile',mo:.55}},t);
  puppet('mika',u=>{const k=ez((u-.9)/.5),c=Math.sin(u*5.5)*k*(u<5?1:0);return{x:760,y:feet('mika',1050),s:S,noLegs:1,tilt:-3+c*3,lean:c,look:u<1.2?[-.7,-.3]:[-.35,-.9],brow:.5*k,
    armL:mixArm({a:12,f:20,e:60},{to:[-190,-1010+c*40,230],el:[-1,.7,0],hand:'open',over:1},k),armR:mixArm({a:12,f:20,e:60},{to:[250,-1120-c*40,200],el:[1,.7,0],hand:'open',over:1},k),
    mouth:u>1&&u<5?'talk':'grin',mo:u<5?.45+.45*Math.sin(u*13):.8}},t);
  RR(-40,1046,1160,360,30,'#d39a68',OUT,9);L('M-20 1100H1100','#b97f50',8);E(540,1120,130,30,'#fffdf8',OUT,8);pancake(540,1108,.9);
  thought(600,265,pop(t,1)*.84,t,[770,640],()=>{P('M-500 130H500V400H-500Z','#e8f3e4','',0);E(0,150,150,30,'#fff',OUT,7);
    for(let i=0;i<n;i++)pancake(Math.sin(i*1.9+t*1.5)*i*1.6,134-i*30,1.05);
    if(n>8){const k=pop(t,4.9);at(0,134-n*30+6,k,()=>{P('M-30 -14H34L26 12H-24Z','#ffe98a',OUT,6)})}})}};
})();
