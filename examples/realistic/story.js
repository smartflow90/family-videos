// REALISTIC: what the camera saw. Same room, same actions, nothing invented.
// Grandpa flips a pancake, Mika follows it with her eyes and catches it on a plate.
(()=>{'use strict';
const {at}=PROPS;
const SABA=[290,1010],MIKA=[850,1010],S=.7;            // where their waists meet the table
const feet=(id,y)=>y+590*S*scaleOf(id);                 // puppets are placed by the feet, also when a table hides them
const pancake=(x,y,k=1,r=0)=>at(x,y,k,()=>{E(0,0,62,17,'#c98a45',OUT,7);E(0,-5,54,11,'#f0c479')},r);
// the pancake: in the pan, in the air from 1.9 to 3.3, then on the plate
const UP=1.9,DOWN=3.3,PAN=[632,884],PLATE=[690,935];
const flight=t=>{const u=cl((t-UP)/(DOWN-UP));return[mix(PAN[0],PLATE[0],u),mix(PAN[1],PLATE[1],u)-4*u*(1-u)*640,u*TAU*2]};
SCENES.kitchen={dur:6,draw(t,o){
  wall('#fbeccb','#f3dfb4','#d9b9a4',980);windowBox(430,110,250,250,'#a7dcec',()=>{cloud(480+t*9,210,.6)});RR(760,120,250,20,8,'#b9835a',OUT,8);
  for(const[x,c]of[[800,'#e8705f'],[870,'#6fb0a8'],[940,'#ecc866']])RR(x,62,48,58,10,c,OUT,7);
  const toss=u=>K(u,[[1.3,0],[1.65,-1],[UP,1],[2.3,.2],[2.8,0]]);   // arm: down first, then up
  puppet('mika',u=>{const c=ez((u-2.2)/.7),yay=ez((u-3.6)/.4);return{x:MIKA[0],y:feet('mika',MIKA[1])-yay*Math.abs(Math.sin(u*7))*16,s:S,noLegs:1,lean:-2-c*3,tilt:-4+Math.sin(u*3)*1.5,
    armL:mixArm({a:14,f:20,e:50},{to:[-300,-800,220],el:[-.5,1,-.1],hand:'hold',over:1},c),armR:mixArm({a:14,f:20,e:60},{a:80,f:10,e:100,pole:[.12,-1,.2],hand:'open'},yay),
    look:u<UP?[-.8,.3]:u<DOWN?[-.7,-.9]:[-.5,.6],open:1,brow:K(u,[[UP,.1],[2.2,1],[DOWN,.7]]),mouth:u>UP&&u<DOWN?'o':'grin',mo:u>UP&&u<DOWN?.7:.8}},t);
  puppet('saba',u=>{const k=toss(u);return{x:SABA[0],y:feet('saba',SABA[1])-k*8,s:S,noLegs:1,lean:2+k*3,tilt:3-k*4,
    armR:{to:[330,-880-k*110,210],el:[.7,.8,-.2],hand:'grip',over:1},armL:{to:[-190,-820,210],hand:'relax'},
    look:u<UP?[.7,.6]:u<DOWN?[.8,-.7]:[.9,.2],brow:K(u,[[UP,0],[UP+.3,.9],[DOWN,.6],[4,.2]]),mouth:u>DOWN?'grin':'smile',mo:.7}},t,
    {itemR(){g.rotate(.06);RR(0,-10,120,16,8,'#3b3f52',NLINE,6);P('M110 -22H290Q280 26 250 28H150Q120 26 110 -22Z','#3b3f52',NLINE,8)}});
  RR(-40,1000,1160,400,30,'#d39a68',OUT,9);L('M-20 1056H1100','#b97f50',8);        // the table comes last, in front of them
  if(t>2.3){const k=ez((t-2.3)/.6);E(PLATE[0],PLATE[1]+18,96*k,24*k,'#fffdf8',OUT,8)}
  const[x,y,r]=t<UP?[PAN[0],PAN[1]-toss(t)*52,0]:flight(t);pancake(x,y,1,Math.sin(r)*.5);
  RR(900,900,74,110,14,'#fff',OUT,8);RR(120,930,120,80,14,'#6fb0a8',OUT,8)}};
})();
