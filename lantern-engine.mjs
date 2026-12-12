// Flight and aim live in the same unit square. Metric distances use the
// shorter side of the visible playfield, keeping round hitboxes on rotation.
export const ORIGIN = {x:.125,y:.885};
export const LINE = .077;
export const CHARGE = 5;
const patterns = [
  ['双飞','两灯一线，试试双响'],
  ['逐金','朱灯结伴，借金灯连爆'],
  ['穿云','两侧交错，等灯排成一线'],
  ['流火','忽快忽慢，留意金线'],
  ['惊鸿','灯随风转，先避开墨灯'],
  ['不夜','群灯交错，留意急升的灯']
];
const patternIndex = n => n<=6?n-1:2+(n-7)%4;
export const waveName = n => patterns[patternIndex(n)][0];
export const waveHint = n => patterns[patternIndex(n)][1];

export function createRun(hard=false,seed=1) {
  const s={hard,seed:seed>>>0,wave:1,lives:hard?1:3,status:'play',
    score:0,combo:0,longest:0,charge:0,slow:0,doubles:0,broken:0,
    kings:0,shots:0,misses:0,elapsed:0,serial:0,cooldown:0,reason:'',
    events:[],risk:false,extended:false};
  nextWave(s);
  return s;
}

function rand(s) {
  s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
  return s.seed/4294967296;
}
function pop(s,type,details={}) {s.events.push({type,...details});}
export function drain(s) {return s.events.splice(0);}
function nextWave(s){
  s.pattern=patternIndex(s.wave);
  s.time=0;
  s.status='play';
  s.boss=false;
  s.targets=[];
  s.queue=[];
  s.slow=0;
  s.cooldown=0;
  const level=Math.min(8,s.wave-1);
  s.speed=(s.hard?1.33:1)*(1+level*.088);
  const add=(at,kind,x,y,speed,drift=0,phase=0)=>{
    s.queue.push({at,kind,home:x,y0:y,speed,drift,phase});
  };
  // Open the first round with a forgiving double. Later rounds preview
  // their own rhythm before any ink is allowed onto the field.
  if(s.wave<3){
    add(0,'red',.46,.684,.113,.016);
    add(0,'red',.795,.483,.226,.024);
  }else{
    add(0,'red',.30,.65,.17,.042);
    add(0,'gold',.75,.71,.192,.047);
    add(0,'red',.87,.62,.18,.034);
  }
  const lanes=[.21,.39,.56,.72,.865];
  const count=9+Math.min(7,level)+(s.hard?2:0);

  let last=-1;
  for(let i=0;i<count;i++){
    const at=1.14+8.8*i/count;
    let k=Math.floor(rand(s)*lanes.length);
    if(k===last)k=(k+2)%lanes.length;
    last=k;
    const x=lanes[k];
    const kind=i%5===2||(s.pattern===1&&i%5===0)?'gold':'red';
    const velocity=.175+rand(s)*.063;
    const swing=.037+rand(s)*.035+level*.003;
    add(at,kind,x,.85,velocity,swing,rand(s)*6.28);
    if(i%5===2||((s.wave>1||s.hard)&&i%5===0)){
      add(at+.12,'red',lanes[k===4?3:k+1],.86,velocity*1.03,swing*.7);
    }
    if(i%4===3||(s.hard&&i%4===1)||(level>=3&&i%4===0)){
      add(at+.25,'ink',lanes[1+(k+1)%4],.815,.128+rand(s)*.055,.093,rand(s)*6.28);
    }
  }
  add(10.45,'king',.58,.82,.189,.239,rand(s)*6.28);
  if(s.hard||s.wave>1)add(10.95,'ink',.44,.84,.165,.136);
  s.queue.sort((a,b)=>a.at-b.at);
  move(s);
  pop(s,'wave');
}

function move(s) {
  while(s.queue.length && s.queue[0].at<=s.time){
    const spec=s.queue.shift(), king=spec.kind==='king';
    const hp=king?3:1;
    const r=(king?.083:spec.kind==='ink'?.048:.056);
    s.targets.push({...spec,id:++s.serial,hp,maxHp:hp,r});
    if(king){s.boss=true;pop(s,'king');}
  }
  for(const a of s.targets){
    const age=s.time-a.at;
    a.y=a.y0-age*a.speed;
    a.x=a.home+a.drift*Math.sin(age*(a.kind==='king'?1.68:1.95)+a.phase);
    if(a.kind!=='ink'&&a.kind!=='king'){
      if(s.pattern===2||s.pattern===5){
        const side=a.home>.54?1:-1;
        a.x=.54+side*(.305*Math.cos(age*1.72)+.04*Math.sin(a.phase));
      }
      if(s.pattern===3||s.pattern===5){
        // The pulse never reverses, even on the slowest red lamp.
        a.y+=Math.sin(age*3.8)*.042;
      }
      if(s.pattern===4)a.x+=Math.sin(s.time*2.6)*.148;
    }
    a.x=Math.max(a.kind==='ink'?.28:.18,Math.min(.91,a.x));
  }
}
function hurt(s,reason) {
  s.lives=s.risk?0:Math.max(0,s.lives-1);
  s.combo=0;
  if(s.charge<CHARGE)s.charge=0;
  pop(s,'hurt',{reason});
  if(s.lives===0){s.status='over';s.reason=reason;}
}
function resolved(s) {
  if(s.status!=='play'||s.queue.length||s.targets.some(a=>a.kind!=='ink'))return;
  if(s.boss){
    s.wave++;
    s.risk=false;s.extended=false;
    nextWave(s);
  }else{
    s.status='choice';
    s.targets=[];
    s.slow=0;
  }
}
export function advance(s,dt){
  if(s.status!=='play'||!(dt>0))return;
  s.elapsed+=dt;
  s.cooldown=Math.max(0,s.cooldown-dt);
  s.time+=(dt-.67*Math.min(dt,s.slow))*s.speed;
  s.slow=Math.max(0,s.slow-dt);
  move(s);
  for(const a of s.targets){
    if(a.y<=LINE&&a.kind!=='ink'){
      hurt(s,a.kind==='king'?'灯王逃脱':'漏了一盏灯');
      if(s.status==='over')return;
    }
  }
  s.targets=s.targets.filter(a=>a.y>LINE);
  resolved(s);
}
export function slow(s){
  if(s.status!=='play'||s.charge<CHARGE||s.slow>0)return false;
  s.charge=0;
  s.slow=s.extended?5:3;
  pop(s,'slow');
  return true;
}
export function choose(s,risk){
  if(s.status!=='choice')return;
  s.risk=!!risk;
  s.extended=!risk&&s.lives===(s.hard?1:3);
  if(!risk){
    s.lives=Math.min(s.hard?1:3,s.lives+1);
    s.charge=CHARGE;
  }
  s.wave++;
  nextWave(s);
}

// Coordinates are fractions of the visible field. Gold bursts spread only
// to ordinary lanterns. The first ink lamp stops the line in all cases.
export function trace(s,x,y,aspect=1){
  const w=Math.max(1,aspect),h=Math.max(1,1/aspect);
  const dx=(x-ORIGIN.x)*w,dy=(y-ORIGIN.y)*h;
  const len=Math.hypot(dx,dy);
  if(len<.008)return {hits:[],x,y};
  const ux=dx/len,uy=dy/len;
  const candidates=[];
  for(const a of s.targets){
    const ax=(a.x-ORIGIN.x)*w,ay=(a.y-ORIGIN.y)*h;
    const along=ax*ux+ay*uy;
    if(along>0&&Math.abs(ax*uy-ay*ux)<=a.r*(a.kind==='ink'?.88:1.07))
      candidates.push({a,along});
  }
  candidates.sort((a,b)=>a.along-b.along);
  const hits=[];
  let end=3*Math.max(w,h);
  for(const {a,along} of candidates){
    hits.push(a);
    if(a.kind==='ink'){end=along;break;}
  }
  const direct=hits.length;
  for(const b of hits.filter(a=>a.kind==='gold')){
    for(const a of s.targets)if(a.kind==='red'&&!hits.includes(a)&&Math.hypot((a.x-b.x)*w,(a.y-b.y)*h)<=.269)hits.push(a);
  }
  return {hits,direct,x:ORIGIN.x+ux*end/w,y:ORIGIN.y+uy*end/h};
}

export function fire(s,x,y,aspect=1){
  if(s.status!=='play'||s.cooldown>0)return null;
  const shot=trace(s,x,y,aspect);
  s.cooldown=.275;
  s.shots++;
  const hit=shot.hits.filter(a=>a.kind!=='ink');
  const ink=shot.hits.some(a=>a.kind==='ink');
  let base=0;
  for(const a of shot.hits){
    if(ink&&a.kind!=='ink')continue;
    a.hp--;
    if(a.kind==='ink')continue;
    if(a.hp===0){
      s.broken++;
      if(a.kind==='king'){
        s.kings++;
        s.boss=false;
        base+=600;
      }else base+=a.kind==='gold'?160:100;
    }else base+=80;
  }
  s.targets=s.targets.filter(a=>a.hp>0);
  const multi=hit.length>=2;
  let points=0;
  if(!ink&&hit.length){
    s.combo++;
    s.longest=Math.max(s.longest,s.combo);
    if(multi)s.doubles++;
    s.charge=Math.min(CHARGE,s.charge+(multi?2:1));
    points=Math.round(base*(1+Math.min(10,s.combo-1)*.1)*(multi?2:1)*(s.risk?2:1));
    s.score+=points;
  }else{
    s.combo=0;
    s.misses++;
    if(s.charge<CHARGE)s.charge=0;
  }
  const event={...shot,points,multi,ink};
  pop(s,'shot',event);
  if(ink)hurt(s,'误中墨灯');
  else if(!hit.length&&s.risk)hurt(s,'追赏时落空');
  resolved(s);
  return event;
}
