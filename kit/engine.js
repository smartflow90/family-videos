// Cut-out puppets on a real 3D skeleton. World units = pixels of a drawing about 1900 high; origin between the feet, y up is negative, z towards the viewer.
const TAU=Math.PI*2,D=Math.PI/180,NLINE='#1a2234',SLINE='#6b2f22';
const CHARS={};let C; // C = the character being drawn
// register a character: everything that differs between characters lives here
function character(id,def){CHARS[id]={id,img:{},...def}}
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ez=x=>{x=cl(x);return x*x*x*(x*(6*x-15)+10)},mix=(a,b,k)=>a+(b-a)*k;
// keyframes: K(t,[[time,value],...]) works on numbers and arrays
function K(t,k){if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const[a,v]=k[i-1],[b,w]=k[i],e=ez((t-a)/(b-a));return Array.isArray(v)?v.map((q,j)=>mix(q,w[j],e)):mix(v,w,e)}return k[k.length-1][1]}
const rnd=s=>{const x=Math.sin(s*127.1+11.7)*43758.5453;return x-Math.floor(x)};
let g;
function P(d,fill,line=NLINE,w=9){const p=typeof d==='string'?new Path2D(d):d;if(fill){g.fillStyle=fill;g.fill(p)}if(w){g.strokeStyle=line;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.stroke(p)}return p}
function L(d,line,w){P(d,null,line,w)}
function E(x,y,rx,ry,fill,line,w=0,rot=0){const p=new Path2D();p.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rot,0,TAU);P(p,fill,line,w)}
function RR(x,y,w,h,r,fill,line=NLINE,lw=9){const p=new Path2D();p.roundRect(x,y,w,h,r);P(p,fill,line,lw)}

// ---------- skeleton ----------
const V={add:(a,b,k=1)=>a.map((q,i)=>q+b[i]*k),sub:(a,b)=>a.map((q,i)=>q-b[i]),dot:(a,b)=>a.reduce((s,q,i)=>s+q*b[i],0),len:a=>Math.hypot(...a),norm:a=>{const m=Math.hypot(...a)||1;return a.map(q=>q/m)}};
const perp=(p,u)=>V.norm(V.add(p,u,-V.dot(p,u)));
// An arm is written in one of two ways:
//  {f,a,e,pole}  forward swing, raise to the side, elbow bend (0 to 145), and where the forearm folds to (default: forwards)
//  {to:[x,y,z],el:[x,y,z]}  put the palm there; el = where the elbow points (default: down, out and back)
// both may add wr (wrist angle). mixArm(A,B,k) goes from one to the other without changing bone lengths.
const mixArm=(A,B,k)=>k<=0?A:k>=1?B:{A,B,k,wr:mix(A.wr||0,B.wr||0,k),hand:k<.4?A.hand:B.hand,over:k<.4?A.over:B.over};
function solveArm(s,S,q){const l1=C.arm[0],l2=C.arm[1];
  if(q.A){const a=solveArm(s,S,q.A),b=solveArm(s,S,q.B),m=(x,y)=>{const v=x.map((z,i)=>mix(z,y[i],q.k));return V.norm(V.len(v)<.25?V.add(v,[s*.5,0,.6]):v)};return[m(a[0],b[0]),m(a[1],b[1])]}
  if(q.to){const H=C.palm,L2=l2+H,T=V.sub(q.to,S);let d=V.len(T);const dir=V.norm(T);d=cl(d,Math.abs(l1-L2)*1.05+30,(l1+L2)*.995);const x=(l1*l1+d*d-L2*L2)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=perp(q.el||[s*.7,.75,-.35],dir),E=V.add(dir.map(z=>z*x),p,h);return[V.norm(E),V.norm(V.sub(dir.map(z=>z*d),E))]}
  const f=(q.f||0)*D,a=(q.a||0)*D,e=cl(q.e||0,0,148)*D,u=[s*Math.sin(a)*Math.cos(f),Math.cos(a)*Math.cos(f),Math.sin(f)],h=perp(q.pole?[s*q.pole[0],q.pole[1],q.pole[2]]:[-s*.28,0,1],u);return[u,V.norm(V.add(u.map(z=>z*Math.cos(e)),h,Math.sin(e)))]}
let YAW=0;const proj=v=>{const c=Math.cos(YAW),n=Math.sin(YAW),z=-v[0]*n+v[2]*c;return[v[0]*c+v[2]*n,v[1]+z*.17,z]};
// two bones drawn as one garment piece: straight segments, a round joint, a crease on the inside of the bend
function capsule(a,b,r0,r1){const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy),p=new Path2D();if(d<Math.abs(r0-r1)+1){p.arc(...(r0>r1?a:b).slice(0,2),Math.max(r0,r1),0,TAU);return p}
  const t=Math.atan2(dy,dx),q=Math.acos((r0-r1)/d);p.arc(a[0],a[1],r0,t+q,t-q+TAU);p.arc(b[0],b[1],r1,t-q,t+q);p.closePath();return p}
function bones(a,b,c,r,col,crease,weld){const A=capsule(a,b,r[0],r[1]),B=capsule(b,c,r[1],r[2]),front=c[2]>=b[2]-20;g.lineJoin='round';
  const inside=(path,p0,p1,r0,r1)=>{if(weld&&p0===a){const k=.42;p0=[mix(a[0],b[0],k),mix(a[1],b[1],k)];r0=mix(r0,r1,k)}g.save();g.clip(path);const dx=p1[0]-p0[0],dy=p1[1]-p0[1],m=Math.hypot(dx,dy)||1;let nx=-dy/m,ny=dx/m;if(nx>0||(Math.abs(nx)<.15&&ny<0)){nx=-nx;ny=-ny}g.lineCap='round';
    g.strokeStyle=col[1];g.lineWidth=r0*.62;g.beginPath();g.moveTo(p0[0]+nx*r0*.98,p0[1]+ny*r0*.98);g.lineTo(p1[0]+nx*r1*.98,p1[1]+ny*r1*.98);g.stroke();
    g.strokeStyle=col[2];g.lineWidth=r0*.2;g.beginPath();g.moveTo(p0[0]-nx*r0*.93,p0[1]-ny*r0*.93);g.lineTo(p1[0]-nx*r1*.93,p1[1]-ny*r1*.93);g.stroke();g.restore()};
  g.save();if(weld){const z=new Path2D();z.rect(-4000,-4000,8000,8000);z.arc(weld[0],weld[1],weld[2],0,TAU);g.clip(z,'evenodd')}g.strokeStyle=NLINE;g.lineWidth=17;g.stroke(A);g.stroke(B);g.restore();
  const one=[[A,a,b,r[0],r[1]],[B,b,c,r[1],r[2]]];if(!front)one.reverse();one.forEach(([p,x,y,u,w],i)=>{g.fillStyle=col[0];g.fill(p);inside(p,x,y,u,w);if(i===0)return;
    // the overlap line where the near half folds over the far half
    const v1=[b[0]-a[0],b[1]-a[1]],v2=[c[0]-b[0],c[1]-b[1]],m1=Math.hypot(...v1)||1,m2=Math.hypot(...v2)||1,cs=(v1[0]*v2[0]+v1[1]*v2[1])/(m1*m2),cr=v1[0]*v2[1]-v1[1]*v2[0];
    if(cs<.86&&m2>30){const sg=Math.sign(cr)||1,ux=v2[0]/m2,uy=v2[1]/m2,nx=-uy*sg,ny=ux*sg,R=r[1],q=cl((.86-cs)*1.4);g.save();const both=new Path2D();both.addPath(A);both.addPath(B);g.clip(both);L(`M${b[0]+nx*R*1.02+ux*R*.5} ${b[1]+ny*R*1.02+uy*R*.5}Q${b[0]+nx*R*.5+ux*R*.1} ${b[1]+ny*R*.5+uy*R*.1} ${b[0]+nx*R*mix(.7,-.05,q)-ux*R*.25} ${b[1]+ny*R*mix(.7,-.05,q)-uy*R*.25}`,crease,6);g.restore()}})}
const im=(n,x,y,rot=0,sx=1,sy=1,ax=.5,ay=.05)=>{const i=C.img[n];g.save();g.translate(x,y);g.rotate(rot);g.scale(sx,sy);g.drawImage(i,-i.width*ax,-i.height*ay);g.restore()};
// ---------- hands ----------
// Drawn with the wrist at the top and the fingers pointing down (+y), thumb on +x; the whole hand is mirrored for the other side.
// relax hanging, open spread palm, fist from the back, thumb up, two counting, grip round a thin handle, hold round a cup
function finger(pts,r0,r1){ // a bent, tapering finger along a smooth curve through 2 or 3 points
  const P3=pts.length===2?[pts[0],[(pts[0][0]+pts[1][0])/2,(pts[0][1]+pts[1][1])/2],pts[1]]:pts,q=u=>[0,1].map(k=>(1-u)*(1-u)*P3[0][k]+2*u*(1-u)*P3[1][k]+u*u*P3[2][k]),n=12,L_=[],R_=[];let a=0;
  for(let i=0;i<=n;i++){const u=i/n,c=q(u),b=q(Math.min(1,u+.02)),z=q(Math.max(0,u-.02)),t=Math.atan2(b[1]-z[1],b[0]-z[0]),r=mix(r0,r1,u)*(1+.05*Math.sin(u*Math.PI*2+2.6));L_.push([c[0]-Math.sin(t)*r,c[1]+Math.cos(t)*r]);R_.push([c[0]+Math.sin(t)*r,c[1]-Math.cos(t)*r]);a=t}
  const e=q(1),b0=q(0),t0=Math.atan2(q(.02)[1]-b0[1],q(.02)[0]-b0[0]),p=new Path2D();p.moveTo(...L_[0]);L_.forEach(c=>p.lineTo(...c));p.arc(e[0],e[1],r1,a+Math.PI/2,a-Math.PI/2,true);R_.reverse().forEach(c=>p.lineTo(...c));p.arc(b0[0],b0[1],r0,t0-Math.PI/2,t0+Math.PI/2,true);p.closePath();return p}
function hand(kind,s,item){const k=C.skin,ln=C.skinLine,sh=C.skinShade,len=C.fingers||1;g.save();g.scale((kind==='open'||kind==='two')?s:-s,1);g.lineJoin=g.lineCap='round';
  const out=p=>{g.strokeStyle=ln;g.lineWidth=13;g.stroke(p)},fill=p=>{g.fillStyle=k;g.fill(p)},one=(p,w=13)=>{g.strokeStyle=ln;g.lineWidth=w;g.stroke(p);fill(p)},line=(d,w=4.5,c=ln)=>L(d,c,w),
    f=(x0,y0,x1,y1,r0,r1,bx=0,by=0)=>finger([[x0,y0],[(x0+x1)/2+bx,(y0+y1)/2+by],[x1,y0+(y1-y0)*len]],r0,r1),
    shade=(p,d,w)=>{g.save();g.clip(p);L(d,sh,w);g.restore()};
  const inside=(p,d)=>{g.save();g.clip(p);fill(new Path2D(d));g.restore()};
  const free=()=>{g.save();g.scale(-1/1*(((kind==='open'||kind==='two')?s:-s)<0?1:-1),1);item();g.restore()};
  if(kind==='open'){const palm=new Path2D('M-33 -34C-36 -8 -46 14 -45 42C-44 60 -20 62 0 62C24 62 43 58 43 40C44 16 35 -8 32 -34Z');out(palm);
    const th=finger([[24,2],[56,14],[74,46]],19,12.5);out(th);[f(-32,40,-49,98,13.5,10.5),f(-12,48,-19,121,14,11.5),f(10,48,12,127,14.5,12),f(31,42,42,114,14,11.5)].forEach(p=>one(p));fill(th);fill(palm);
    line('M18 -14Q6 14 20 40',4,sh);line('M-30 40Q-6 30 22 44',4,sh);g.restore();return}
  if(kind==='two'){const palm=new Path2D('M-17 -36C-30 -22 -44 8 -43 38C-42 56 -20 58 0 58C24 58 41 54 41 38C42 12 30 -22 17 -36Z');out(palm);[f(9,44,-8,124,14.5,12),f(29,42,49,118,14,11.5)].forEach(p=>one(p));fill(palm);
    one(finger([[-33,20],[-34,46]],12.5,12),9);one(finger([[-12,22],[-13,50]],13,12.5),9);inside(palm,'M-44 -40H20V14H-44Z');const th=finger([[31,-4],[26,22],[-14,25]],16,11.5);one(th,9);inside(palm,'M10 -40H31Q44 -6 41 6Q34 8 26 2Z');g.restore();return}
  if(kind==='relax'){const palm=new Path2D('M-30 -34C-34 -8 -40 12 -38 38C-34 54 -16 56 0 56C20 56 36 52 37 36C38 12 33 -10 30 -34Z');out(palm);const th=finger([[22,-2],[50,16],[45,56]],18,12);out(th);
    [f(-26,38,-15,84,12,10,-7),f(-10,44,-1,98,13,11,-7),f(8,44,13,101,13.5,11.5,-5),f(25,38,25,91,13,11,2)].forEach(p=>one(p,12));fill(th);fill(palm);shade(palm,'M-40 -30Q-48 20 -34 52',16);line('M31 14Q34 26 27 36',4.5);g.restore();return}
  if(kind==='fist'){const b=new Path2D('M-30 -34C-34 -14 -47 2 -47 28C-47 40 -44 50 -36 54C-30 62 -18 62 -13 58C-7 65 6 65 11 58C17 63 29 61 33 53C43 48 45 38 43 26C42 4 33 -14 30 -34Z');out(b);const th=finger([[27,-6],[52,10],[41,41]],16,12);out(th);fill(b);shade(b,'M-50 -20Q-58 24 -40 58',18);fill(th);
    line('M-14 57Q-14 45 -12 37M10 58Q10 46 10 37M32 53Q30 44 28 38',4.5);line('M30 45Q24 30 31 16',4.5);g.restore();return}
  if(kind==='thumb'){const b=new Path2D('M-17 -36C-30 -22 -45 -2 -45 24C-45 44 -38 54 -22 54H20C34 54 40 44 39 24C39 0 30 -22 17 -36Z');out(b);const th=finger([[20,8],[52,20],[97,2]],19,13);out(th);fill(b);fill(th);
    [[-32,10.5,44],[-12.5,11.5,50],[8,12,52],[28,11.5,48]].forEach(([x,r,y])=>one(finger([[x,20],[x,y]],r,r),9));inside(b,'M-46 -40H34V14Q-4 20 -46 14Z');line('M40 26Q30 14 14 15',4.5);shade(b,'M-50 -20Q-54 0 -47 14',14);g.restore();return}
  if(kind==='hold'){const th=finger([[20,0],[46,24],[52,66]],17,12.5);one(th);if(item)free();const palm=new Path2D('M-30 -34C-36 -10 -43 6 -42 34C-40 50 -20 52 0 52C22 52 38 48 38 32C39 8 33 -12 30 -34Z');out(palm);
    [f(-29,34,-26,84,12,10,-6),f(-10,40,-6,98,13,11,-6),f(10,40,14,102,13.5,11.5,-4),f(28,34,33,95,13,11,-2)].forEach(p=>one(p,11));fill(palm);shade(palm,'M-42 -30Q-50 16 -38 48',14);g.restore();return}
  // grip: palm, then the handle, then the fingers closing over it with the thumb on top
  const palm=new Path2D('M-29 -34C-34 -12 -43 2 -43 26C-43 46 -34 54 -18 54H18C33 54 40 44 39 26C39 4 33 -14 29 -34Z');out(palm);fill(palm);if(item)free();
  [[-30,10.5,44],[-11.5,11.5,50],[8,12,51],[27,11.5,46]].forEach(([x,r,y])=>one(finger([[x,16],[x,y]],r,r),10));inside(palm,'M-46 -40H32V10Q-4 16 -46 10Z');const th=finger([[25,-8],[47,12],[30,38]],15,11.5);one(th,10);inside(palm,'M4 -40H30L35 -6Q24 6 8 0Z');g.restore()}
const narrow=()=>mix(1,.87,Math.abs(Math.sin(YAW)))*(C.widthK||1);
// joints of an arm on screen. The shoulder travels with the arm, and stays at the edge of the body when it turns
function armJoints(s,q){let S=[s*C.shoulder[0]-10,C.shoulder[1],0];const [u0]=solveArm(s,S,q),up=cl(-u0[1]*.9+.1);S=[S[0]-s*up*30,S[1]-up*30,S[2]+u0[2]*14];
  const [u,v]=solveArm(s,S,q),E=V.add(S,u,C.arm[0]),Wr=V.add(E,v,C.arm[1]),J=[proj(S),proj(E),proj(Wr)],dx=(s*C.shoulder[0]-10-s*up*30)*narrow()-J[0][0];return J.map(z=>[z[0]+dx,z[1],z[2]])}
// the cloth from the collar over the shoulder into the sleeve, for any direction of the upper arm
function yoke(s,[a,b]){const r=C.sleeve[0],dx=b[0]-a[0],dy=b[1]-a[1],L0=Math.hypot(dx,dy),k=cl(L0/90);let ux=mix(s*.2,dx/(L0||1),k),uy=mix(.98,dy/(L0||1),k);if(s*ux<-.05)ux=-s*.05;const m=Math.hypot(ux,uy)||1,u=[ux/m,uy/m],n=[s*u[1],-s*u[0]],N=[(C.collar?C.collar[s<0?0:1]:s<0?-138:110)*narrow(),C.collar?C.collar[2]:-1183],P1=[a[0]+n[0]*r,a[1]+n[1]*r],Q=[P1[0]-u[0]*r*1.05,P1[1]-u[1]*r*1.05];
  return new Path2D(`M${N}Q${Q} ${P1}L${a[0]-n[0]*r*.6} ${a[1]-n[1]*r*.6}L${s*60} -1000L${s*60} -1120Z`)}
// body and sleeves in one silhouette: all outlines first, then all fills, so no line is left inside
function bodyShape(arms){const t=new Path2D();t.addPath(new Path2D(C.torso||TORSO),new DOMMatrix().scale(narrow(),1));const parts=[t];
  for(const x of arms){const J=x.J=armJoints(x.s,x.q),r=C.sleeve;parts.push(yoke(x.s,J));if(x.where!=='back'){const k=C.short||1;parts.push(capsule(J[0],J[0].map((z,i)=>mix(z,J[1][i],k)),r[0],r[1]))}}
  g.lineJoin='round';g.strokeStyle=NLINE;g.lineWidth=17;parts.forEach(p=>g.stroke(p));g.fillStyle=C.top[0];parts.forEach(p=>g.fill(p));
  for(const x of arms)if(x.where==='back'){g.beginPath();g.arc(x.J[0][0],x.J[0][1],C.sleeve[0]-1,0,TAU);g.fill()}}
function arm(s,q,p,item){const [a,b,c]=armJoints(s,q),R0=C.sleeve[0],m0=C.roll?b.map((z,i)=>mix(z,c[i],C.roll)):c;
  if(C.short){const B=C.bare,A1=capsule(a,b,B[0],B[1]),A2=capsule(b,c,B[1],B[2]);g.lineJoin='round';g.strokeStyle=C.skinLine;g.lineWidth=14;g.stroke(A1);g.stroke(A2);g.fillStyle=C.skin;g.fill(A1);g.fill(A2);
    for(const[P_,u,v,w]of[[A1,a,b,B[1]],[A2,b,c,B[2]]]){g.save();g.clip(P_);const vx=v[0]-u[0],vy=v[1]-u[1],vm=Math.hypot(vx,vy)||1;let nx=-vy/vm,ny=vx/vm;if(nx>0){nx=-nx;ny=-ny}L(`M${u[0]+nx*w*1.1} ${u[1]+ny*w*1.1}L${v[0]+nx*w} ${v[1]+ny*w}`,C.skinShade,w*.5);g.restore()}
    const e=a.map((z,i)=>mix(z,b[i],C.short)),S_=capsule(a,e,C.sleeve[0],C.sleeve[1]),vx=b[0]-a[0],vy=b[1]-a[1],vm=Math.hypot(vx,vy)||1,ux=vx/vm,uy=vy/vm;
    g.save();const half=new Path2D();const o=e;half.moveTo(o[0]-uy*200,o[1]+ux*200);half.lineTo(o[0]+uy*200,o[1]-ux*200);half.lineTo(a[0]+uy*200-ux*300,a[1]-ux*200-uy*300);half.lineTo(a[0]-uy*200-ux*300,a[1]+ux*200-uy*300);half.closePath();g.clip(half);
    g.save();if(!q.behind){const z=new Path2D();z.rect(-4000,-4000,8000,8000);z.arc(a[0]-s*R0*.25,a[1]-R0*.1,R0*1.42,0,TAU);g.clip(z,'evenodd')}g.strokeStyle=NLINE;g.lineWidth=17;g.stroke(S_);g.restore();g.fillStyle=C.top[0];g.fill(S_);g.restore();
    if(vm>40){const w=C.sleeve[1]+3;L(`M${o[0]-uy*w} ${o[1]+ux*w}Q${o[0]+ux*12} ${o[1]+uy*12} ${o[0]+uy*w} ${o[1]-ux*w}`,NLINE,8);const w2=w-9;L(`M${o[0]-ux*16-uy*w2} ${o[1]-uy*16+ux*w2}Q${o[0]-ux*4} ${o[1]-uy*4} ${o[0]-ux*16+uy*w2} ${o[1]-uy*16-ux*w2}`,C.top[1],5)}
  }else{
  const bare=C.roll&&capsule(b,c,C.forearm[0],C.forearm[1]);if(bare){g.strokeStyle=C.skinLine;g.lineWidth=14;g.lineJoin='round';g.stroke(bare);g.fillStyle=C.skin;g.fill(bare);g.save();g.clip(bare);const vx=c[0]-b[0],vy=c[1]-b[1],vm=Math.hypot(vx,vy)||1;let nx=-vy/vm,ny=vx/vm;if(nx>0){nx=-nx;ny=-ny}const w=C.forearm[1];L(`M${b[0]+nx*w*1.1} ${b[1]+ny*w*1.1}L${c[0]+nx*w} ${c[1]+ny*w}`,C.skinShade,w*.55);g.restore()}
  bones(a,b,m0,C.sleeve,C.top,NLINE,q.behind?null:[a[0]-s*R0*.25,a[1]-R0*.1,R0*1.42]);
  if(C.bands){const up=capsule(a,b,C.sleeve[0]-4,C.sleeve[1]-4),vx=b[0]-a[0],vy=b[1]-a[1],vm=Math.hypot(vx,vy)||1,nx=-vy/vm*90,ny=vx/vm*90;if(vm>50){g.save();g.clip(up);for(const k of C.bands.at){const x=a[0]+vx*k,y=a[1]+vy*k;L(`M${x-nx} ${y-ny}Q${x+vx/vm*10} ${y+vy/vm*10} ${x+nx} ${y+ny}`,C.bands.color,C.bands.w||24)}g.restore()}}
  }
  let dx=c[0]-b[0],dy=c[1]-b[1],m=Math.hypot(dx,dy);const fs=cl(m/C.arm[1],.0,1),rot=Math.atan2(-dx,dy); // direction the fingers point
  // a raised thumb points up and counting fingers point up, whatever the forearm does; the wrist only bends so far
  const aim=q.hand==='thumb'||q.hand==='hold'?s*Math.PI/2:q.hand==='two'?Math.PI:null,wr=aim===null?(q.wr||0)*D*s:cl(Math.atan2(Math.sin(aim-rot),Math.cos(aim-rot)),-1.15,1.15),sc=1+c[2]/2600,o=cl(fs,.62,1);
  g.save();g.translate(c[0],c[1]);g.rotate(rot);const r=C.sleeve[2];
  g.save();g.translate(0,16*o);g.rotate(wr);{const gs=1.04;g.scale(sc*gs,sc*gs*mix(.8,1,o))};g.translate(0,22);hand(q.hand||'relax',s,item&&(()=>{g.save();g.translate(0,30);g.rotate(-rot-wr);item(p);g.restore()}));g.restore();if(C.short){{const w=C.bare[2]-4,vx=b[0]-c[0],vy=b[1]-c[1],vm=Math.hypot(vx,vy);if(vm>30){const ux=vx/vm,uy=vy/vm,rr=Math.min(vm*.5,40);g.restore();g.save();g.lineCap='butt';g.strokeStyle=C.skin;g.lineWidth=w*2;g.beginPath();g.moveTo(c[0]+ux*rr,c[1]+uy*rr);g.lineTo(c[0]-ux*20*o,c[1]-uy*20*o);g.stroke()}}g.restore();return}
  if(C.roll){g.restore();g.save();{const w=C.forearm[1]-4.5,vx=b[0]-c[0],vy=b[1]-c[1],vm=Math.hypot(vx,vy);if(vm>30){const ux=vx/vm,uy=vy/vm;g.lineCap='butt';g.strokeStyle=C.skin;g.lineWidth=w*2;g.beginPath();g.moveTo(c[0]+ux*Math.min(vm*.5,40),c[1]+uy*Math.min(vm*.5,40));g.lineTo(c[0]-ux*20*o,c[1]-uy*20*o);g.stroke()}}
    // the rolled cuff
    const k=cl(m/C.arm[1],.25,1),R1=mix(C.sleeve[1],C.sleeve[2],.8)+7,h=26*k+6;g.translate(m0[0],m0[1]);g.rotate(rot);P(`M${-R1} ${-h}Q0 ${-h+14} ${R1} ${-h}L${R1+3} ${h}Q0 ${h+18} ${-R1-3} ${h}Z`,C.top[0],NLINE,8);L(`M${-R1+6} ${h*.35}Q0 ${h*.35+16} ${R1-6} ${h*.3}`,C.top[1],5);g.restore();return}
  const e=mix(.42,.16,o)*r;P(`M${-r-3} ${-20*o}Q0 ${-20*o+e} ${r+3} ${-20*o}L${r-1} ${22*o}Q0 ${22*o+e*1.5} ${-r+1} ${22*o}Z`,C.top[0],NLINE,8);if(C.rib)for(const x of[-.6,-.2,.2,.6])L(`M${x*r} ${-13*o+e*.6}V${22*o+e}`,C.top[1],4);g.restore()}
// foot = [x,y,z] of the ankle; the knee can only fold forwards
function leg(s,foot,pitch,drop,noItem){const H=[s*C.hip[0],C.hip[1]+drop,0],T=V.sub(foot,H),[l1,l2]=C.leg;let d=V.len(T);const dir=V.norm(T);d=Math.min(d,(l1+l2)*.998);const x=(l1*l1+d*d-l2*l2)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x)),K1=V.add(V.add(H,dir,x),perp([s*.14,0,1],dir),h),A=V.add(H,dir,d);
  const a=proj(H),b=proj(K1),c=proj(A);const side=ez((Math.abs(YAW)/D-20)/16),dirx=YAW>0?1:-1,sc=1+c[2]/2800;
  if(side<1){g.save();g.globalAlpha=cl((1-side)*2);im(s<0?'shoeL':'shoeR',c[0]+(s<0?-8:22),c[1]+6,0,sc,sc*(1-pitch/160),s<0?.55:.42,.2);g.restore()}if(side>0){g.save();g.globalAlpha=cl(side*2);im('shoeR',c[0]-dirx*2,c[1]+4,dirx*pitch*D,dirx*sc,sc,.36,.2);g.restore()}
  if(C.shorts){const k=[C.skin,C.skinShade,C.skin];bones(a,b,c,[60,50,38],k,C.skinShade);const e=a.map((z,i)=>mix(z,b[i],.8));g.save();const S_=capsule(a,e,C.trouser[0],C.trouser[1]+2);g.strokeStyle=NLINE;g.lineWidth=17;g.stroke(S_);g.fillStyle=C.legs[0];g.fill(S_);g.clip(S_);L(`M${e[0]-90} ${e[1]+C.trouser[1]*.5}H${e[0]+90}`,C.legs[1],8);g.restore();return}
  bones(a,b,c,C.trouser,C.legs,C.legs[1]);if(C.bareLeg)return;const ang=Math.atan2(-(c[0]-b[0]),c[1]-b[1])*.8,r=C.trouser[2];g.save();g.translate(c[0],c[1]);g.rotate(ang);P(`M${-r-4} -26Q0 -12 ${r+4} -26L${r+5} 24Q0 44 ${-r-5} 24Z`,C.legCuff||C.legs[0],NLINE,8);g.restore()}
const TORSO='M-140 -1184C-180 -1172 -205 -1150 -214 -1110C-222 -1040 -212 -940 -214 -840C-220 -740 -232 -690 -232 -652L-222 -590Q-8 -528 200 -592L212 -656C212 -700 204 -760 200 -840C198 -940 206 -1040 196 -1110C190 -1150 155 -1172 112 -1184Q-8 -1060 -140 -1184Z';
function neck(){const SKIN=C.skin;P('M-104 -1260L78 -1260L84 -1176Q-8 -1096 -112 -1176Z',SKIN,C.skinLine,7);P('M-104 -1250L78 -1250L82 -1190Q0 -1150 -108 -1196Z',C.skinShade+'aa',SLINE,0)}
// everything on the front of the body; the outline is already there
function torso(){if(C.drawTorso)return C.drawTorso();const [NAVY,NAVD,NAVL]=C.top;const t=new Path2D(TORSO);g.save();g.clip(t);P('M-230 -900C-176 -860 -196 -760 -182 -540L-300 -540L-300 -900Z',NAVD,NLINE,0);P('M206 -900Q182 -760 192 -560L260 -560L260 -900Z',NAVL,NLINE,0);P('M-260 -646Q-10 -582 236 -648L236 -622Q-10 -556 -260 -620Z',NAVD,NLINE,0);L('M-256 -648Q-10 -584 232 -652',NLINE,7);P('M-60 -760Q40 -770 100 -830Q70 -740 -60 -760Z',NAVD,NLINE,0);g.restore();
  if(C.print){g.save();g.clip(new Path2D(TORSO));C.print();g.restore()}
  if(C.rib)for(let i=-5;i<=5;i++)L(`M${i*42-12} ${-634+(25-i*i)*1.5}L${i*41-12} ${-606+(25-i*i)*1.5}`,C.top[1],4);
  P('M-146 -1192Q-8 -1040 118 -1190L84 -1204Q-8 -1098 -112 -1202Z',NAVY,NLINE,8)}
// --- face, redrawn in the style of the drawing
function eye(x,y,o){const{open,look,s,happy}=o,[w,h,ir]=C.face.eye,f=w/60;g.save();g.translate(x,y);
  if(open<.14){g.scale(f,f);L(happy?`M-52 10Q0 -46 52 10`:`M-52 -4Q0 34 52 -4`,'#2a1712',10);if(C.face.lashes!==0)L(happy?`M${s*52} 10l${s*13} 5`:`M${s*50} -2l${s*13} 7M${s*36} 10l${s*8} 10`,'#2a1712',6);g.restore();return}
  const H=h*open,p=new Path2D();p.moveTo(-w,18*open);p.bezierCurveTo(-w,-H*1.12,w,-H*1.12,w,18*open);p.bezierCurveTo(w*.86,H*.86,-w*.86,H*.86,-w,18*open);g.fillStyle='#fffdf9';g.fill(p);g.save();g.clip(p);
  const ix=look[0]*20*f-2,iy=look[1]*16*h/66+(h<55?-1:4),q0=ir/42;P(`M${-w} ${-H*.9}h${2*w}v${H*.42}Q0 ${-H*.62} ${-w} ${-H*.3}Z`,'#c9cbcf',NLINE,0);E(ix,iy,42*q0,43*q0,C.iris[0],'#241310',5);E(ix,iy+15*q0,28*q0,20*q0,C.iris[1]);E(ix,iy,23*q0,24*q0,'#1f120f');E(ix-15*q0,iy-17*q0,11*q0,11*q0,'#fff');g.restore();
  const q=new Path2D();q.moveTo(-w-3,20*open);q.bezierCurveTo(-w-3,-H*1.14,w+3,-H*1.14,w+3,20*open);L(q,'#2a1712',11);L(`M${-w*.62} ${H*.72}Q0 ${H*.8} ${w*.6} ${H*.7}`,'#2a1712',4);if(C.face.wing)P(`M${s*w*.7} ${-H*.52}Q${s*w*.98} ${-H*.2} ${s*(w+24)} ${-H*.42}Q${s*(w+12)} ${H*.12} ${s*(w-2)} ${20*open}Q${s*w*.95} ${-H*.1} ${s*w*.7} ${-H*.52}Z`,'#2a1712','#2a1712',3);L(`M${-w*.8} ${-H*.98}Q0 ${-H*1.42} ${w*.76} ${-H*1}`,'#a4604a',4);g.restore()}
function mouth(type,o,x,y){g.save();g.translate(x,y);const M='#5d1d1c';
  const teethTop=(d,c)=>{const p=new Path2D(d);g.fillStyle='#7c2424';g.fill(p);g.save();g.clip(p);c();g.restore();L(p,M,8)};
  if(type==='grin'||type==='talk'){const k=type==='talk'?mix(.12,1,o):mix(.75,1.15,o),w=type==='talk'?mix(74,84,o):98,b=84*k;teethTop(`M${-w} -26Q0 0 ${w} -28Q${w*.62} ${b*.62} ${w*.1} ${b*.74}Q${-w*.6} ${b*.66} ${-w} -26Z`,()=>{E(0,b*.8,58,34*k+6,'#e58478','#c25c55',3);P(`M${-w*.66} -26Q0 0 ${w*.68} -28L${w*.6} -2Q${w*.42} 14 ${w*.26} 4Q${w*.05} 18 ${-w*.14} 5Q${-w*.36} 14 ${-w*.52} -2Z`,'#fff','#d9c4bb',2)});L(`M${-w-16} -20Q${-w-8} -36 ${-w+6} -30M${w+16} -22Q${w+8} -38 ${w-6} -32`,M,6);if(type==='grin')L(`M-24 ${b*.74+24}Q0 ${b*.74+34} 24 ${b*.74+23}`,'#c47c66',5)}
  else if(type==='o'){const p=new Path2D();p.ellipse(0,8,mix(16,40,o),mix(12,56,o),0,0,TAU);g.fillStyle='#7c2424';g.fill(p);g.save();g.clip(p);E(0,8+mix(12,52,o),36,24,'#e58478');g.restore();L(p,M,8)}
  else if(type==='sad')L('M-54 22Q0 -20 54 22',M,9);
  else if(type==='chew'){const q=Math.sin(o*TAU);L(`M${-44+q*7} 0Q${q*12} ${14+q*7} ${44+q*7} -2`,M,9);E(66,6,20+q*5,18+q*4,'#f6b59d',null);L(`M80 -8Q92 8 80 22`,'#c47c66',5)}
  else if(type==='sleep'){L('M-34 0Q0 14 34 0',M,8)}
  else L('M-70 -14Q0 40 70 -16',M,9);g.restore()}
function head(f,sway,bob){const[bx,by]=C.box.head,i=C.img.head,ox=bx-868,oy=by-2110;
  // hair moves late: warp the picture on a mesh, still near the face and free at the edges
  const nx=14,ny=12,W=i.width,H=i.height,V=[];for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){const u=x/nx*W,v=y/ny*H,dx=u-(870-bx),dy=v-(650-by),r=Math.hypot(dx,dy*1.05),k=(C.face.hairFree?ez((Math.max(Math.abs(dx)-222,-dy-(250-Math.abs(dx)*.3)))/170):C.face.hairSide?ez((Math.max(Math.abs(dx)-(dy>0?205-dy*.12:215),-dy-330))/150):ez((r-235)/210))*(C.face.hairBelow?ez((C.face.hairBelow-by-v)/160)*.6:1);V.push([u,v,ox+u+k*(sway*(1+Math.abs(dy)/500)*(dy>0?1:-.6)+Math.sin(v*.012+f.t*3)*2.2),oy+v+k*(bob+Math.sin(u*.011+f.t*2.6)*2.2)])}
  const tri=(a,b,c)=>{const cx=(a[2]+b[2]+c[2])/3,cy=(a[3]+b[3]+c[3])/3,ex=q=>{const x=q[2]-cx,y=q[3]-cy,m=Math.hypot(x,y);return[q[2]+x/m*2.4,q[3]+y/m*2.4]};g.save();g.beginPath();[a,b,c].forEach((q,j)=>g[j?'lineTo':'moveTo'](...ex(q)));g.clip();
    const den=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]),S=j=>[((b[j]-a[j])*(c[1]-a[1])-(c[j]-a[j])*(b[1]-a[1]))/den,((c[j]-a[j])*(b[0]-a[0])-(b[j]-a[j])*(c[0]-a[0]))/den],[A,C]=S(2),[B,Dd]=S(3);g.transform(A,B,C,Dd,a[2]-A*a[0]-C*a[1],a[3]-B*a[0]-Dd*a[1]);g.drawImage(i,0,0);g.restore()};
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const q=V[y*(nx+1)+x],r=V[y*(nx+1)+x+1],s=V[(y+1)*(nx+1)+x],t=V[(y+1)*(nx+1)+x+1];tri(q,r,s);tri(r,t,s)}
  const tx=f.look[0]*7,ty=f.look[1]*5;const F=C.face;eye(F.eyes[0][0]-868+tx,F.eyes[0][1]-2110+ty,{open:f.open,look:f.look,s:-1,happy:f.happy});eye(F.eyes[1][0]-868+tx,F.eyes[1][1]-2110+ty,{open:f.open,look:f.look,s:1,happy:f.happy});
  const by2=-f.brow*18+ty,sl=f.sad*16;if(F.brows){for(const[n,s]of[['browL',-1],['browR',1]]){const[x,y,w,h]=C.box[n];g.save();g.translate(x+w/2-868+tx,y+h/2-2110+by2*.9+(1-f.open)*4);g.rotate(s*(f.sad*.3+f.brow*.05));g.drawImage(C.img[n],-w/2,-h/2);g.restore()}}else{const w=F.browW||1;for(const m of[-1,1]){const q=x=>29+m*x,Y=y=>y-2110+by2,o=m<0?sl:sl;P(`M${q(190)} ${Y(584)+o}Q${q(140)} ${Y(530-(w-1)*8)} ${q(62)} ${Y(538-(w-1)*6)-o}Q${q(50)} ${Y(546)-o} ${q(62)} ${Y(552+(w-1)*20)-o}Q${q(134)} ${Y(546+(w-1)*22)} ${q(190)} ${Y(584)+o}Z`,C.brow,SLINE,w>1.2?4:5)}
  }
  g.save();g.translate(F.mouth[0]-868+tx,F.mouth[1]-2110+ty);g.scale(F.mouth[2],F.mouth[3]);const rest=F.restGrin&&f.mouth==='smile';mouth(rest?'grin':f.mouth,rest?0:f.mo,0,0);g.restore();C.mouthNow=rest?'grin':f.mouth;if(C.faceFront)C.faceFront();if(F.stache){const[x,y]=C.box.stache,u=['talk','o'].includes(f.mouth)?-4:0;g.drawImage(C.img.stache,x-868+tx*.6,y-2110+ty*.6+u)}}

const ARM={a:9,f:4,e:16};
const REST={x:0,y:0,s:1,yaw:0,lean:0,squash:1,drop:0,armL:ARM,armR:ARM,footL:null,footR:null,pitchL:0,pitchR:0,tilt:0,hx:0,hy:0,open:1,look:[0,0],happy:0,brow:0,sad:0,mouth:'smile',mo:0};
// Walking. ph = steps clock in cycles, k = how much walking (0 stands still). Feet stay planted while they carry weight.
const WALK={A:150,stance:.6};
function walk(ph,k=1){const one=(o)=>{const u=((ph+o)%1+1)%1,st=WALK.stance,A=WALK.A*k;if(u<st){const v=u/st;return{z:mix(A,-A,v),y:0,p:v<.12?mix(-16,0,v/.12):v>.72?mix(0,26,(v-.72)/.28):0}}const v=(u-st)/(1-st),e=v*v*(3-2*v);return{z:mix(-A,A,e),y:Math.sin(v*Math.PI)*62*k,p:mix(26,-16,e)}};
  const L=one(0),R=one(.5),sw=Math.cos((ph-.03)*TAU);
  return{footL:[-C0.hip[0]*.8,-162-L.y,L.z],footR:[C0.hip[0]*.8,-162-R.y,R.z],pitchL:L.p*k,pitchR:R.p*k,drop:k*(7+9*Math.cos(ph*2*TAU-.4)),lean:k*(1.6+sw*.9),tilt:-sw*1.6*k,
  armL:{a:9,f:-30*sw*k+3,e:14+k*(12-12*sw),pole:[-.05,0,1]},armR:{a:9,f:30*sw*k+3,e:14+k*(12+12*sw),pole:[-.05,0,1]}}}
// characters keep their real height ratio; the tallest one in the cast fills the frame
// mouth opening (0 to 1) of a character at time t, taken from a recording: see voice.json
let VOICE=null;const say=(id,t)=>{const a=VOICE&&VOICE.who[id];if(!a)return 0;const i=t*VOICE.fps,j=Math.floor(i);return j<0||j>=a.length-1?0:mix(a[j],a[j+1],i-j)};
let CAST=[];const scaleOf=id=>(CHARS[id].height||110)/Math.max(...CAST.map(c=>CHARS[c].height||110));
let C0={hip:[104,-604]};
// ground speed (stage pixels a second) that matches the feet, for the scenery
const walkSpeed=(s,yaw,rate)=>2*WALK.A*Math.sin(yaw*D)*s*rate/WALK.stance;
// draw a character. pose is a function of time, so hair, head and hands can follow late
function puppet(id,pose,t,hooks={}){C=CHARS[id];const at=u=>({...REST,...pose(u)}),p=at(t),q=at(t-.11),r=at(t-.2);p.t=t;p.s*=scaleOf(id);
  const bl=(t+(C.blink||.35))%3.1;if(bl<.16&&p.open>.5)p.open*=Math.abs(bl-.08)/.08;
  g.save();g.translate(p.x,p.y);g.scale(p.s,p.s);g.scale(1/Math.sqrt(p.squash),p.squash);YAW=p.yaw*D;const nar=narrow();
  const zOf=(s,q)=>{const[u,v]=solveArm(s,[s*C.shoulder[0],C.shoulder[1],0],q);return[proj(V.add(u.map(z=>z*C.arm[0]*.6),v,C.arm[1]*.6))[2],u[1]*C.arm[0]+v[1]*C.arm[1]]};
  const zl=zOf(-1,p.armL),zr=zOf(1,p.armR),A=[[-1,p.armL,zl,hooks.itemL],[1,p.armR,zr,hooks.itemR]].sort((a,b)=>Math.abs(YAW)>.05?(b[0]-a[0])*Math.sign(YAW):0);
  const upper=f=>{g.save();g.translate(0,p.drop);g.translate(0,C.hip[1]);g.rotate(p.lean*D);g.translate(0,-C.hip[1]);f();g.restore()};
  // Depth order never depends on the swing itself, or the arm would jump between layers. When the body is turned, the far arm
  // is behind it and the near arm in front; while the body turns, the two pictures of the far arm are blended.
  const far=a=>a[0]*YAW>0?ez((Math.abs(p.yaw)-16)/18):0,over=a=>a[2][1]<-40||a[1].over;
  const place=a=>a[1].layer||(far(a)>0&&!over(a)?'back':over(a)?'front':'mid');
  const soft=a=>{const k=1-far(a);if(k<=0||a[1].layer)return;const c=g.canvas,o=puppet.buf||(puppet.buf=document.createElement('canvas'));if(o.width!==c.width||o.height!==c.height){o.width=c.width;o.height=c.height}const x=o.getContext('2d'),G=g;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,o.width,o.height);x.setTransform(G.getTransform());g=x;arm(a[0],a[1],p,a[3]);g=G;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=k;g.drawImage(o,0,0);g.restore()};
  upper(()=>{if(hooks.back)hooks.back(p);if(C.backHair){const[nx,ny]=C.neck;g.save();g.translate(nx,ny);g.rotate((p.tilt-p.lean*.6)*D);g.translate(p.hx-nx+Math.sin(YAW)*14,-ny+p.hy);{const k=C.headK||1;g.translate(0,-1190);g.scale(k,k);g.translate(0,1190)}C.backHair();g.restore()}A.filter(a=>place(a)==='back').forEach(a=>arm(a[0],{...a[1],behind:1},p,a[3]))});
  if(!p.noLegs){const fl=p.footL||[-C.hip[0]*1.32,-162,0],fr=p.footR||[C.hip[0]*1.32,-162,0],Ls=[[-1,fl,p.pitchL],[1,fr,p.pitchR]].sort((a,b)=>proj(a[1])[2]-proj(b[1])[2]);Ls.forEach(l=>leg(l[0],l[1],l[2],p.drop));g.save();g.translate(0,p.drop);g.scale(nar,1);if(C.skirt){P('M-206 -660H188L262 -372Q0 -318 -276 -372Z',C.skirt[0],NLINE,9);for(const x of[-110,-40,40,110])L(`M${x} -560Q${x*1.1} -460 ${x*1.35} -368`,C.skirt[1],8)}else P('M-198 -660L180 -660L186 -560Q90 -528 0 -492Q-90 -528 -206 -560Z',C.legs[0],NLINE,0);g.restore()}
  upper(()=>{g.save();g.scale(nar,1);neck();g.restore();bodyShape(A.map(a=>({s:a[0],q:a[1],where:place(a)})));g.save();g.scale(nar,1);torso();if(hooks.chest)hooks.chest(p);g.restore();A.filter(a=>place(a)==='back').forEach(soft);A.filter(a=>place(a)==='mid').forEach(a=>arm(a[0],a[1],p,a[3]));
    const[nx,ny]=C.neck;g.save();g.translate(nx,ny);g.rotate((p.tilt-p.lean*.6)*D);g.translate(p.hx-nx+Math.sin(YAW)*14,-ny+p.hy);const sway=(q.tilt-p.tilt)*3.4+(r.tilt-q.tilt)*2+((q.x-p.x)+(r.x-q.x)*.6)/p.s*.5+(q.lean-p.lean)*3,bob=((q.y-p.y)+(r.y-q.y)*.6)/p.s*.45+(q.drop-p.drop)*.7;{const k=C.headK||1;g.translate(0,-1190);g.scale(k,k);g.translate(0,1190)}head(p,cl(sway,-34,34),cl(bob,-30,30));if(hooks.face)hooks.face(p);g.restore();
    A.filter(a=>place(a)==='front').forEach(a=>arm(a[0],a[1],p,a[3]));if(hooks.front)hooks.front(p)});g.restore();YAW=0}
