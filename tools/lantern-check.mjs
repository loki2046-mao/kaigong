/** Headless checks. Run node lantern-check.mjs [path/to/lantern-engine.mjs]. */
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const file = process.argv[2] ? pathToFileURL(process.argv[2]) : ['../public/','./shell/','./'].map(dir=>new URL(dir+'lantern-engine.mjs', import.meta.url)).find(f=>existsSync(f));
const {ORIGIN,CHARGE,createRun,drain,advance,trace,fire,slow,choose} = await import(file);
const phone=.57;
const almost=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`);
const tap=(s,a,ratio=phone)=>fire(s,a.x,a.y,ratio);
const dummy=(kind,x,y,hp=kind==='king'?3:1)=>({kind,x,y,hp,maxHp:hp,r:kind==='king'?.083:.05});
const tick = (s,dt)=>{for (let remaining=dt;remaining>1e-9;remaining-=.025) advance(s,Math.min(.025,remaining));};
for (const ratio of [.46,.75,1,1.78,2.3]) for(const hard of [false,true]){
  const s=createRun(hard,20261212);
  assert.deepEqual(createRun(hard,20261212),s);
  const preview=trace(s,s.targets[0].x,s.targets[0].y,ratio);
  assert.equal(preview.hits.length,2);
  const hit=tap(s,s.targets[0],ratio);
  assert.equal(hit.multi,true);
  assert.equal(s.doubles,1);assert.equal(s.broken,2);assert.equal(s.combo,1);
  assert.equal(s.score,400);
  assert.equal(fire(s,.5,.5),null);assert.equal(s.shots,1);
  assert.equal(drain(s).filter(e=>e.type==='shot').length,1);
  tick(s,.36);
  fire(s,.05,.9);assert.equal(s.combo,0);assert.equal(s.charge,0);
  assert.equal(s.lives,hard?1:3);
  const idle=createRun(hard,20261212);tick(idle,12);
  assert.equal(idle.status,'over');assert.equal(idle.lives,0);
  const snap=structuredClone(idle);tick(idle,1);
  assert.equal(fire(idle,.5,.3,ratio),null);assert.deepEqual(idle,snap);
}
console.log('PASS   首对双响、间隔、失手、无人操作结局及终局冻结（5 种宽高比 × 2 档）');
{
  const s = createRun(); const ink=dummy('ink',.5,.55),far=dummy('red',.8,ORIGIN.y-(ORIGIN.y-.55)*(.8-ORIGIN.x)/(.5-ORIGIN.x));
  s.targets=[far,ink];
  const e=tap(s,ink);
  assert.equal(e.ink,true);assert.equal(e.points,0);assert.equal(s.lives,2);assert.equal(far.hp,1);
  const near=dummy('red',.55,.46),outside=dummy('red',.9,.74),gold=dummy('gold',.6,.6),otherInk=dummy('ink',.47,.57),king=dummy('king',.52,.5);
  s.targets=[near,outside,otherInk,king,gold];s.cooldown=0;
  const chain=tap(s,gold);
  assert.equal(chain.ink,false);assert.equal(chain.multi,true);
  assert.equal(near.hp,0);assert.equal(outside.hp,1);assert.equal(king.hp,3);assert.equal(otherInk.hp,1);
  assert.equal(s.lives,2);assert.equal(s.combo,1);
}
console.log('PASS   墨灯拦截扣命、金灯范围、墨灯和灯王免疫溅射');
{
  const s=createRun();assert.equal(slow(s),false);
  for(let i=0;i<CHARGE;i++){
    s.targets=[dummy('red',.55,.53)];
    tap(s,s.targets[0]); tick(s,.32);
  }
  assert.equal(s.combo,CHARGE);assert.equal(slow(s),true);assert.equal(s.charge,0);
  assert.equal(slow(s),false);const t=s.time;
  tick(s,1);almost(s.slow,2);almost(s.time-t,.33);
  tick(s,2.1);almost(s.slow,0);almost(s.time-t,3*.33+.1);
}
console.log('PASS   五次连续单中蓄满，慢时持续 3 秒，无法重复消耗');
for(const risk of [true,false]){
  const s=createRun();s.lives=2;
  const boss=dummy('king',.64,.57);
  s.targets=[boss];s.queue=[];s.boss=true;
  for (let i=0;i<3;i++){
    s.cooldown=0;tap(s,boss);assert.equal(boss.hp,2-i);
    assert.equal(s.status,i===2?'choice':'play');
  }
  assert.equal(s.kings,1);const snap=structuredClone(s);tick(s,.5);
  assert.deepEqual(s,snap);
  s.combo=0;
  choose(s,risk);assert.equal(s.wave,2);assert.equal(s.status,'play');
  assert.equal(s.lives,risk?2:3);if(!risk)assert.equal(s.charge,CHARGE);
  const shot=tap(s,s.targets[0]);assert.equal(shot.points,risk?800:400);
  tick(s,.32);fire(s,.01,.92);assert.equal(s.status,risk?'over':'play');
}
{
  const s=createRun();
  const king=s.queue.find(spec=>spec.kind==='king');
  s.queue=[king];s.targets=[];
  tick(s,king.at+.05);
  assert.equal(s.targets[0].kind,'king');assert.equal(s.targets[0].hp,3);
  tick(s,4.25);
  assert.equal(s.status,'play');assert.equal(s.kings,0);assert.equal(s.wave,2);assert.equal(s.lives,2);
}
console.log('PASS   灯王三击、二择暂停、补命蓄力及双倍追赏失手机制，漏王无奖励');

// Three policies, all using unmodified generated targets, regular fire and cooldown.
// The non-blind policies know the exact current coordinates, without any human latency.
// These synthetic runs test feasibility and mechanical separation, NOT player win rates.
// Ideal chooses the earliest escaping lamp among safe taps and uses stored slow time at a boss.
// Blind uses a seeded random pointer in the same area on both tiers.
function play(hard,seed,policy,aspect,limit=4){
  const s=createRun(hard,seed);let next=.2,choiceCount=0,z=seed;
  const random=()=>((z=(Math.imul(z,1103515245)+12345)>>>0)/4294967296);
  while(s.status!=='over'&&s.wave<limit&&s.elapsed<180){
    if(s.status==='choice'){choiceCount++;choose(s,false);continue;}
    advance(s,1/40);
    drain(s);
    if(s.status!=='play')continue;
    if(s.elapsed<next||s.cooldown>0)continue;
    if(policy==='blind'){
      fire(s,.16+random()*.75,.1+random()*.78,aspect);
      next=s.elapsed+.32;
    }else{
      if(s.charge===CHARGE&&s.slow===0&&(s.boss||s.targets.filter(t=>t.kind!=='ink').length>=4))slow(s);
      const safe=s.targets.filter(a=>a.kind!=='ink'&&!trace(s,a.x,a.y,aspect).hits.some(t=>t.kind==='ink'));
      const first=safe.sort((a,b)=>a.y-b.y)[0];
      if(first)tap(s,first,aspect);
      next=s.elapsed+(policy==='expert'?(first ? .32 : .05):.59);
    }
  }
  return {reached:s.wave,clears:s.kings,score:s.score,lives:s.lives,t:s.elapsed,cause:s.reason,choiceCount};
}
function summarize(samples){
  const avg=k=>Math.round(samples.reduce((a,b)=>a+b[k],0)/samples.length*10)/10;
  return {avgScore:avg('score'),avgWave:avg('reached'),avgKings:avg('clears'),avgSeconds:avg('t'),passed3:samples.filter(s=>s.clears>=3).length,total:samples.length};
}
for(const hard of [false,true]){
  for(const policy of ['blind','steady','expert']){
    const samples=[];
    for(const ratio of [.55,1,1.8]) for(let seed=20261201;seed<=20261231;seed++)samples.push(play(hard,seed,policy,ratio));
    console.log(hard?'绝境':'常规',policy,JSON.stringify(summarize(samples)));
    if(policy==='expert')assert(samples.some(s=>s.choiceCount>=3&&s.clears>=3));
    if(policy==='blind')assert(samples.every(s=>s.clears<3));
  }
  console.log(hard?'绝境':'常规','手机比例 20261212',JSON.stringify(play(hard,20261212,'expert',phone,9)));
}
{
  const s=createRun(false,9);
  s.status='choice';choose(s,false);
  assert(s.extended);slow(s);assert.equal(s.slow,5);
  s.status='choice';choose(s,true);assert(!s.extended);assert.equal(s.slow,0);
  const red=dummy('red',.40,.61),ink=dummy('ink',.75,.26);
  s.targets=[red,ink];s.cooldown=0;
  tap(s,ink,1);assert.equal(red.hp,1);assert.equal(s.lives,0);
  const paths=[];
  for(let i=1;i<=6;i++){
    const r=createRun(false,87);
    while(r.wave<i){r.status='choice';choose(r,false);}
    tick(r,.7);
    paths.push(JSON.stringify(r.targets.map(t=>[t.x,t.y,t.kind])));
  }
  assert(new Set(paths).size>=4);
  console.log('PASS   满命补给五秒凝神、追赏取消加成、墨灯阻断、灯阵变化');
}
