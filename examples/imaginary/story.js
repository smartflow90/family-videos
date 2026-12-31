// IMAGINARY: the same moment with no limits. One idea taken from the video grows until it fills the screen.
// Here: grandpa tosses the pancake too hard, and they fly off on it, above the houses, up to the moon.
(()=>{'use strict';
const {at,pop,whale,moon,house,puff,star,confetti,balloon}=PROPS;
const S=.476;
// the pancake they ride on; the syrup drips and the butter slides
function ship(t){for(let i=0;i<3;i++){const u=(t*1.1+i/3)%1;g.globalAlpha=1-u;puff(-330-u*240,50+Math.sin(i*3)*30,.28+u*.3,'#fff');g.globalAlpha=1}
  P('M-390 0C-390 90 390 90 390 0C390 -70 -390 -70 -390 0Z','#b9763a',OUT,11);E(0,-14,372,58,'#f0c479',OUT,7);
  P('M-260 -30C-120 -66 160 -66 270 -28C300 0 250 10 236 44C226 76 196 70 196 34C170 14 90 20 70 40C62 100 22 96 26 36C-30 14 -120 14 -150 30C-160 66 -192 62 -190 22C-250 14 -296 -8 -260 -30Z','#d98a2b',OUT,7)}
SCENES.fly={dur:8,draw(t,o){
  const up=ez((t-.2)/6.6),c=(a,b)=>`rgb(${a.map((v,i)=>Math.round(mix(v,b[i],up)))})`;               // day turns into night on the way up
  PROPS.bg(c([143,212,238],[31,35,80]),c([253,243,211],[92,84,150]));
  if(up>.45){g.globalAlpha=cl((up-.45)*3);for(let i=0;i<40;i++)star(rnd(i)*1080,rnd(i+50)*1000,6+rnd(i+9)*12*(.6+.4*Math.sin(t*3+i)));g.globalAlpha=1}
  moon(850,mix(-300,210,ez((t-3.4)/2.6)),1,t,{awake:t>5.4?1:.15});
  const drop=up*1500;g.save();g.translate(0,drop);P('M-50 1130Q260 980 560 1080T1130 1040V1500H-50Z','#a9d6b0',OUT,9);house(190,1130,.8,t);house(900,1120,.7,t,{color:'#f3c9b2',roof:'#5b7fa6'});PROPS.tree(560,1140,.6,t);g.restore();
  for(let i=0;i<6;i++){const y=((i*330+t*230)%1900)-250;puff(i%2?930:130,y,.75+.3*rnd(i),HEADS.blend('#ffffff','#8f8ac0',cl((up-.35)*3)))}
  if(t>2.2&&t<6.4)whale(mix(1500,-500,(t-2.2)/4.2),330+Math.sin(t*2)*30,.62,t);
  house(mix(-260,190,ez((t-3)/2)),700,.42,t,{fly:1});
  const X=540+Math.sin(t*1.1)*34,Y=mix(1040,1010,up)+Math.sin(t*2.3)*20,R=Math.sin(t*1.6)*.05-.04;
  at(X,Y,1,()=>{ship(t);
    const ride=(id,x,ph,extra)=>puppet(id,u=>({x,y:-6,s:S,lean:Math.sin(u*2.3+ph)*4,tilt:Math.sin(u*2.1+ph)*5,drop:14+Math.abs(Math.sin(u*2.3))*14,...extra(u)}),t);
    ride('saba',-150,0,u=>({armR:{a:70,f:20,e:34,hand:'open'},armL:{a:66+Math.sin(u*9)*10,f:0,e:40,hand:'open'},look:u<3?[.3,.8]:[.6,-.7],brow:.9,mouth:u<2.6?'o':'grin',mo:.8}));
    ride('mika',165,1,u=>({armR:{to:[330,-1420+Math.sin(u*8)*50,60],el:[1,.3,0],hand:'open'},armL:{to:[-330,-1420-Math.sin(u*8)*50,60],el:[-1,.3,0],hand:'open'},look:[.4,-.6],happy:1,brow:.6,mouth:'grin',mo:1}));
    at(-300,-52+Math.sin(t*3)*3,1,()=>{P('M-46 -30L30 -40L56 -16V16L-20 28L-46 4Z','#ffe98a',OUT,8);L('M-46 -30L-20 -4L56 -16M-20 -4V28',OUT,5)})},R);
  if(t>6)confetti(t,6,50)}};
})();
