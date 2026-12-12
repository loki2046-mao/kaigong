// 飞灯擂 · one small, resolution-independent atlas per lamp. 100 units = one hit radius.
const stamps = new Map();
const palettes = {
  red:  ['#ff6934','#ffe575','#ff5b17','#d6190b','#760e18','#ffbc45','#ffc561','#ff4f19'],
  gold: ['#ffd245','#ffffce','#fff983','#ffba22','#ba3a0c','#fff9a5','#fffce1','#f28c1a'],
  ink:  ['#68baff','#295277','#203953','#102338','#050d1a','#5095bf','#99ddfb','#4687ba'],
  king: ['#ff8c24','#fff49a','#ff6815','#ae102a','#360c25','#ffca44','#fff0ad','#e1410f']
};
const PI = Math.PI, tau = PI*2;
function paint(c, fill, edge, w=1) {
  if (fill) { c.fillStyle=fill; c.fill(); }
  if (edge) { c.lineWidth=w; c.strokeStyle=edge; c.stroke(); }
}
function poly(c, path, fill, edge, w) {
  c.beginPath(); c.moveTo(path[0],path[1]);
  for(let i=2;i<path.length;i+=2)c.lineTo(path[i],path[i+1]);
  if(fill)c.closePath();
  paint(c,fill,edge,w);
}
function oval(c,x,y,rx,ry,fill,edge,w) {
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);
  paint(c,fill,edge,w);
}
function star(c,x,y,long,short,fill,points=4,start=0) {
  c.beginPath();
  for(let i=0;i<points*2;i++){
    const a=start+PI*i/points, r=i%2?short:long;
    c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a));
  }
  c.closePath();paint(c,fill);
}
function colors(gradient,list) {
  list.forEach((color,i)=>gradient.addColorStop(i/(list.length-1),color));
  return gradient;
}
function brass(c,wide,blue=false) {
  return colors(c.createLinearGradient(-wide,0,wide,0),blue
    ? ['#162448','#5798bc','#bedfe6','#477a99','#193250','#71a8bd','#183550']
    : ['#783312','#f2a835','#fff3a1','#eaa045','#9a4010','#ffc860','#8e380e']);
}
function silhouette(c) {
  c.beginPath();c.moveTo(0,-87);
  c.bezierCurveTo(66,-87,99,-54,99,-2);
  c.bezierCurveTo(99,48,65,86,0,86);
  c.bezierCurveTo(-66,86,-99,48,-99,-2);
  c.bezierCurveTo(-99,-54,-66,-87,0,-87);
  c.closePath();
}
function paper(c,kind,p,metal) {
  const blue=kind==='ink', royal=kind==='king', gold=kind==='gold';
  const shadow=blue?'#071525':'#5a1910';
  silhouette(c);paint(c,shadow,'#180f22',8);
  const radial=colors(c.createRadialGradient(-9,18,4,0,3,108),p.slice(1,5));
  c.save();c.clip();paint(c,radial);
  // Folded silk. The ribs narrow toward the wooden rims.
  for(let i=-3;i<=3;i++){
    const q=Math.sin(i*.395), x=q*105;
    c.beginPath();c.moveTo(q*32,-89);
    c.bezierCurveTo(x*1.19,-75,x*1.19,75,q*32,91);
    paint(c,null,blue?'#020e2288':'#80230b88',royal?8:4);
    c.save();c.translate(-2,0);
    c.beginPath();c.moveTo(q*32,-89);
    c.bezierCurveTo(x*1.19,-75,x*1.19,75,q*32,91);
    paint(c,null,royal?metal:blue?'#84c3ed66':gold?'#fffed99c':'#ffc0469c',royal?4.5:2);
    c.restore();
  }
  for(let j=-17;j<=17;j++){
    const y=j*5;
    c.beginPath();c.moveTo(-105,y);c.quadraticCurveTo(0,y+7,105,y);
    paint(c,null,j%2?'#60151926':'#ffffe223',1);
  }
  for(const s of [-1,1]){
    c.save();c.scale(1,s);
    c.beginPath();c.moveTo(-102,27);c.quadraticCurveTo(0,92,102,27);
    c.lineTo(102,105);c.lineTo(-102,105);c.closePath();
    paint(c,blue?'#08122075':royal?'#500d28a8':'#83140d38',p[5],royal?5:2.4);
    c.beginPath();c.moveTo(-102,36);c.quadraticCurveTo(0,103,102,36);
    paint(c,null,metal,2.5);
    for(let i=-3;i<=3;i++){
      const x=i*19,y=72-x*x*.0044;
      poly(c,[x-5,y,x,y-6,x+5,y,x,y+5],p[6]);
    }
    c.restore();
  }
  const gleam=c.createRadialGradient(-62,-39,0,-62,-39,54);
  gleam.addColorStop(0,'#fffcce55');gleam.addColorStop(1,'#ffffeb00');
  c.fillStyle=gleam;c.fillRect(-100,-88,200,176);
  c.restore();
  silhouette(c);paint(c,null,p[5],3.8);
  c.beginPath();c.moveTo(-98,2);c.bezierCurveTo(-101,-40,-68,-76,-33,-79);
  paint(c,null,blue?'#c7eeff':'#fff6ae',5);
  c.beginPath();c.moveTo(95,14);c.quadraticCurveTo(89,54,55,69);
  paint(c,null,p[6],3);
}
function rim(c,kind,metal){
  const blue=kind==='ink',king=kind==='king';
  const dark=blue?'#0e1b33':'#52201b';
  for(const s of [-1,1]){
    c.save();c.scale(1,s);
    const w=king?53:36;
    poly(c,[-w,82,-w*.78,98,w*.78,98,w,82],metal,dark,4);
    poly(c,[-w,80,-w-6,84,0,89,w+6,84,w,80,0,83],metal,dark,2);
    poly(c,[-w*.79,97,0,100,w*.79,97],null,palettes[kind][6],3);
    c.restore();
  }
  if(!king){
    oval(c,0,-101,8,8,null,dark,6);oval(c,0,-101,8,8,null,metal,3);
  }
}
function pagoda(c,metal){
  // Paired upswept eaves and three gilded finials distinguish the boss by silhouette alone.
  oval(c,0,-128,7,8,'#ffdf73','#633115',3);
  for(const [y,w,h] of [[-96,63,28],[-70,108,31]]){
    c.beginPath();c.moveTo(-w,y-13);
    c.quadraticCurveTo(-w*.62,y+2,-14,y-h);c.lineTo(14,y-h);
    c.quadraticCurveTo(w*.62,y+2,w,y-13);
    c.lineTo(w-13,y+7);c.quadraticCurveTo(0,y+20,-w+13,y+7);c.closePath();
    paint(c,'#34203b','#3b131b',8);paint(c,null,'#e9ab45',3);
    for(let i=-3;i<=3;i++){
      poly(c,[i*6,y-h+6,i*w*.231,y+3],null,metal,i===0?5:3);
    }
    c.beginPath();c.moveTo(-w,y-13);c.quadraticCurveTo(-w+10,y+4,-w*.66,y+3);
    c.quadraticCurveTo(0,y+9,w*.66,y+3);c.quadraticCurveTo(w-10,y+4,w,y-13);
    paint(c,null,'#ffdb70',5);
    for (const s of [-1,1])oval(c,s*w,y-14,4,5,'#fffac3','#d28515',2);
  }
  for(const s of [-1,1]){
    const x=s*95;
    poly(c,[x,-64,x,-27],null,'#ffc35a',3);
    oval(c,x,-27,6,8,'#ffdb63','#5c230e',2);
    poly(c,[x,-24,x-5,-6,x+5,-6],'#efa333','#73301c',1);
  }
}
function face(c,kind,p,metal){
  if(kind==='ink'){
    oval(c,0,0,58,57,'#08172de6','#799ab9',3);
    for(const color of ['#061424','#ebfbff']){
      for(const s of [-1,1]){
        poly(c,[-42,-42*s,42,42*s],null,color,color==='#061424'?33:21);
      }
    }
    return;
  }
  if(kind==='gold'){
    // An eight-point cut brass sun reads at a far smaller size than any glyph.
    star(c,0,0,78,41,'#a43b0c',8);
    star(c,0,0,72,37,'#ff8220',8);
    oval(c,0,0,36,36,'#c64f09','#ffe886',5);
    star(c,0,0,50,17,'#fffddd');
    oval(c,0,0,12,12,'#ffffff');
    return;
  }
  if(kind==='king'){
    oval(c,0,1,57,57,'#6b1127','#ffc559',6);
    oval(c,0,1,49,49,'#411837','#b97531',2);
    poly(c,[-42,-18,-19,-5,0,-35,19,-5,42,-18,30,18,-30,18],metal,'#fff1a6',4);
    poly(c,[-27,29,27,29],null,'#ffce5d',7);
    poly(c,[0,-12,7,0,0,11,-7,0],'#ba1029');
    for(const s of [-1,1])oval(c,s*42,-20,4,4,'#fffbc2');
    return;
  }
  oval(c,0,0,45,45,'#c5190bcc','#ffcf56',4.4);
  for(let j=0;j<4;j++){
    c.save();c.rotate(j*PI/2);
    c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(24,-16,15,-32,0,-37);
    c.bezierCurveTo(-15,-32,-24,-16,0,0);
    paint(c,null,'#ffda63',5.7);
    c.restore();
  }
  star(c,0,0,14,10,'#fff8c7');
  for(const s of [-1,1]){
    poly(c,[s*50,0,s*64,-10,s*79,0,s*64,10],p[5],'#a7380c',2);
    oval(c,s*65,0,4,4,'#fff3b6');
  }
}
function tassel(c,kind){
  const blue=kind==='ink',p=palettes[kind];
  const metal=brass(c,18,blue),dark=blue?'#0f1e35':'#68201b';
  poly(c,[0,0,0,23],null,dark,8);poly(c,[0,0,0,23],null,p[6],4);
  poly(c,[0,4,9,13,0,22,-9,13],metal,dark,2.5);
  c.beginPath();c.moveTo(-8,26);c.quadraticCurveTo(-9,44,-15,62);c.quadraticCurveTo(0,71,15,62);c.quadraticCurveTo(9,44,8,26);c.closePath();
  paint(c,kind==='gold'?'#ffaa20':blue?'#1d4567':'#b31318',dark,3);
  for(let j=-2;j<=2;j++)poly(c,[j*3,31,j*5.7,63-Math.abs(j)],null,j<0?p[6]:p[7],2);
  oval(c,0,26,10,6,metal,dark,2);
}
function body(c,kind) {
  const p=palettes[kind],metal=brass(c,77,kind==='ink');
  c.lineJoin=c.lineCap='round';
  const halo=c.createRadialGradient(0,0,64,0,0,225);
  halo.addColorStop(0,p[0]+(kind==='ink'?'67':'aa'));
  halo.addColorStop(.36,p[0]+(kind==='gold'?'70':'32'));
  halo.addColorStop(1,p[0]+'00');
  oval(c,0,0,225,225,halo);
  paper(c,kind,p,metal);
  rim(c,kind,metal);
  if(kind==='king')pagoda(c,metal);
  face(c,kind,p,metal);
}
function stamp(fn,kind,w,h,x,y) {
  let canvas;
  try{
    if(typeof OffscreenCanvas==='function')canvas=new OffscreenCanvas(w,h);
    else if(typeof document!=='undefined'){canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;}
    if(!canvas)return null;
    const c=canvas.getContext('2d');
    if(!c)return null;
    c.translate(x,y);fn(c,kind);
    return canvas;
  }catch{return null;}
}
function getStamp(kind) {
  if(!stamps.has(kind))stamps.set(kind,{
    body:stamp(body,kind,452,452,226,226),
    tail:stamp(tassel,kind,40,74,20,2)
  });
  return stamps.get(kind);
}
function plume(c,stamp,kind,x,y,size,sway) {
  c.save();c.translate(x,y);c.rotate(sway);c.scale(size,size);
  if(stamp)c.drawImage(stamp,-20,-2);else tassel(c,kind);
  c.restore();
}
export function paintLantern(ctx,{x,y,r,kind='red',t=0,phase=0,lit=false,hp=1,maxHp=1}) {
  if(!(r>0))return;
  if(!Object.prototype.hasOwnProperty.call(palettes,kind))kind='red';
  const s=getStamp(kind), c=ctx, gold=kind==='gold', king=kind==='king', blue=kind==='ink';
  const a=t*3.4+phase,sway=Math.sin(a)*.155+Math.sin(.49*a)*.085;
  c.save();c.translate(x,y);c.scale(r/100,r/100);
  c.lineJoin=c.lineCap='round';
  if(lit){
    c.save();c.rotate(a*.5);
    const color=blue?'#b4ebff':'#fff3ab';
    for(let i=0;i<4;i++){
      c.rotate(PI/2);c.beginPath();c.arc(0,0,119+3*Math.sin(a*2),-.32,.32);paint(c,null,color,5);
    }
    c.restore();
  }
  if(king)for(const sign of [-1,1])plume(c,s.tail,kind,sign*69,54,.84,sway+sign*.18);
  plume(c,s.tail,kind,0,96,king?1.2:1,sway);
  if(s.body)c.drawImage(s.body,-226,-226);else body(c,kind);
  if(king&&hp<maxHp){
    c.save();c.globalAlpha*=.75+.24*Math.sin(a*2);
    poly(c,[-64,-61,-54,-33,-68,-15,-62,10],null,'#fff6b2',4.3);
    if(hp<=1)poly(c,[81,-39,61,-3,74,11,58,37,68,55],null,'#fff6b2',5);
    c.restore();
  }
  if(gold||king){
    for(let i=0;i<(gold?5:3);i++){
      const theta=t*.7+phase+tau*i/(gold?5:3), radius=119+Math.sin(a+i)*11;
      const size=10+7*Math.cos(a*1.6+i*2);
      star(c,Math.cos(theta)*radius,Math.sin(theta)*radius,size,size*.27,'#fff9b7');
    }
  }
  c.restore();
}
