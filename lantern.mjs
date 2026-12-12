import {paintLantern} from './lantern-art.mjs';
import {CHARGE,ORIGIN,LINE,createRun,advance,fire,trace,drain,slow,choose,waveName,waveHint} from './lantern-engine.mjs';
import {paintCharacter} from './scene.mjs';
import {loadProfiles} from './camp-profile.mjs';
import {outfitTier} from './camp-wardrobe.mjs';
import {createSoundscape} from './audio.mjs';

const $=id=>document.getElementById(id);
const canvas=$('game'),ctx=canvas.getContext('2d'),example=$('examples');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d;}catch{return d;}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{return false;}};
let hard=read('kg-fd-hard',false)===true,muted=read('kg-fd-muted',read('kg-v3-muted',false))===true;
let character='female',tier=0;
try{
  const b=loadProfiles(localStorage),p=b.slots[b.active];
  character=p.character==='male'?'male':'female';
  tier=outfitTier(p,p.progress?.mission||0);
}catch{}
const band=createSoundscape(()=>muted);
let run,mode='home',W=0,H=0,S=0,clock=0,prev=0,aim=null,fx=[],feedbackTimer=0;
let delay=0,flash=0,recoil=0,latestDay='',bestKey='',oldHigh=0,lastHud='',hudFlash=0;
const num=n=>n.toLocaleString('zh-CN');
const dateKey=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();};
const key=()=> 'kg-fd-day-'+(hard?'hard':'regular');
function record(day){
  const r=read(key(),{});
  return r.day===day&&Number.isFinite(r.score)?r.score:0;
}
function modePick(isHard){
  hard=isHard;
  $('regular').setAttribute('aria-pressed',!hard);
  $('hard').setAttribute('aria-pressed',hard);
  $('best').textContent='今日最佳  '+num(record(dateKey()));
  $('start').textContent=hard?'绝 境 登 擂':'登 擂';
}
$('regular').onclick=()=>{modePick(false);write('kg-fd-hard',hard);};
$('hard').onclick=()=>{modePick(true);write('kg-fd-hard',hard);};
function muteLabel(){
  $('mute').textContent='声音'+(muted?'关':'开');
  $('mute').setAttribute('aria-pressed',!muted);
}
$('mute').onclick=()=>{
  muted=!muted;muteLabel();write('kg-fd-muted',muted);
  band.mute();
  if(!muted){band.ensure();band.event('start');}
};
muteLabel();
function resizeCanvas(el){
  const rect=el.getBoundingClientRect();
  const d=Math.min(3,window.devicePixelRatio||1);
  el.width=Math.max(1,Math.round(rect.width*d));el.height=Math.max(1,Math.round(rect.height*d));
  el.getContext('2d').setTransform(d,0,0,d,0,0);
  return [rect.width,rect.height];
}
function cancelAim(){
  if(aim&&canvas.hasPointerCapture(aim.id))canvas.releasePointerCapture(aim.id);
  aim=null;band.stopPull();
}
function resize(){
  if(!run){resizeCanvas(example);return;}
  cancelAim();
  [W,H]=resizeCanvas(canvas);
  S=Math.min(W,H);
  if(W&&H)paintGame();
}
new ResizeObserver(resize).observe($('field'));
new ResizeObserver(()=>{if(!run)resizeCanvas(example);}).observe(example);
window.addEventListener('resize',resize);
$('line').style.top=LINE*100+'%';
for(let i=0;i<51;i++){
  const a=document.createElement('i'),w=2+Math.random()**3*6;
  a.style.cssText='width:'+w+'px;height:'+1.34*w+'px;left:'+Math.random()*99+'%;top:'+Math.random()*85+'%;opacity:'+(Math.random()*.7+.17)+';animation-delay:-'+Math.random()*13+'s';
  $('sky').append(a);
}
function paintIntro(){
  const c=example.getContext('2d'),w=example.clientWidth,h=example.clientHeight;
  c.clearRect(0,0,w,h);
  ['red','gold','ink'].forEach((kind,i)=>{
    const r=Math.min(w*.102,h*.288)*(i===1?1.06:.92);
    const x=(i+.5)*w/3,y=h*.44+Math.sin(clock*1.7+i*2)*h*.015;
    c.beginPath();c.moveTo(x,0);c.lineTo(x,y-r*.85);
    const string=c.createLinearGradient(x,0,x,y-r*.85);
    string.addColorStop(0,'#f9d79300');string.addColorStop(1,'#edd097');
    c.strokeStyle=string;c.lineWidth=1;c.stroke();
    paintLantern(c,{x,y,r,kind,t:clock,phase:i*1.6});
  });
}
function setMode(next){
  cancelAim();
  mode=next;
  document.body.dataset.mode=mode;
  const home=!run;
  $('home').hidden=$('back').hidden=$('brand').hidden=!home;
  $('arena').hidden=$('wave').hidden=$('pause').hidden=home;
  $('shade').hidden=mode==='play'||mode==='home';
  for(const el of [$('arena'),$('home'),$('brand').parentElement])el.inert=!$('shade').hidden;
  document.body.classList.toggle('slows',mode==='play'&&run.slow>0);
  if(mode!=='play')band.update({state:'paused'});
  prev=performance.now();
}
function home(){
  run=null;fx=[];setMode('home');modePick(hard);resize();
}
function start(){
  latestDay=dateKey();bestKey=key();oldHigh=record(latestDay);
  run=createRun(hard,latestDay);
  fx=[];delay=0;lastHud='';flash=recoil=hudFlash=feedbackTimer=0;
  $('feedback').textContent='';
  setMode('play');resize();
  band.ensure();band.event('start');
  events();hud();
}
$('start').onclick=start;
function dialog(title,sub,body,items){
  $('dialogName').textContent=title;
  $('sub').textContent=sub;
  $('message').innerHTML=body;
  $('options').replaceChildren();
  items.forEach(([name,action,hint],i)=>{
    const b=document.createElement('button');
    b.className=(i===0&&!hint)?'lacquer':'option';
    b.textContent=name;
    if(hint){const small=document.createElement('small');small.textContent=hint;b.append(small);}
    b.onclick=action;
    $('options').append(b);
  });
  $('options').firstChild.focus({preventScroll:true});
}
function rules(){
  setMode('rules');
  dialog('灯会擂规','开 弓 · 上 元 夜',
    '<p><b>划线串灯</b>　点飞灯，或在任意位置按住拖动，松手沿虚线发出一箭。一次打中多盏得双倍分，连中越多，单次得分越高。</p>'+
    '<p><b>看清墨灯</b>　金灯会引爆附近朱灯。墨灯会截断路线，碰到扣一命，这一箭不得分。放墨灯过去，其余灯越过金线都会扣命。</p>'+
    '<p><b>留一手凝神</b>　命中积一格，双响积两格。失手会断连，清掉未满的格子。满五格后点凝神，灯速放慢三秒。</p>'+
    '<p><b>三击破灯王</b>　打破灯王并清场，下一阵可选补给或追赏。累计打破三盏灯王即可夺魁，之后仍可挑战。每日换阵，同一天可反复挑战。成绩仅保存在本机。</p>',
    [['知道了',home]]);
}
$('rules').onclick=rules;
function pause(){
  if(mode!=='play')return;
  if(run.status!=='play'){delay=0;endBeat();return;}
  setMode('paused');paintGame();
  dialog('暂歇片刻','第 '+run.wave+' 阵','<div class="result">得分 '+num(run.score)+'　·　连中 '+run.combo+' 次</div>',
    [['继续挑战',()=>{band.ensure();setMode('play');}],['结束并记分',retire],['返回擂台',()=>{bank();home();}]]);
}
$('pause').onclick=pause;
window.addEventListener('blur',pause);
window.addEventListener('pagehide',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else if(mode==='home')modePick(hard);});
function bank(){
  const best=Math.max(record(latestDay),oldHigh);
  if(run.score<=best)return true;
  return write(bestKey,{day:latestDay,score:run.score});
}
function retire(){
  run.reason='收擂';
  run.status='over';finish();
}
function reward(){
  setMode('choice');
  function next(risk){
    choose(run,risk);
    fx=[];flash=recoil=0;setMode('play');
    events();hud();band.event('start');
  }
  const heal=run.lives<(hard?1:3);
  dialog(run.kings===3?'飞灯夺魁':'灯王已破','第 '+run.wave+' 阵 · '+num(run.score)+' 分',
    '<div class="result">下一阵「'+waveName(run.wave+1)+'」<br>'+waveHint(run.wave+1)+'</div>',
    [[heal?'补给 · 回一命':'补给 · 五秒凝神',()=>next(false),heal?'恢复一命，凝神立即蓄满':'蓄满凝神，下一阵每次减速延长至五秒'],
     ['追赏 · 得分翻倍',()=>next(true),'只限下一阵，落空、漏灯或碰墨灯即出局'],['收擂记分',retire]]);
}
function finish(){
  setMode('over');
  const best=Math.max(record(latestDay),oldHigh);
  const pb=run.score>best;
  const saved=bank();
  const why=run.reason==='收擂'?(run.kings>=3?'三破灯王，今日夺魁！':'再破 '+(3-run.kings)+' 盏灯王即可夺魁。'):run.reason==='误中墨灯'?'按住看路线，出现红线就移开，放墨灯过线。':
    run.reason==='灯王逃脱'?'留一手凝神给灯王，连续打中三次。':
    run.reason==='追赏时落空'?'下一把选补给，稳住连中再追分。':'优先照顾靠近金线的灯，成群时先点金灯。';
  const badge=pb&&saved?'今日新高':run.reason==='收擂'?'收擂记分':run.reason;
  const diff=best-run.score;
  dialog(badge,'第 '+run.wave+' 阵 · '+(hard?'绝境':'初试'),
    '<div class="result"><strong>'+num(run.score)+'</strong> 分<br><span>最高连中 '+run.longest+'　·　双响 '+run.doubles+'　·　'+(run.kings>=3?'已夺魁 · 灯王 '+run.kings:'灯王 '+run.kings+'/3')+'</span><p>'+
    (!saved?'浏览器未能保存成绩':diff>0?'再得 '+num(diff+1)+' 分就能刷新今日最佳':'今日最佳 '+num(Math.max(run.score,best)))+
    '</p></div><p>'+(pb&&saved&&run.reason!=='收擂'?'<b>'+run.reason+'。</b>':'')+why+'</p>',
    [['再来一局',start],['返回擂台',home]]);
}
function notice(msg,bad=false,duration=1.05){
  $('feedback').textContent=msg;
  $('feedback').classList.toggle('bad',bad);
  feedbackTimer=duration;
}
function events(){
  for(const e of drain(run)){
    if(e.type==='wave')notice(run.risk?'追赏 · 得分翻倍，失手出局':waveHint(run.wave),run.risk,1.4);
    if(e.type==='king'){notice('灯王现身 · 连破三次',false,1.35);band.event('start');}
    if(e.type==='slow'){notice('凝神 · 灯速放慢');band.event('perfect');}
    if(e.type==='hurt'){
      flash=.32;
      notice(e.reason+'　−1 命',true);
      band.event('short');
      if(!reduced)navigator.vibrate?.(30);
    }
    if(e.type==='shot'){
      if(!e.ink)notice('',false,0);
      recoil=.2;
      band.event('release',run.combo,{power:85});
      fx.push({type:'beam',x:e.x,y:e.y,age:0,duration:.22,bad:e.ink});
      if(e.points){
        const king=e.hits.find(a=>a.kind==='king');
        const tag=king?(king.hp?'灯王 · 还差 '+king.hp+' 击':'灯王已破'):
          e.multi?(e.hits.some(a=>a.kind==='gold')?'金灯连爆':e.hits.length>2?'一箭多响':'一箭双响'):'';
        if(tag)notice(tag+'　+'+e.points);
        else if(run.combo%5===0)notice('连中 '+run.combo+' 次');
        band.event(e.multi||king?'perfect':'good',run.combo);
        hudFlash=.24;
        if(!reduced)navigator.vibrate?.(e.multi?[12,28,18]:9);
      }else if(!e.ink){notice('落空 · 断连',true,.68);band.event('over');}
      for(const [i,a] of e.hits.entries()){
        if(e.ink&&a.kind!=='ink')continue;
        fx.push({type:'burst',kind:a.kind,x:a.x,y:a.y,age:0,duration:.59,points:i===0?e.points:0,r:a.r});
      }
    }
  }
}
function hud(){
  const s=run;
  const king=s.targets.find(a=>a.kind==='king');
  const hot=s.targets.some(a=>a.kind!=='ink'&&a.y<.23);
  const show=s.slow>0?Math.ceil(s.slow*10):0;
  const state=[s.wave,s.score,s.combo,s.lives,s.charge,show,s.shots,king?.hp,s.risk,hot,s.kings].join('/');
  if(state===lastHud)return;
  lastHud=state;
  $('wave').textContent='第 '+s.wave+' 阵 · '+waveName(s.wave);
  $('score').textContent=num(s.score);
  $('combo').textContent=s.combo;
  $('streakLabel').textContent=s.risk?'追赏 ×2':'连中';
  $('hpLabel').textContent=hard?'绝境':'余命';
  $('goal').textContent=s.kings>=3?'已夺魁 · '+s.kings+' 王':'夺魁 · 灯王 '+s.kings+'/3';
  $('hearts').setAttribute('aria-label','余命 '+s.lives);
  const ticks=(n,value)=>Array.from({length:n},(_,i)=>'<i class="'+(i<value?'lit':'')+'"></i>').join('');
  $('hearts').innerHTML=ticks(hard?1:3,s.lives);
  $('meter').innerHTML=ticks(CHARGE,s.charge);
  $('focus').disabled=show>0||s.charge<CHARGE;
  $('focusName').textContent=show?'凝神 '+(show/10).toFixed(1)+'s':s.charge===CHARGE?'凝神 · 点我':'凝神';
  document.body.classList.toggle('slows',show>0);
  $('field').classList.toggle('danger',hot);
  $('guide').textContent=king?'灯王还需 '+king.hp+' 击':hot?'快，别让灯越线':s.risk?'追赏 · 失手即出局':s.shots?'打朱灯、金灯，避墨灯':'点灯，或拖动串起两盏';
  $('hint').textContent=show?'灯速已放慢':s.charge===CHARGE?(s.extended?'点凝神，放慢灯速五秒':'点凝神，放慢灯速三秒'):s.shots===0?'松手即发，灯过金线扣命':'命中蓄力，满格可减速';
}
function focus(){if(mode==='play'&&slow(run)){events();hud();}}
$('focus').onclick=focus;
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(mode==='play')pause();
    else if(mode==='paused')$('options').firstChild.click();
    else if(mode==='rules')home();
  }
  if(e.code==='Space'&&mode==='play'&&e.target.tagName!=='BUTTON'){e.preventDefault();focus();}
});
function point(e){
  const r=canvas.getBoundingClientRect();
  return {id:e.pointerId,x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};
}
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
  if(mode!=='play'||run.status!=='play'||aim||e.button!==0)return;
  e.preventDefault();canvas.setPointerCapture(e.pointerId);
  aim=point(e);band.beginPull();
};
canvas.onpointermove=e=>{if(aim?.id===e.pointerId)aim=point(e);};
canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(aim?.id===e.pointerId)cancelAim();};
canvas.onpointerup=e=>{
  if(mode!=='play'||aim?.id!==e.pointerId)return;
  const p=point(e);cancelAim();
  if(!fire(run,p.x,p.y,W/H)){notice('稍等片刻',false,.3);return;}
  settle();
};
function settle(){
  events();hud();
  if(run.status!=='play'&&!delay){
    cancelAim();
    delay=reduced?.15:.63;
    band.event(run.status==='choice'?'clear':'end');
  }
}
function endBeat(){
  if(run.status==='choice')reward();
  else if(run.status==='over')finish();
}

function beam(x,y,color,width,dash=false){
  ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;
  if(dash)ctx.setLineDash([5,5]);
  ctx.beginPath();ctx.moveTo(ORIGIN.x*W,ORIGIN.y*H);ctx.lineTo(x*W,y*H);ctx.stroke();ctx.restore();
}
function ring(x,y,r,color,width=1){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function burst(a){
  const t=a.age/a.duration;
  ctx.save();ctx.globalAlpha=1-t;
  if(a.type==='beam'){
    beam(a.x,a.y,a.bad?'#ff644698':'#ffc55b72',9);
    beam(a.x,a.y,'#fffbd4',2.8);
  }else{
    const ink=a.kind==='ink',gold=a.kind==='gold';
    ctx.translate(a.x*W,a.y*H);
    const r=a.r*S;
    ring(0,0,(gold?.269*S:r*1.85)*(.5+t*.56),ink?'#89c4ff':'#ffe392',2);
    if(!reduced)for(let i=0;i<21;i++){
      const d=r*(.4+Math.sqrt(t)*(1+i%6*.42)),theta=i*2.4+t*.3;
      ctx.fillStyle=ink?'#8bd2ff':i%3===0?'#ff7731':'#ffe88d';
      ctx.fillRect(Math.sin(theta)*d,Math.cos(theta)*d+t*t*21,2+i%3,2+i%4);
    }
    if(a.points){
      ctx.font='bold '+Math.max(19,Math.min(r,27))+'px Georgia,serif';ctx.textAlign='center';
      ctx.fillStyle='#fff7ca';ctx.shadowBlur=5;ctx.shadowColor='#522300';
      ctx.fillText('+'+a.points,0,-t*43);
    }
  }
  ctx.restore();
}
function paintGame(){
  if(!W||!H)return;
  ctx.clearRect(0,0,W,H);
  const path=aim&&trace(run,aim.x,aim.y,W/H);
  const danger=path?.hits.some(a=>a.kind==='ink');
  if(path){
    beam(path.x,path.y,danger?'#ff7159':'#ffefa6',2,true);
    ring(aim.x*W,aim.y*H,9,danger?'#ff7159':'#fff4c7',1.5);
    const cue=danger?'避开墨灯':path.hits.length>=2?'双响 ×2':path.hits.length?'已瞄准':'';
    if(cue){
      ctx.save();ctx.textAlign='center';ctx.font=Math.min(20,W*.056)+'px Kai, DecreeScript, serif';
      ctx.fillStyle=danger?'#ff9e7c':'#ffe280';ctx.shadowColor='#071823';ctx.shadowBlur=6;
      ctx.fillText(cue,W*.41,H*.964);ctx.restore();
    }
  }
  const heroH=Math.min(.262*S,H*.194);
  paintCharacter(ctx,aim||recoil>0?1:0,ORIGIN.x*W-heroH*.18,ORIGIN.y*H+heroH*.57,heroH,0,character,recoil>0,tier);
  if(run.cooldown>0){
    ctx.beginPath();ctx.arc(ORIGIN.x*W,ORIGIN.y*H,13,-Math.PI/2,Math.PI*(1.5-2*run.cooldown/.275));
    ctx.strokeStyle='#f8c36a';ctx.lineWidth=2;ctx.stroke();
  }
  for(const a of run.targets){
    const x=a.x*W,y=a.y*H,r=a.r*S;
    const lit=path?.hits.includes(a);
    if(lit&&a.kind==='gold')ring(x,y,S*.269,'#ffcf6699');
    if(a.kind!=='ink'&&a.y<.23)ring(x,y,r*1.25,'#fc603fcc',1.7);
    paintLantern(ctx,{x,y,r,kind:a.kind,hp:a.hp,maxHp:a.maxHp,t:clock,phase:a.phase,lit});
    if(a.kind==='king'){
      for(let i=0;i<3;i++){
        ctx.fillStyle=i<a.hp?'#ffe48b':'#211d21';ctx.fillRect(x+(i-1.45)*r*.6,y+r*1.32,r*.51,5);
      }
    }
  }
  fx.forEach(burst);
  if(flash>0){
    ctx.save();ctx.globalAlpha=flash;ctx.fillStyle='#f33f24';ctx.fillRect(0,0,W,H);ctx.restore();
  }
}
function loop(now){
  const dt=Math.max(0,Math.min(.1,(now-prev)/1000));prev=now;
  if(!reduced&&(mode==='home'||mode==='play'))clock+=dt;
  if(mode==='home'&&!document.hidden)paintIntro();
  if(mode==='play'&&W>0&&H>0){
    flash=Math.max(0,flash-dt);recoil=Math.max(0,recoil-dt);
    hudFlash=Math.max(0,hudFlash-dt);
    $('score').style.color=hudFlash?'#ffd164':'';
    if(feedbackTimer>0&&(feedbackTimer-=dt)<=0)$('feedback').textContent='';
    fx=fx.filter(a=>(a.age+=dt)<a.duration);
    if(delay){
      delay=Math.max(0,delay-dt);
      if(!delay)endBeat();
    }else{
      advance(run,dt);settle();
    }
    if(mode==='play'){
      paintGame();
      band.update({state:'play',holding:!!aim,power:56,bow:{chapter:9}});
    }
  }
  requestAnimationFrame(loop);
}
home();requestAnimationFrame(loop);
