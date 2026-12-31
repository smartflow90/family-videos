// Builds a whole character from a short recipe (see references/characters.md). Everything is drawn here, in code:
// head, hair, beard, glasses, head coverings, clothes and shoes. The result is a puppet for engine.js.
// Head coordinates: face centre x = 0, eyes y = 640, mouth y = 806, chin about 926, top of the skull about 330.
const HEADS=(()=>{'use strict';
const BX=300,BY=40,BW=1200,BH=1240,CX=897;
const hex=c=>{c=c.replace('#','');if(c.length===3)c=[...c].map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(c.slice(i,i+2),16))};
const rgb=a=>'#'+a.map(v=>Math.round(cl(v,0,255)).toString(16).padStart(2,'0')).join('');
const blend=(a,b,k)=>{a=hex(a);b=hex(b);return rgb(a.map((v,i)=>mix(v,b[i],k)))};
const dark=(c,k=.25)=>blend(c,'#1c1016',k),light=(c,k=.25)=>blend(c,'#fff4e2',k);
const SKINS={pale:'#fde0cb',light:'#fbd3b8',medium:'#f3c09a',olive:'#e3ab7f',tan:'#cf925f',brown:'#a86b43',dark:'#7b4a30',deep:'#583322'};
const EYES={brown:'#6e4030',dark:'#3d261d',hazel:'#8a6a3a',green:'#6f8a4c',blue:'#4f86ad',grey:'#74858f'};
const HAIRS={black:'#2b2226',darkbrown:'#43302a',brown:'#6b4630',lightbrown:'#94683f',blond:'#d3a75a',platinum:'#ecd7a4',red:'#b4552d',ginger:'#d07a38',grey:'#a3a1a4',white:'#e6e3e0'};
const pick=(t,v,d)=>t[v]||(typeof v==='string'&&v[0]==='#'?v:t[d]);
let R=1;const rand=()=>rnd(R++);
function canvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const o=g;g=c.getContext('2d');g.lineJoin=g.lineCap='round';f();g=o;return c}
const inHead=f=>canvas(BW,BH,()=>{g.translate(CX-BX,-BY);f()});
const lin=(x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach((c,i)=>q.addColorStop(i/(s.length-1),c));return q};
const clipTo=(p,f)=>{g.save();g.clip(typeof p==='string'?new Path2D(p):p);f();g.restore()};

// ---------- hair: every style is made of ribbons ----------
// a tapering lock along points, with its own outline, inner strands and a highlight
function ribbon(pts,w,H,o={}){const n=pts.length,A=[],B=[],N=[];for(let i=0;i<n;i++){const p=pts[Math.max(0,i-1)],q=pts[Math.min(n-1,i+1)],m=Math.hypot(q[0]-p[0],q[1]-p[1])||1,nx=-(q[1]-p[1])/m,ny=(q[0]-p[0])/m,u=i/(n-1),r=w*(o.shape?o.shape(u):Math.pow(Math.sin(Math.PI*mix(.16,1,u)),.7))/2+.6;N.push([nx,ny,r]);A.push([pts[i][0]+nx*r,pts[i][1]+ny*r]);B.push([pts[i][0]-nx*r,pts[i][1]-ny*r])}
  const p=new Path2D();A.forEach((q,i)=>p[i?'lineTo':'moveTo'](...q));B.reverse().forEach(q=>p.lineTo(...q));p.closePath();const tone=o.tone??0,base=tone<0?dark(H.c,-tone):light(H.c,tone);
  g.fillStyle=base;g.fill(p);g.save();g.clip(p);const strand=(k,col,lw,a=.08,b=.9)=>{g.beginPath();for(let i=Math.floor(a*n);i<Math.ceil(b*n);i++)g.lineTo(pts[i][0]+N[i][0]*N[i][2]*k,pts[i][1]+N[i][1]*N[i][2]*k);g.strokeStyle=col;g.lineWidth=lw;g.stroke()};
  strand(.72,dark(base,.28),w*.3,0,1);strand(-.45,light(base,.3),w*.17,.16,.62);strand(.15,dark(base,.22),Math.max(2,w*.06),.1,.95);strand(-.12,dark(base,.16),Math.max(2,w*.045),.3,.98);g.restore();g.strokeStyle=o.soft?blend(H.line,base,o.soft):H.line;g.lineWidth=o.lw||5;g.stroke(p)}
const along=(f,n=26)=>Array.from({length:n+1},(_,i)=>f(i/n));
const bz=(a,b,c,d)=>u=>[0,1].map(i=>(1-u)**3*a[i]+3*u*(1-u)**2*b[i]+3*u*u*(1-u)*c[i]+u**3*d[i]);
// one curl: a short tail that rolls into a ring
function curl(x,y,r,a,dir,H,tone=0){r*=1.12;E(x,y,r*.62,r*.62,dark(H.c,.4));ribbon(along(u=>{const q=a+dir*u*5,k=r*mix(1.2,.3,u**.9);return[x+Math.cos(q)*k,y+Math.sin(q)*k]},26),r*1.02,H,{tone,lw:4,shape:u=>Math.max(.06,Math.sin(Math.PI*mix(.03,.9,u))**.75*mix(1,.62,u))})}
// a hanging ringlet
function ringlet(x,y,len,w,H,tone,lean=0){const n=Math.max(2,Math.round(len/(w*1.15)));for(let i=n-1;i>=0;i--){const k=i/n,yy=y+len*k,xx=x+lean*k+Math.sin(i*1.7+x)*w*.14,q=w*mix(1,.62,k),s=i%2?1:-1;ribbon(along(bz([xx-s*q*.62,yy-q*.42],[xx-s*q*.3,yy+q*.62],[xx+s*q*.5,yy+q*.66],[xx+s*q*.62,yy+q*.1]),14),q*.86,H,{tone:tone+(i%2?.04:-.05),lw:4.5,shape:u=>Math.sin(Math.PI*mix(.14,.92,u))**.55})}}
// the hair cap on one side: strands between an inner curve (hairline) and an outer curve (silhouette)
function sweep(inner,outer,n,w,H,o={}){for(let j=0;j<n;j++){const k=1-j/(n-1||1),wob=(o.wave||0);ribbon(along(u=>{const a=inner(u),b=outer(u),s=Math.sin(u*(o.freq||9)+j*.8)*wob*u;return[mix(a[0],b[0],k)+s,mix(a[1],b[1],k)+s*.3]},o.n||30),w*mix(1.15,.95,k)*(j%3===1?1.35:.95),H,{tone:(o.tone||0)+[.03,-.05,.07,-.02,0][j%5],shape:o.shape,lw:o.lw||4,soft:j?.42:0})}}
const LONG={long:1,'long-wavy':1,'long-curly':1,bob:1,'curly-bob':1};
// each style returns {back(), behind(), front()}: back is drawn behind the body, behind is drawn behind the face, front over the forehead
function hairStyle(h,W){const H={c:h.color,line:dark(h.color,.62)},s=h.style,top=h.top||0,px=h.part==='left'?-86:h.part==='right'?86:h.part==='middle'?0:-60,none=()=>{};
  const mass=(d,c)=>{P(d,c||dark(H.c,.35),H.line,8)};
  const T=250-top; // top of the hair
  if(s==='bald')return{back:none,behind:none,front:h.sides===false?none:()=>{for(const m of[-1,1])for(let i=0;i<5;i++){ribbon(along(bz([m*(W-14+i*6),560-i*4],[m*(W+22),580+i*14],[m*(W+20),620+i*12],[m*(W-2),660+i*12]),12),24,H,{lw:4,tone:(i%2)*.06})}}};
  if(s==='buzz')return{back:none,behind:none,front(){const d=`M${-W-6} 610C${-W-34} 400 -150 306 0 304C150 306 ${W+34} 400 ${W+6} 610C${W-8} 560 ${W-22} 520 ${W-46} 486C110 452 -110 452 ${-W+46} 486C${-W+22} 520 ${-W+8} 560 ${-W-6} 610Z`;const p=P(d,lin(-200,300,220,600,light(H.c,.12),H.c,dark(H.c,.2)),H.line,8);clipTo(p,()=>{for(let i=0;i<460;i++){const x=-W-30+rand()*(2*W+60),y=300+rand()*300;L(`M${x} ${y}l${x*.03} ${8+rand()*7}`,rand()>.6?light(H.c,.25):dark(H.c,.3),3)}})}};
  if(s==='short'||s==='spiky'||s==='receding'){const rec=s==='receding';return{back:none,behind(){mass(`M${-W-20} 640C${-W-60} 420 -190 ${T+10} 0 ${T}C190 ${T+10} ${W+60} 420 ${W+20} 640Z`)},front(){
    for(const m of[-1,1])for(let i=0;i<6;i++)ribbon(along(bz([m*(W-30+i*11),470-i*4],[m*(W+4+i*8),510],[m*(W+10+i*4),570],[m*(W-2+i*3),650-i*8]),12),34,H,{lw:4.5,tone:-.06+(i%2)*.06});
    if(s==='spiky'){for(let r=0;r<3;r++)for(let i=0;i<=11-r;i++){const u=i/(11-r),a=Math.PI*(1.02+u*.96),x=Math.cos(a)*(W+4-r*22),y=476+Math.sin(a)*(176-r*46);const tx=Math.cos(a)*(W+70-r*20)+20,ty=476+Math.sin(a)*(286-r*62)-(rand()*20);ribbon(along(bz([x*.9,y+40],[x,y],[mix(x,tx,.5),mix(y,ty,.6)],[tx,ty]),12),58,H,{lw:5,tone:((i+r)%3-1)*.06,shape:u=>Math.pow(1-u,.6)*.95+.02})}return}
    if(rec){for(const m of[-1,1])sweep(bz([m*8,392],[m*70,372],[m*140,404],[m*(W-14),500]),bz([m*8,T+34],[m*130,T+30],[m*(W+20),370],[m*(W+22),520]),6,40,H);return}
    const q=px<0?1:-1; // brushed from the part to the other side
    sweep(bz([-q*64,456],[-q*110,448],[-q*150,464],[-q*(W-8),530]),bz([-q*50,T+20],[-q*150,T+14],[-q*(W+40),360],[-q*(W+24),540]),6,44,H);
    sweep(bz([-q*72,470],[q*10,420],[q*120,452],[q*(W-4),540]),bz([-q*70,T+30],[q*60,T-44],[q*(W+50),310],[q*(W+26),540]),9,50,H)}}}
  if(s==='bowl'){return{back:none,behind(){mass(`M${-W-26} 690C${-W-90} 420 -200 ${T+4} 0 ${T}C200 ${T+4} ${W+90} 420 ${W+26} 690Z`)},front(){for(const m of[-1,1])sweep(bz([m*4,330],[m*90,330],[m*(W-36),440],[m*(W-22),610]),bz([m*4,T+14],[m*170,T+4],[m*(W+66),400],[m*(W+20),700]),7,50,H);for(let i=0;i<=9;i++){const x=mix(-W+26,W-26,i/9);ribbon(along(bz([x*.35,320],[x*.7,380],[x*.98,450],[x*1.02+6,548-Math.abs(x)*.02]),14),62,H,{tone:((i%3)-1)*.05,shape:u=>Math.sin(Math.PI*mix(.25,.93,u))**.5})}}}}
  if(s==='curly'||s==='afro'){const af=s==='afro',ex=af?96:52+top*.4,r0=af?27:43,cy=500,RX=W+ex,RY=250+ex*.55+top;const spots=[];const ring=(k,n,r)=>{for(let i=0;i<=n;i++){const a=Math.PI*(.9+1.2*i/n);spots.push([Math.cos(a)*RX*k+(rand()-.5)*22,cy+Math.sin(a)*RY*k+(rand()-.5)*20,r*(.86+rand()*.34)])}};
    return{back:none,behind(){mass(`M${-W-30} 660C${-RX-30} 560 ${-RX} ${cy-RY*.7} 0 ${cy-RY*.97}C${RX} ${cy-RY*.7} ${RX+30} 560 ${W+30} 660Z`);if(af){for(let i=0;i<=30;i++){const a=Math.PI*(.86+1.28*i/30);curl(Math.cos(a)*RX,cy+Math.sin(a)*RY,30,rand()*6,i%2?1:-1,H,-.08)}}},
      front(){spots.length=0;P(`M${-W-20} 520C${-W-30} 380 -160 ${T+10} 0 ${T+4}C160 ${T+10} ${W+30} 380 ${W+20} 520Q${W-10} 470 ${W-60} 452Q0 418 ${-W+60} 452Q${-W+10} 470 ${-W-20} 520Z`,dark(H.c,.35),'',0);ring(1,af?26:15,r0);ring(.82,af?22:12,r0);if(af)ring(.68,18,r0);ring(af?.55:.62,af?14:9,r0*.96);
        const F=spots.filter(([x,y])=>!(Math.abs(x)<W-34&&y>(h.bangs?540:492)-Math.abs(x)*.02));F.forEach(([x,y,r],i)=>curl(x,y,r,rand()*6.2,x<0?1:-1,H,((i%4)-1.5)*.05));
        if(!af)for(const[x,y,r,a,d]of[[-128,474,38,2.6,1],[-66,452,42,.9,-1],[6,446,44,2.2,1],[76,456,42,.6,-1],[134,480,38,2.4,1]])curl(x,y+(h.bangs?44:0),r,a,d,H,.04)}}}
  // --- hair that reaches the jaw or lower
  const curlyL=s==='long-curly'||s==='curly-bob',wavy=s==='long-wavy',len=h.length||(s==='bob'||s==='curly-bob'?920:1120),low=len;
  const tied=s==='ponytail'||s==='bun'||s==='pigtails'||s==='braids';
  if(tied){const sides=(s==='pigtails'||s==='braids');const tail=(x,m,L0)=>{if(s==='braids'){for(let i=0;i<6;i++){const y=650+i*72,q=56-i*4;for(const e of[-1,1])ribbon(along(bz([x+e*q*.75,y-34],[x+e*q*1.1,y+6],[x+e*q*.4,y+46],[x-e*q*.3,y+58]),10),q*1.05,H,{tone:e*.05,lw:5,shape:u=>Math.sin(Math.PI*mix(.2,.9,u))**.5})}ribbon(along(bz([x,1070],[x+4,1110],[x-6,1130],[x,1160]),8),44,H);RR(x-26,1052,52,24,10,h.tie||'#e8705f',NLINE,5)}
      else for(let i=0;i<7;i++){const e=(i-3)/3;ribbon(along(bz([x-m*20,600],[x+m*70+e*30,610],[x+m*70+e*54,820],[x+m*30+e*40,L0+Math.abs(e)*-40]),18),46,H,{tone:((i%3)-1)*.06})}};
    return{back(){if(s==='ponytail'){for(let i=0;i<8;i++){const e=(i-3.5)/3.5;ribbon(along(bz([W*.4,430],[W+150+e*30,440],[W+120+e*50,760],[W+30+e*56,h.length||980]),20),58,H,{tone:((i%3)-1)*.06})}}if(sides)for(const m of[-1,1])if(s==='pigtails')tail(m*(W+16),m,h.length||930)},
      behind(){if(s==='bun'){const y=T-24;P(`M-92 ${y+20}C-112 ${y-104} 112 ${y-108} 92 ${y+20}C70 ${y+84} -70 ${y+84} -92 ${y+20}Z`,H.c,H.line,8);for(let i=0;i<5;i++)ribbon(along(bz([-80+i*12,y+34-i*8],[-60+i*20,y-70+i*14],[60-i*4,y-66+i*22],[74-i*10,y+30-i*4]),14),30,H,{tone:((i%3)-1)*.07})}mass(`M${-W-16} 640C${-W-52} 420 -190 ${T+16} 0 ${T+10}C190 ${T+16} ${W+52} 420 ${W+16} 640Z`)},
      front(){for(const m of[-1,1])sweep(bz([px,436],[mix(px,m*W,.4),438],[m*(W-40),470],[m*(W-6),590]),bz([px,T+26],[m*140,T+16],[m*(W+46),380],[m*(W+18),610]),7,46,H,{shape:u=>Math.sin(Math.PI*mix(.2,.97,u))**.5});if(h.bangs)bang();if(sides)for(const m of[-1,1]){if(s==='braids')tail(m*(W+22),m);E(m*(W+16),604,22,20,h.tie||'#e8705f',NLINE,6)}}}}
  function bang(){for(let i=0;i<=8;i++){const x=mix(-W+34,W-34,i/8);ribbon(along(bz([x*.4,372],[x*.75,410],[x,470],[x*1.03+4,552]),12),62,H,{tone:((i%3)-1)*.05,shape:u=>Math.sin(Math.PI*mix(.25,.93,u))**.5})}}
  const bot=low;
  return{back(){P(`M${-W-20} 420C${-W-70} 700 ${-W-60} ${bot-120} ${-W-10} ${bot-40}Q0 ${bot+10} ${W+10} ${bot-40}C${W+60} ${bot-120} ${W+70} 700 ${W+20} 420Z`,dark(H.c,.42),H.line,7)},
    behind(){mass(`M${-W-34} 700C${-W-84} 430 -200 ${T+8} 0 ${T}C200 ${T+8} ${W+84} 430 ${W+34} 700Z`)},
    front(){if(curlyL){const n=5;for(const m of[-1,1]){for(let j=0;j<n;j++){const x=m*(W+92-j*30),y=520+j*8+(j%2)*26;ringlet(x,y,bot-y-(j===0?90:j%2?0:50),70,H,((j%3)-1)*.06,-m*(j===0?24:4))}}
        const spots=[];for(const[k,c]of[[1,13],[.8,10],[.6,8]])for(let i=0;i<=c;i++){const a=Math.PI*(.98+1.04*i/c);spots.push([Math.cos(a)*(W+74)*k,500+Math.sin(a)*(262+top)*k])}spots.filter(([x,y])=>!(Math.abs(x)<W-40&&y>462)).forEach(([x,y],i)=>curl(x+(rand()-.5)*16,y+(rand()-.5)*14,42+rand()*8,rand()*6,x<0?1:-1,H,((i%4)-1.5)*.05));if(h.bangs)for(const x of[-110,-40,34,106])curl(x,488,38,1+rand()*3,x<0?1:-1,H,.03);return}
      for(const m of[-1,1]){sweep(bz([px,430],[mix(px,m*W,.75),424],[m*(W+8),500],[m*(W-2),bot-30]),bz([px,T+18],[m*(W+20),T+10],[m*(W+96),520],[m*(W+50),bot-70]),8,54,H,{wave:wavy?17:3,freq:wavy?15:5,n:46,shape:u=>Math.sin(Math.PI*mix(.2,.995,u))**.55})}if(h.bangs)bang()}}}

// ---------- the face ----------
function faceShape(f){const S={oval:[205,166,926,70],round:[210,188,914,92],square:[208,184,926,112],long:[196,158,944,66],heart:[210,150,926,52]}[f.shape||'oval'];return f.child?[S[0]+4,S[1]+14,S[2]-10,S[3]+10]:S}
function skinHead(r,A){const[W,jw,cy,cw]=A,sk=r.skin,ln=r.skinLine,sh=r.skinShade;
  for(const m of[-1,1]){const x=m*W;P(`M${x-m*4} 628C${x+m*34} 604 ${x+m*50} 650 ${x+m*38} 694C${x+m*30} 736 ${x+m*10} 752 ${x-m*10} 740Z`,blend(sk,sh,.25),ln,8);L(`M${x+m*8} 652Q${x+m*32} 646 ${x+m*24} 684Q${x+m*18} 704 ${x+m*10} 706`,sh,6)}
  const d=`M${-W} 560C${-W-6} 420 -150 318 0 318C150 318 ${W+6} 420 ${W} 560C${W} 660 ${jw+16} 740 ${jw} 794C${jw-14} 850 ${cw+20} ${cy} 0 ${cy}C${-cw-20} ${cy} ${-jw+14} 850 ${-jw} 794C${-jw-16} 740 ${-W} 660 ${-W} 560Z`;
  const p=P(d,lin(0,420,0,930,light(sk,.16),sk,blend(sk,sh,.35)),ln,9);
  clipTo(p,()=>{L(`M${-W+4} 500C${-W} 700 ${-jw} 860 -40 ${cy+8}`,blend(sk,sh,.6),26);for(const s of[-1,1]){const q=g.createRadialGradient(s*128,752,4,s*128,752,r.child?86:74),b=r.blush??(r.child?.5:.34);q.addColorStop(0,`rgba(232,96,84,${b})`);q.addColorStop(1,'rgba(232,96,84,0)');g.fillStyle=q;g.fillRect(s*128-100,650,200,200)}
    if(r.freckles)for(let i=0;i<16;i++){const s=i%2?1:-1;E(s*(84+rand()*84),716+rand()*52,4.5,4,blend(sk,'#8a4524',.55))}});
  // nose: small for children, with a bridge for adults
  const n=r.nose||(r.child?'button':'medium'),w={button:22,small:25,medium:31,large:39}[n]||31,ny=n==='button'?728:738;
  if(n!=='button')L(`M-10 652Q-22 700 -26 ${ny-22}`,sh,7);E(0,ny-12,w*.8,17,`rgba(255,240,225,.28)`);L(`M${-w} ${ny-14}Q${-w-10} ${ny+10} ${-w*.4} ${ny+6}Q0 ${ny+18} ${w*.4} ${ny+6}Q${w+10} ${ny+10} ${w} ${ny-14}`,blend(sh,ln,.45),6);
  if(r.age==='senior'){for(const s of[-1,1]){L(`M${s*104} 758Q${s*126} 792 ${s*116} 836`,sh,6);L(`M${s*(W-32)} 636q${s*16} -8 ${s*22} -16M${s*(W-32)} 652q${s*16} 0 ${s*24} -2M${s*(W-34)} 668q${s*14} 8 ${s*20} 12`,sh,4.5);L(`M${s*70} 706Q${s*110} 726 ${s*150} 708`,sh,4.5)}L('M-90 486Q0 468 90 486M-70 512Q0 498 70 512',sh,5)}
  if(r.mole){const[x,y]=r.mole;E(x,y,6,6,'#5b3322')}}
function beardOf(b,A){const[W,jw,cy,cw]=A,H={c:b.color,line:dark(b.color,.6)},st=b.style;if(!st||st==='none'||st==='moustache')return;
  const low=st==='long'?cy+150:st==='full'?cy+44:cy+16,goat=st==='goatee';
  const hole=goat?`M-84 770C-90 842 -62 ${low} 0 ${low}C62 ${low} 90 842 84 770C70 760 -70 760 -84 770Z`:`M${-W-3} 610C${-W-8} 700 ${-jw-26} 790 ${-jw-12} 836C${-jw+4} ${low-34} ${-cw} ${low} 0 ${low}C${cw} ${low} ${jw-4} ${low-34} ${jw+12} 836C${jw+26} 790 ${W+8} 700 ${W+3} 610C${W-14} 690 ${W-26} 728 150 752C112 762 70 744 0 748C-70 744 -112 762 -150 752C${-W+26} 728 ${-W+14} 690 ${-W-3} 610Z`;
  if(st==='stubble'){const p=new Path2D(hole);clipTo(p,()=>{g.fillStyle=H.c;g.globalAlpha=.2;g.fill(p);g.globalAlpha=.6;for(let i=0;i<620;i++){const x=(rand()-.5)*2*W,y=620+rand()*330;L(`M${x} ${y}l${x*.012} 8`,H.c,2.6)}g.globalAlpha=1});return}
  P(hole,H.c,H.line,8);const p=new Path2D(hole);clipTo(p,()=>{for(let i=0;i<230;i++){const a=rand(),x=(rand()-.5)*2*(W+4),y=640+a*(low-630),l=26+rand()*20;ribbon(along(bz([x,y],[x*1.02,y+l*.4],[x*1.01+(rand()-.5)*12,y+l*.8],[x*.98,y+l]),6),13,H,{tone:(rand()-.5)*.22,lw:1.4})}});L(hole,H.line,7);
  // ragged edge
  const e=goat?9:20;for(let i=0;i<=e;i++){const u=i/e*Math.PI,x=-Math.cos(u)*(goat?66:jw+2),y=(goat?830:842)+Math.sin(u)*(low-(goat?842:856));ribbon(along(bz([x*.9,y-34],[x*.96,y-16],[x,y],[x*1.02+(x<0?-3:3),y+16]),8),30,H,{lw:4,tone:(i%2)*.06})}}
function stacheOf(b){const H={c:b.color,line:dark(b.color,.6)};const big=b.style==='moustache'?1.18:1;for(const s of[-1,1])for(let i=0;i<5;i++)ribbon(along(bz([s*(4+i*5),750-i*1],[s*(40+i*4),744-i*2],[s*(84*big),760],[s*(104*big-i*7),790-i*7]),14),26,H,{lw:4,tone:((i%3)-1)*.07,shape:u=>Math.sin(Math.PI*mix(.22,.96,u))**.6})}
// head coverings; each one hides the hair under it
function cover(c,A,part){const[W]=A,a=c.color||'#6a7fb5',B=dark(a,.3),Lt=light(a,.3),ln=dark(a,.62);
  if(c.type==='kippah'){if(part!=='top')return;const p=P('M-112 304C-104 236 -50 214 0 214C50 214 104 236 112 304Q0 268 -112 304Z',lin(-90,214,90,300,Lt,a,B),ln,8);clipTo(p,()=>{L('M-116 288Q0 250 116 288',c.trim||Lt,9);for(let i=-3;i<=3;i++)L(`M${i*34} 300Q${i*24} 250 ${i*8} 212`,B,4)});return}
  if(c.type==='scarf'){if(part==='back'){P(`M${W-6} 480C${W+90} 540 ${W+104} 660 ${W+94} 760C${W+90} 840 ${W+100} 880 ${W+72} 910C${W+30} 884 ${W+4} 910 ${W-14} 860C${W} 750 ${W-14} 620 ${W-46} 520Z`,lin(W,500,W+100,880,a,B),ln,8);L(`M${W+30} 560C${W+56} 660 ${W+50} 760 ${W+36} 868`,B,7);return}
    if(part!=='top')return;const p=P(`M${-W-12} 600C${-W-44} 480 ${-W-44} 330 -120 262C-60 222 60 220 130 262C${W+44} 330 ${W+46} 480 ${W+10} 600C${W-20} 536 120 494 0 492C-120 494 ${-W+20} 536 ${-W-12} 600Z`,lin(-200,240,220,600,Lt,a,B),ln,9);clipTo(p,()=>{for(const d of['M-220 560C-170 430 -40 340 150 300','M-210 480C-170 370 -60 290 90 250','M-150 520C-70 430 80 380 240 380','M-20 496C70 440 170 430 260 460','M-190 380C-130 300 -30 260 60 240'])L(d,B,7)});P('M10 250C-20 196 10 180 60 190C90 170 160 184 168 230C190 262 150 296 100 288C60 290 24 280 10 250Z',lin(0,190,170,290,Lt,B),ln,8);L('M40 214C80 204 130 226 150 262M70 196C106 198 136 218 146 240',B,6);return}
  if(c.type==='hijab'){if(part==='back'){P(`M${-W-20} 460C${-W-70} 760 ${-W-80} 980 ${-W-30} 1090Q0 1160 ${W+30} 1090C${W+80} 980 ${W+70} 760 ${W+20} 460Z`,B,ln,8);return}if(part!=='top')return;const p=new Path2D(`M0 236C190 236 ${W+62} 390 ${W+50} 640C${W+40} 830 180 1010 0 1040C-180 1010 ${-W-40} 830 ${-W-50} 640C${-W-62} 390 -190 236 0 236ZM0 440C-130 440 ${-W+6} 540 ${-W+8} 660C${-W+14} 800 -90 912 0 914C90 912 ${W-14} 800 ${W-8} 660C${W-6} 540 130 440 0 440Z`);g.fillStyle=lin(-200,240,220,1000,Lt,a,B);g.fill(p,'evenodd');g.strokeStyle=ln;g.lineWidth=9;g.stroke(p);for(const d of['M-228 700C-190 880 -90 980 10 1010','M226 720C180 860 100 930 0 950','M-120 300C-190 360 -226 460 -228 560','M60 262C160 300 214 400 224 520'])L(d,B,7);return}
  if(c.type==='cap'){if(part!=='top')return;const p=P(`M${-W-14} 500C${-W-20} 300 -130 226 0 226C130 226 ${W+20} 300 ${W+14} 500Q0 440 ${-W-14} 500Z`,lin(-200,240,200,480,Lt,a,B),ln,9);L('M0 226V452M-96 246Q-128 340 -124 462M96 246Q128 340 124 462',B,6);E(0,226,16,10,B,ln,5);P(`M${-W+8} 486Q0 424 ${W-8} 486C${W+30} 528 ${W-10} 566 ${W-40} 560Q0 494 ${-W+40} 560C${-W+10} 566 ${-W-30} 528 ${-W+8} 486Z`,c.trim||B,ln,9);if(c.badge)E(0,372,40,40,c.badge,ln,6);return}
  if(c.type==='beanie'){if(part!=='top')return;P(`M${-W-16} 520C${-W-30} 300 -130 214 0 214C130 214 ${W+30} 300 ${W+16} 520Z`,lin(-200,230,200,500,Lt,a,B),ln,9);for(let i=-4;i<=4;i++)L(`M${i*52} 470Q${i*46} 330 ${i*18} 226`,B,5);P(`M${-W-20} 460Q0 404 ${W+20} 460L${W+18} 552Q0 488 ${-W-18} 552Z`,c.trim||Lt,ln,9);for(let i=-7;i<=7;i++)L(`M${i*30} ${440+i*i*.6}v70`,dark(c.trim||Lt,.2),5);if(c.pom!==false)for(let i=0;i<14;i++)E(Math.cos(i*.9)*34,184+Math.sin(i*.9)*30,24,24,i%2?Lt:a,ln,4);return}
  if(c.type==='sunhat'){if(part==='back'){E(0,470,W+190,104,B,ln,9);return}if(part!=='top')return;P(`M${-W+10} 460C${-W+10} 300 -110 236 0 236C110 236 ${W-10} 300 ${W-10} 460Z`,lin(-200,240,200,460,Lt,a,B),ln,9);P(`M${-W-190} 476C${-W-120} 410 -200 418 0 416C200 418 ${W+120} 410 ${W+190} 476C${W+80} 540 150 508 0 506C-150 508 ${-W-80} 540 ${-W-190} 476Z`,lin(-300,420,300,520,Lt,a),ln,9);P(`M${-W+8} 420Q0 372 ${W-8} 420L${W-6} 452Q0 410 ${-W+6} 452Z`,c.trim||'#d4574f',ln,7);return}}
function glasses(o){const c=o.color||'#2b2b33',w=o.type==='square'?84:80,hh=o.type==='square'?60:74,y=644;for(const s of[-1,1]){const p=new Path2D();if(o.type==='square')p.roundRect(s*114-w,y-hh,2*w,2*hh,26);else p.ellipse(s*114,y,w,hh,0,0,TAU);g.fillStyle=o.sun?'rgba(30,30,45,.88)':'rgba(214,236,248,.2)';g.fill(p);g.strokeStyle=c;g.lineWidth=o.thin?7:13;g.stroke(p);clipTo(p,()=>L(`M${s*114-40} ${y-hh+8}L${s*114-70} ${y-6}M${s*114-14} ${y-hh+8}L${s*114-62} ${y+22}`,`rgba(255,255,255,${o.sun?.3:.5})`,8));L(`M${s*(114+w)} ${y-10}L${s*208} ${y-20}`,c,o.thin?7:12)}L(`M-34 ${y-8}Q0 ${y-26} 34 ${y-8}`,c,o.thin?7:12)}
function earrings(o,W){const c=o.color||'#efc25a',ln=dark(c,.5);for(const s of[-1,1]){const x=s*(W+16);if(o.type==='hoop')E(x,790,24,30,null,c,9);else if(o.type==='stud')E(x,746,11,11,c,ln,4);else{L(`M${x} 744V768`,ln,5);P(`M${x} 764C${x-26} 800 ${x-20} 828 ${x} 828C${x+20} 828 ${x+26} 800 ${x} 764Z`,c,ln,6)}}}

// ---------- clothes ----------
const TEE='M-128 -1168C-172 -1156 -202 -1134 -212 -1096C-220 -1030 -206 -940 -206 -840C-210 -740 -222 -690 -224 -640L-220 -590Q-8 -540 206 -592L210 -640C206 -700 200 -760 196 -840C196 -940 206 -1030 200 -1096C192 -1134 158 -1156 118 -1168Q-4 -1080 -128 -1168Z';
const DRESS='M-128 -1150C-170 -1136 -200 -1112 -212 -1070C-216 -1000 -200 -950 -192 -900C-206 -760 -240 -620 -276 -480L-300 -392Q-160 -340 0 -342Q160 -340 300 -392L272 -480C238 -620 206 -760 196 -900C204 -950 218 -1000 206 -1070C194 -1112 160 -1136 122 -1150Q0 -1064 -128 -1150Z';
const MAXI='M-128 -1150C-170 -1136 -200 -1112 -212 -1070C-216 -1000 -200 -950 -196 -900C-210 -760 -262 -560 -300 -350L-330 -196Q-170 -140 0 -142Q170 -140 330 -200L298 -350C258 -560 210 -760 200 -900C204 -950 218 -1000 206 -1070C194 -1112 160 -1136 122 -1150Q0 -1064 -128 -1150Z';
const PRINTS={star(c){g.beginPath();for(let i=0;i<10;i++){const r=i%2?40:92,a=i*Math.PI/5-Math.PI/2;g.lineTo(Math.cos(a)*r,-880+Math.sin(a)*r)}g.closePath();P(new Path2D(),null,NLINE,0);g.fillStyle=c;g.fill();g.strokeStyle=NLINE;g.lineWidth=6;g.stroke()},heart(c){P('M0 -790C-120 -870 -110 -970 -50 -970Q-10 -970 0 -930Q10 -970 50 -970C110 -970 120 -870 0 -790Z',c,NLINE,6)},circle(c){E(0,-880,86,86,c,NLINE,6)},moon(c){P('M30 -970A92 92 0 1 0 74 -830A78 78 0 0 1 30 -970Z',c,NLINE,6)},flower(c){for(let i=0;i<6;i++){const a=i*TAU/6;E(Math.cos(a)*50,-880+Math.sin(a)*50,32,32,c,NLINE,5)}E(0,-880,28,28,'#ecc866',NLINE,5)},bolt(c){P('M20 -980L-60 -870H-8L-30 -780L64 -900H8L44 -980Z',c,NLINE,6)}};
function clothes(r){const t={type:'sweater',color:'#5b7fa6',...r.top},[A,B,Lt]=[t.color,dark(t.color,.24),light(t.color,.24)],dress=t.type==='dress'||t.type==='long-dress',tee=t.sleeves?t.sleeves==='short':t.type==='tee',path=t.type==='long-dress'?MAXI:t.type==='dress'?DRESS:t.type==='sweater'||t.type==='hoodie'?TORSO:TEE,trim=t.trim||Lt;
  const out={top:[A,B,Lt],torso:path,collar:t.type==='sweater'||t.type==='hoodie'?null:[-124,118,-1158],sleeve:t.sleeves==='wide'?[74,82,74]:t.type==='sweater'||t.type==='hoodie'?[67,59,52]:[64,57,51]};
  if(tee){out.short=t.sleeves==='none'?.2:.74;out.sleeve=[70,64,60];out.bare=[53,46,36]}else if(t.sleeves==='rolled'){out.roll=.42;out.forearm=[44,35]}
  if(t.stripes&&!tee)out.bands={at:t.bands||[.4,.82],color:t.stripes.color,w:t.stripes.width||26};if(t.type==='sweater')out.rib=1;
  out.drawTorso=()=>{const T=new Path2D(path);g.save();g.clip(T);P('M-420 -900C-190 -860 -200 -760 -190 -120L-460 -120V-900Z',B,'',0);P('M420 -900Q188 -760 200 -120L460 -120V-900Z',Lt,'',0);
    if(t.stripes){const n=t.stripes.count||2,w=t.stripes.width||28,y0=t.stripes.y??(n>3?-1090:-972),gap=t.stripes.gap||(n>3?72:88);for(let i=0;i<n;i++)L(`M-340 ${y0+i*gap+8}Q-10 ${y0+i*gap+16} 340 ${y0+i*gap+2}`,t.stripes.color,w)}
    if(t.dots)for(let y=0;y<13;y++)for(let x=-4;x<=4;x++)E(x*74+(y%2)*37,-1110+y*72,12,12,t.dots);
    if(dress){for(const[x,w]of[[-120,-50],[-40,-16],[50,18],[130,52]])L(`M${x} -880Q${x+w*.6} -640 ${x+w*1.6} -300`,B,8);L('M-206 -894Q0 -850 208 -894',t.belt||B,t.belt?30:9)}
    else{L('M-60 -750Q40 -760 104 -824',B,9);P('M-260 -646Q-10 -586 236 -648V-560H-260Z',t.type==='sweater'||t.type==='hoodie'?B:'rgba(0,0,0,0)','',0);L('M-256 -644Q-10 -584 232 -650',t.type==='sweater'||t.type==='hoodie'?NLINE:B,7)}
    if(t.print)(PRINTS[t.print.type]||PRINTS.star)(t.print.color||'#ecc866');if(t.draw)t.draw();g.restore();
    if(t.type==='sweater'){for(let i=-5;i<=5;i++)L(`M${i*40-6} ${-630+(25-i*i)*1.5}L${i*39-6} ${-604+(25-i*i)*1.5}`,dark(B,.2),4);P('M-146 -1192Q-8 -1040 118 -1190L84 -1204Q-8 -1098 -112 -1202Z',A,NLINE,8)}
    else if(t.type==='hoodie'){P('M-92 -760H92L132 -640H-132Z',A,NLINE,7);P('M-168 -1180C-150 -1090 -60 -1040 -4 -1036C60 -1040 140 -1090 150 -1180L92 -1206Q-6 -1096 -112 -1206Z',Lt,NLINE,8);L('M-44 -1052V-930M36 -1052V-944',trim,9)}
    else if(t.type==='shirt'){g.save();g.beginPath();g.rect(-90,-1240,180,170);g.clip();P('M-80 -1240L-70 -1150L2 -1068L74 -1150L80 -1240Z',C.skin,'',0);g.restore();L('M2 -1070Q12 -800 4 -566',NLINE,6);for(const y of[-990,-890,-790,-690])E(22,y,10,10,trim,NLINE,4);P('M-80 -1200Q-112 -1174 -126 -1126L-112 -1052L-52 -1096L2 -1066Q-60 -1120 -80 -1200Z',A,NLINE,8);P('M80 -1200Q110 -1174 124 -1126L112 -1052L54 -1096L2 -1066Q60 -1120 80 -1200Z',A,NLINE,8)}
    else if(dress){P('M-116 -1190H110L122 -1148Q0 -1060 -128 -1148Z',C.skin,'',0);P('M-128 -1150Q0 -1064 122 -1150L112 -1120Q0 -1030 -118 -1120Z',trim,NLINE,7)}
    else P('M-128 -1168Q-4 -1080 118 -1168L104 -1140Q-4 -1046 -116 -1140Z',trim,NLINE,7);
    if(r.necklace){L('M-66 -1130Q0 -1020 66 -1130',dark(r.necklace,.4),10);L('M-66 -1130Q0 -1020 66 -1130',r.necklace,6)}};
  const b={type:dress?'bare':'pants',color:'#4a6d92',...r.bottom};const tr=c=>[c,dark(c,.26),light(c,.22)];
  if(dress||b.type==='bare'||b.type==='skirt'){const sk=b.tights||r.skin;out.legs=tr(sk);if(!b.tights)out.legs=[r.skin,r.skinShade,light(r.skin,.3)];out.trouser=[56,48,38];out.legCuff=b.tights||r.skin;out.hipX=84;out.bareLeg=1;if(b.type==='skirt'){const pre=out.drawTorso;out.skirt=tr(b.color)}}
  else{out.legs=tr(b.color);if(b.type==='shorts')out.shorts=1;out.trouser=b.type==='leggings'?[78,60,48]:[96,82,74];out.legCuff=b.cuff||null}
  return out}
// ---------- shoes: front view (left foot) and side view (used for both when walking) ----------
function shoes(r){const s={type:'sneakers',color:'#f4f1ea',...r.shoes},a=s.color,B=dark(a,.28),Lt=light(a,.3),ln=dark(a,.7),sole=s.sole||(s.type==='boots'?dark(a,.5):'#fffdf6'),sk=r.skin,sl=r.skinLine,[lr,lg,lb]=hex(a),lace=s.laces||(lr+lg+lb>600?dark(a,.42):'#fffdf6');
  const front=canvas(206,202,()=>{if(s.type==='sandals'||s.type==='barefoot'){P('M34 20C20 60 6 120 14 160C24 196 180 196 192 160C200 120 186 60 172 20Z',sk,sl,8);for(let i=0;i<4;i++)L(`M${50+i*36} 152v24`,sl,5);if(s.type==='sandals'){P('M10 160C16 200 190 200 196 160L192 186Q102 210 14 186Z',B,ln,7);P('M16 96Q102 64 190 96L194 134Q102 100 12 134Z',a,ln,8);P('M30 34Q102 14 176 34L180 60Q102 40 26 60Z',a,ln,8)}return}
    P('M40 14C20 60 4 110 10 150C16 186 188 186 196 150C202 110 186 60 166 14Z',a,ln,8);P('M8 146C14 196 192 196 198 146C188 172 20 172 8 146Z',sole,ln,7);P('M46 92C60 64 146 64 160 92C156 126 50 126 46 92Z',Lt,ln,6);if(s.type==='boots')L('M44 40H162M40 60H166',B,6);else L('M66 26L140 44M140 26L66 44M62 52L144 70M144 52L62 70',lace,7)});
  const side=canvas(271,176,()=>{if(s.type==='sandals'||s.type==='barefoot'){P('M30 6C16 50 14 100 18 138H250C262 112 220 92 180 78C140 60 126 30 122 6Z',sk,sl,8);L('M236 112q-10 10 -4 20M216 104q-8 8 -4 16',sl,5);if(s.type==='sandals'){P('M10 134H256Q268 150 252 166H22Q6 156 10 134Z',B,ln,7);P('M130 136Q150 80 196 84L226 98Q190 110 182 136Z',a,ln,8);P('M20 40Q70 64 126 26L134 52Q74 92 18 70Z',a,ln,8)}return}
    P('M26 8C10 50 10 100 16 136H254C266 96 220 78 186 68C150 56 134 34 126 8Z',a,ln,8);P('M12 130H256Q270 146 254 166H22Q4 152 12 130Z',sole,ln,7);P('M196 72C230 80 262 100 256 130H206Q186 100 196 72Z',Lt,ln,6);if(s.type==='boots')L('M22 34H130M20 56H138',B,6);else L('M124 40L148 66M142 32L166 74M106 48L132 58',lace,7);if(s.stripe)L('M60 126L100 70M84 126L124 78',s.stripe,10)});
  return[front,side]}

// ---------- recipe -> character ----------
const HEIGHT={baby:76,toddler:92,child:120,teen:160,adult:172,senior:168};
function build(id,r){r={age:'adult',...r};R=[...id].reduce((a,c)=>a*31+c.charCodeAt(0),7)%9973;r.child=['baby','toddler','child'].includes(r.age);
  r.skin=pick(SKINS,r.skin,'light');r.skinShade=blend(r.skin,'#a8452c',.3);r.skinLine=blend(r.skin,'#3a130c',.8);
  const h={style:'short',color:'brown',...(typeof r.hair==='string'?{style:r.hair}:r.hair)};h.color=pick(HAIRS,h.color,'brown');const b={style:'none',...(typeof r.beard==='string'?{style:r.beard}:r.beard)};b.color=pick(HAIRS,b.color,'')||h.color;
  const A=faceShape({shape:r.face||(r.child?'round':'oval'),child:r.child}),W=A[0],hat=typeof r.hat==='string'?{type:r.hat}:r.hat,full=hat&&['scarf','hijab'].includes(hat.type),squash=hat&&['cap','beanie','sunhat'].includes(hat.type);
  const seed=R,H=hairStyle(h,W),eye=pick(EYES,r.eyes,'brown');
  const head=inHead(()=>{if(hat)cover(hat,A,'back');if(!full){g.save();if(squash){g.beginPath();g.rect(-900,440,1800,2000);g.clip()}R=seed;H.behind();g.restore()}skinHead(r,A);if(b.style!=='none')beardOf(b,A);if(r.earrings)earrings(typeof r.earrings==='string'?{type:r.earrings}:r.earrings,W);if(!full){g.save();if(squash){g.beginPath();g.rect(-900,470,1800,2000);g.clip()}H.front();g.restore()}if(hat)cover(hat,A,'top')});
  const back=inHead(()=>{if(!full)H.back()});
  const st=b.style!=='none'&&b.style!=='stubble'?canvas(320,120,()=>{g.translate(160,-710);stacheOf(b)}):null;
  const[f,s]=shoes(r),cloth=clothes(r),woman=r.lashes??(['long','long-wavy','long-curly','bob','curly-bob','ponytail','pigtails','braids','bun'].includes(h.style)||full),build_={slim:.92,average:1,broad:1.1,heavy:1.2}[r.build||'average']||1;
  const ew=r.child?[60,64,42]:woman?[58,52,38]:[56,45,34];
  character(id,{height:r.height||HEIGHT[r.age]||172,name:r.name||id,fingers:r.child?1:1.08,blink:.4+(seed%23)/10,box:{head:[BX,BY,BW,BH]},widthK:build_,headK:r.headSize||({baby:1.2,toddler:1.12,child:1.04}[r.age]||1),
    skin:r.skin,skinShade:r.skinShade,skinLine:r.skinLine,iris:[eye,light(eye,.25)],brow:r.brows?.color?pick(HAIRS,r.brows.color,'brown'):full?dark(h.color,.1):dark(h.color,.18),
    face:{eyes:[[783,642],[1011,642]],eye:ew,lashes:woman||r.child?1:0,wing:r.makeup?1:0,browW:r.brows?.width||(r.child?.8:woman?1:1.5),mouth:[897,b.style!=='none'?808:806,r.child?1:.95,r.child?1:.92],restGrin:r.smile!=='closed',hairFree:1,lips:r.lips},
    shoulder:[228,-1054],arm:[204,186],palm:64,hip:[cloth.hipX||104,-604],leg:[228,228],neck:[0,-1190],...cloth,
    faceFront(){if(st)g.drawImage(st,29-160,710-2110+(['talk','o'].includes(this.mouthNow)?-3:0));if(r.glasses){g.save();g.translate(29,-2110);glasses(typeof r.glasses==='string'?{type:r.glasses}:r.glasses);g.restore()}},
    backHair(){g.drawImage(back,BX-868,BY-2110)}});
  const c=CHARS[id];c.img={head,shoeL:f,shoeR:s};c.ready=1;return c}
return{build,blend,dark,light,PRINTS,SKINS,EYES,HAIRS}})();
