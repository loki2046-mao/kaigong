import {PROP_RECTS} from './atlas-art.mjs?v=reward60';
import {paintMechanism} from './mechanism-art.mjs?v=art7';
import {lanternFall} from './camp-effects.mjs';
const atlas=typeof Image!=='undefined'?new Image():null,straw=typeof Image!=='undefined'?new Image():null;
if(atlas)atlas.src=new URL('./art/camp-props-v1.webp',import.meta.url).href;
if(straw)straw.src=new URL('./art/target-straw-v2.webp',import.meta.url).href;
const rects=PROP_RECTS;
function sprite(g,key,x,y,w,h){if(!atlas?.complete||!atlas.naturalWidth)return false;g.drawImage(atlas,...rects[key],x-w/2,y-h/2,w,h);return true;}
const line=(g,x,y,a,b,w=3)=>{g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke();};

// In the yard the gold corners mark the active object. The remaining objects
// remain on the same plank after the camera switches to the next one.
function mark(g,x,y,r){
 g.save();
 for(const [color,width] of [['#532c19',7],['#fff2ad',4]]){
  g.strokeStyle=color;
  g.lineWidth=width;
  for(let i=0;i<4;i++){
   const a=Math.PI*(i*.5+.25);
   g.beginPath();g.arc(x,y,r,a-.34,a+.34);g.stroke();
  }
 }
 g.restore();
}
function shardBurst(g,x,y,t){
 if(t<0||t>.31)return;
 g.save();
 g.globalAlpha=1-t/.31;
 for(let i=0;i<8;i++){
  const a=-2.92+i*.37,d=(110+i%3*60)*t;
  const u=x+Math.cos(a)*d,v=y+Math.sin(a)*d+380*t*t;
  g.strokeStyle=i%2?'#8e4021':'#ffe497';
  line(g,u,v,u+Math.cos(a)*8,v+Math.sin(a)*8,4);
 }
 g.restore();
}
function yardJar(g,x,y,r,base,age,reduced){
 const leg=r*.69,board=y+r*1.1;
 g.strokeStyle='#613b23';
 line(g,x-leg-7,base,x-leg,board,7);line(g,x+leg+7,base,x+leg,board,7);
 line(g,x-r-7,board,x+r+7,board,10);
 g.strokeStyle='#c4975c';line(g,x-r-7,board-4,x+r+7,board-4,3);
 if(age<0){
  sprite(g,'jar',x,y,r*2.35,r*2.35);
 }else{
  const drop=reduced?1:Math.min(1,age/.29);
  sprite(g,'jarBroken',x,y+(base-14-y)*drop*drop,r*(2.4+.65*drop),r*(2.15-1.12*drop));
  if(!reduced)shardBurst(g,x,y,age);
 }
}
function jars(g,x,y,r,base,broken,t,reduced,intro){
 const {clever,phase,pierced,pierceDelay}=intro;
 let continuation;
 if(clever){
  // The two knots along the red cord light in the order the jars fall.
  for(let i=1;i<=2;i++){
   const left=x+(i-1)*96,right=left+96,sy=y+(i-1)*12;
   if(broken&&(reduced||t>=i*.15))continue;
   const lit=broken&&t>=(i-.5)*.15;
   g.strokeStyle='#542817';line(g,left,sy,right,sy+12,9);
   g.strokeStyle=lit?'#ffef9b':'#bd3b22';line(g,left,sy,right,sy+12,5);
   g.fillStyle=lit?'#fff4b5':'#ce8a36';
   g.beginPath();g.arc(left+48,sy+6,6,0,Math.PI*2);g.fill();
  }
  for(let i=2;i>=1;i--)yardJar(g,x+96*i,y+i*12,31,base,broken?(reduced?1:t-.15*i):-1,reduced);
 }else if(phase===0){
  const gap=96;
  // Share one second-contact time with the moving sprite and the sound.
  const secondAge=broken&&pierced?(reduced?1:t-pierceDelay):-1;
  yardJar(g,x+gap,y,r,base,secondAge,reduced);
  if(!broken){
   // A short gold sight line distinguishes aligned jars from the red cord.
   for(const [ink,width] of [['#603217',6],['#ffec9c',3]]){
    g.strokeStyle=ink;
    for(let d=r+3;d<gap-r-3;d+=14)line(g,x+d,y,x+d+6,y,width);
    g.lineWidth=width;g.beginPath();g.arc(x+gap,y,10,0,Math.PI*2);g.stroke();
   }
  }else continuation=pierced?{gap,flight:pierceDelay}:{fall:true};
 }else yardJar(g,x-96,y,r,base,1,reduced);
 yardJar(g,x,y,r,base,broken?t:-1,reduced);
 if(!broken)mark(g,x,y,r+9);
 return continuation;
}
function glow(g,x,y,light){
 g.save();
 // Soft rings on the paper cut-out work on the WeChat 2D canvas as well.
 for(const [radius,alpha] of [[69,.18],[54,.25],[40,.38]]){
  g.globalAlpha=light*alpha;
  g.fillStyle='#ffde74';g.beginPath();g.arc(x,y,radius,0,Math.PI*2);g.fill();
 }
 g.restore();
}
function lantern(g,x,y,r,base,targetY,t,broken,bodyHit,reduced,intro){
 const timed=intro.mission===2,lit=!timed||intro.light>=.5;
 const trick=intro.mission===4&&intro.clever;
 const fall=lanternFall(targetY,t,reduced);
 g.strokeStyle='#5a3720';
 line(g,x-70,base,x-70,y-76,12);line(g,x-79,y-72,x+21,y-72,10);
 line(g,x-70,y-30,x-31,y-72,6);
 g.strokeStyle='#d0a365';line(g,x-79,y-76,x+21,y-76,3);
 g.strokeStyle='#913f2a';line(g,x-69,y-78,x-69,y-66,9);
 g.strokeStyle='#633b1a';line(g,x,y-68,x,broken?y-19:y+16,6);
 g.strokeStyle='#f7d281';line(g,x,y-68,x,broken?y-19:y+16,3);
 if(trick){
  if(!broken){
   for(let j=0;j<2;j++){
    const sy=base-105+j*15;
    for(const [ink,width] of [['#713e20',7],['#ffeb9a',3]]){
     g.strokeStyle=ink;
     line(g,x-10,sy,x,sy+7,width);line(g,x,sy+7,x+10,sy,width);
    }
   }
  }
  const contact=Math.sqrt(2*Math.max(0,base-91-(385+(targetY-442)*1.05+58))/900);
  const smashed=broken&&(reduced||t>=contact);
  sprite(g,smashed?'jarBroken':'jar',x,base-(smashed?17:32),smashed?98:67,smashed?39:67);
  if(smashed&&!reduced)shardBurst(g,x,base-45,t-contact);
 }
 const cy=broken?fall.y:y+58;
 if(lit&&!broken)glow(g,x,cy-9,timed?intro.light:1);
 g.save();g.translate(x,cy);
 if(bodyHit&&!reduced)g.rotate(Math.sin(t*25)*.15*Math.exp(-t*4));
 if(!lit&&!broken)g.globalAlpha=.86;
 if(broken&&(fall.landed||reduced))sprite(g,'ropeBroken',trick?-21:0,0,85,62);
 else sprite(g,'rope',0,0,66,88);
 if(!broken){
  g.globalAlpha=1;
  g.fillStyle=lit?'rgba(255,203,58,.34)':'rgba(17,30,47,.65)';
  g.beginPath();g.ellipse(0,-11,29,23,0,0,Math.PI*2);g.fill();
 }
 g.restore();
 if(!broken){
  if(lit)mark(g,x,y,r+7);
  g.strokeStyle=lit?'#fff4a9':'#342d29';
  g.lineWidth=lit?4:3;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke();
  line(g,x-6,y-7,x+6,y+7,4);line(g,x+6,y-7,x-6,y+7,4);
 }
}
export function paintCampTarget(kind,bodyHit=false,targetY=442,mechanism={}){return(g,{x,y,radius:r,base,arrived,hit,impactAge,reduced})=>{
 const broken=arrived&&hit,t=Math.max(0,impactAge);g.save();g.strokeStyle='#806044';
 const {intro}=mechanism;
 let continuation;
 const shut=intro&&(intro.blocked||(intro.mission===2&&intro.light<.5)||(intro.mission===3&&kind==='gate'&&intro.lift<.8));
 if(intro?.mission===1&&kind==='jar'){
  continuation=jars(g,x,y,r,base,broken,t,reduced,intro);
 }else if(intro&&kind==='rope'&&(intro.mission===2||intro.mission===4&&intro.clever)){
  lantern(g,x,y,r,base,targetY,t,broken,bodyHit&&arrived,reduced,intro);
 }else if(kind==='flagcord'){
 paintMechanism(g,{kind:'flag',x,y:y+55,radius:30,base,broken,age:t,open:broken,reduced,straw});
 if(!broken){g.strokeStyle='#ffe3a0';line(g,x,y-35,x,y+10,3);g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke();line(g,x-5,y-5,x+5,y+5,4);line(g,x+5,y-5,x-5,y+5,4);}
 }else if(['latch','gate','flag'].includes(kind)){
 paintMechanism(g,{kind,x,y,radius:r,base,broken,age:t,open:mechanism.open,reduced,straw,intro});
 }else if(kind==='rope'){
 line(g,x-65,base,x-65,y-80,9);line(g,x-65,y-80,x+18,y-80,7);g.strokeStyle='#d1ba8c';line(g,x,y-80,x,y-8);
 const fall=lanternFall(targetY,t,reduced);g.save();g.translate(x,broken?fall.y:y+58);if(bodyHit&&arrived&&!reduced)g.rotate(Math.sin(t*25)*.15*Math.exp(-t*4));
 if(broken&&fall.landed)sprite(g,'ropeBroken',0,0,85,62);else sprite(g,'rope',0,0,66,88);g.restore();
 if(!broken){g.strokeStyle='#fff0a2';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke();line(g,x-6,y-7,x+6,y+7,4);line(g,x+6,y-7,x-6,y+7,4);}
 }else{
 line(g,x-26,base,x-16,y+r,6);line(g,x+26,base,x+16,y+r,6);line(g,x-38,y+r+4,x+38,y+r+4,7);
 if(kind==='disc'){
 if(straw?.complete&&straw.naturalWidth)g.drawImage(straw,x-r*1.25,y-r*1.25,r*2.5,r*2.5);
 else{g.fillStyle='#b88e57';g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();}
 }else if(!broken)sprite(g,kind,x,y,r*2.3,r*2.3);
 else{const fall=reduced?1:Math.min(1,t/.48);sprite(g,kind+'Broken',x,y+(base-y-15)*fall,r*(2.3+fall*.7),r*2.1);}
 }
 if(!broken&&intro?.mission===0&&kind==='disc')mark(g,x,y,r+11);
 if(!broken&&!shut){g.strokeStyle='#fff1b6';line(g,x-5,y,x+5,y,1);line(g,x,y-5,x,y+5,1);}g.restore();
 return continuation;
};}
