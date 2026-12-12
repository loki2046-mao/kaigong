import {installCampMenu} from './camp-menu.mjs';
import {installStory} from './story-ui.mjs';
import {storyShot,storyState} from './camp-story.mjs';
import {installObjectives} from './objective-ui.mjs';
import {rewardUse,nextPurchase} from './camp-objectives.mjs';
import {prepareReport,advanceReport,backReport} from './report-pages.mjs';
import {awardHonors,restoreHonors} from './camp-honors.mjs';
import {renderDecree,showFinale} from './ceremony-ui.mjs?v=celebration2';
import {GOODS,migratePay,missionPay,questPay,starPay,loadout,account} from './camp-economy.mjs';
import {installCompanions} from './camp-companions.mjs';
import {outfitTier} from './camp-wardrobe.mjs?v=stage62';
import {activeEquipment,EQUIPMENT,migrateQuestTools} from './camp-equipment.mjs';
import {growth,discover,discoverCascade} from './camp-growth.mjs';
import {ARROWS,STAR_GOALS,unlockArrows,sceneTheme,rememberMilestone,trialSeed,trialReview} from './camp-experience.mjs';
import {experienceEvent} from './experience-stats.mjs';
import {atlasIcon,RELIC_RECTS} from './atlas-art.mjs?v=reward60';
import {chapterUnlocked,chapterScore,finishChapter} from './camp-challenge.mjs';
import {aimCue} from './aim-ui.mjs';
import {grantLoot,TRINKETS} from './camp-loot.mjs';
import {questHit,titlesFor,QUESTS,questAvailable} from './camp-rewards.mjs';
import {loadProfiles,persistProfiles,recordShot} from './camp-profile.mjs';
import {lanternFall,projectileFor} from './camp-effects.mjs';
import {createCamp,campBow,campTarget,campTargets,campJudge,settleCamp,nextMission,MISSIONS,TARGETS,CHAPTER_NAMES,introChoice,selectIntro,introCue,introArt,fieldOpen} from './camp-engine.mjs';
import {makeDraw,advanceDraw,zoneAt,flightTime} from './engine.mjs?v=camp-profile10';
import {drawScene} from './scene.mjs?v=atlas31';
import {paintCampTarget} from './camp-art.mjs?v=atlas31';
import {createSoundscape} from './audio.mjs?v=camp-profile10';
const nodes=new Map(),$=id=>nodes.get(id)||(nodes.set(id,document.getElementById(id)),nodes.get(id)),canvas=$('scene'),g=canvas.getContext('2d');let s=createCamp(),bow=campBow(s),draw=makeDraw(),result=null,age=0,settled=false,groundPlayed=false,resultPresented=false,holding=false,tap=false,paused=false,pointer=null,last=performance.now(),t=0;
// Keep layout reads out of the animation loop; resize notifications refresh the ratio.
let sceneScale=1,pointerBounds=null;
function measureScene(){if(!canvas.clientHeight)return;sceneScale=canvas.clientWidth*720/(canvas.clientHeight*1000);
 const dpr=Math.min(2,window.devicePixelRatio||1),width=Math.round(canvas.clientWidth*dpr),height=Math.round(canvas.clientHeight*dpr);
 if(width>0&&(canvas.width!==width||canvas.height!==height)){canvas.width=width;canvas.height=height;g.setTransform?.(width/1000,0,0,height/720,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";}
}
measureScene();
if(typeof ResizeObserver!=='undefined')new ResizeObserver(measureScene).observe(canvas);
else window.addEventListener('resize',measureScene);
window.addEventListener('resize',()=>{if(holding)cancel();});
function setText(id,value){const node=$(id);if(node.textContent!==String(value))node.textContent=value;}
function setStyle(id,key,value){const node=$(id);if(node.style[key]!==value)node.style[key]=value;}
function setAttr(id,key,value){const node=$(id);value=String(value);if(node.getAttribute(key)!==value)node.setAttribute(key,value);}
function setData(node,key,value){if(node.dataset[key]!==value)node.dataset[key]=value;}
function targetHint(){
 return introCue(bow,draw,null)||TARGETS[campTarget(s)].hint;
}
function fieldMessage(cue,open){
 if(!settled&&result?.pierceDelay&&age>=result.impact.flight)return '穿过第一坛！';
 if(result)return settled?(introCue(bow,draw,result)||(result.hit?result.kind==='perfect'?'神射！':'命中':result.blocked?'旗帘挡箭':result.bodyHit?'碰到灯身了':'再试一次')):'';
 if(!holding&&performance.now()<stowUntil)return '已收弓 · 不计失误';
 if(!holding&&performance.now()<retryUntil)return retryHint;
 if(!bow.intro)return holding?cue.label:trial?.finished?'试射结束':trial?'三分钟 · 练习箭 · 暂停不计时':s.precision?'小靶挑战':'';
 if(bow.rhythm)return bow.kind==='rope'?(open?'灯亮 · 取绳结':'灯暗 · 等一等'):(open?'营门已开':'门将挡住 · 等一等');
 if(holding)return cue.label;
 if(s.mission===1)return s.phase?'还有一坛':s.clever?'小坛难中，三坛连碎':'青区破一坛，金芯穿两坛';
 if(s.mission===4)return !s.phase?(s.clever?'绳结更小，灯落坛碎':'先破坛，再摘灯，最后取靶'):bow.kind==='rope'?'取下灯笼':'最后一靶';
 return s.mission===0?(tap?'青区再点 · 金芯神射':'青区松手 · 金芯神射'):'先断门闩，留意门后的靶';
}
function fieldControls(){
 const labels=introChoice(s);
 const route=MISSIONS[s.mission].targets[0]==='flag';
 const risk=labels?s.clever===true:route?!s.routeOpen:!!s.precision;
 const show=labels||(!bow.intro&&(route?s.phase===0:s.mission%5===4));
 $('route-choice').hidden=!!trial||!show||s.awaitingNext;
 $('route-safe').textContent=labels?.[0]||(route?'先断绳 · 稳妥开旗':'稳妥大靶');
 $('route-risk').textContent=labels?.[1]||(route?'直接穿旗 · 省一箭':'挑战小靶 · 争星');
 $('route-risk').setAttribute('aria-pressed',String(risk));
 $('route-safe').setAttribute('aria-pressed',String(!risk));
 setData(document.body,'lesson',bow.intro?String(s.mission+1):'');
 $('first-precision').hidden=!(bow.intro&&s.mission===4&&!s.awaitingNext);
 $('first-precision').setAttribute('aria-pressed',String(!!s.precision));
 $('first-precision').textContent=s.precision?'小靶挑战 · 已开':'小靶挑战 · 已关';
}
function showQuickReward(item,pay){
 if(!item)return;
 const toast=$('loot-toast');
 toast.textContent=item.name+' · 军饷 +'+pay+' 文';
 toast.hidden=false;
 toastUntil=performance.now()+3000;
}

let helpSeen=false,toastUntil=0,stowUntil=0,retryUntil=0,retryHint='';const trialRecords={records:{},seen:[]};
let refreshObjective=()=>{};
const profileBook=loadProfiles(localStorage),profile=profileBook.slots[profileBook.active];
// Save only settled progress. A refresh resumes the next unsolved step.
try{const saved=profile.progress;if(saved&&Number.isInteger(saved.mission)&&saved.mission>=0&&saved.mission<MISSIONS.length&&Number.isInteger(saved.phase)&&saved.phase>=0&&saved.phase<campTargets(saved).length&&['shots','misses','hits'].every(k=>Number.isInteger(saved[k])&&saved[k]>=0)){s={...createCamp(),mission:saved.mission,phase:saved.phase,clever:saved.clever===true&&(saved.mission===1||saved.mission===4),routeOpen:!!saved.routeOpen,precision:!!saved.precision,shots:saved.shots,misses:saved.misses,hits:saved.hits,complete:saved.complete===true&&saved.mission===MISSIONS.length-1,awaitingNext:false};if(saved.complete&&saved.mission===49){s.mission=50;s.phase=0;s.complete=false;}if(saved.complete&&saved.mission===24){s.mission=25;s.phase=0;}bow=campBow(s);}}catch{}
let replay=null;
const query=typeof location!=='undefined'?new URLSearchParams(location.search):new URLSearchParams();
let trial=query.get('mode')==='trial'?{seed:trialSeed(query.get('seed')),remaining:180,shots:0,hits:0,perfect:0,score:0,streak:0,bestStreak:0,finished:false}:null;
if(trial){s={...createCamp(),trialSeed:trial.seed};bow=campBow(s);}
experienceEvent('ready');

const requested=typeof location!=='undefined'?new URLSearchParams(location.search).get('chapter'):null;
if(!trial&&requested!==null&&chapterUnlocked(profile,Number(requested))){const chapter=Number(requested);replay=profile.replay?.chapter===chapter?profile.replay:{chapter,id:'challenge-'+Date.now(),records:{},progress:{...createCamp(),mission:chapter*5}};profile.replay=replay;s={...replay.progress};bow=campBow(s);}
function chapterReceipt(){const c=Math.floor(s.mission/5),id=replay?replay.id:`main-${profile.runs?.length||0}-${c}`,score=finishChapter(profile,c,replay?replay.records:profile.records,id);if(!score)return;awardHonors(profile,c);renderDecree($('chapter-decree'),profile,c);const starBonus=starPay(profile,c,score.stars);if(starBonus)$('pay-receipt').textContent=$('pay-receipt').textContent.replace(/ · 结余 .*$/,'')+' · 三星赏赐 +'+starBonus+'文 · 结余 '+account(profile).balance+'文';$('chapter-result').hidden=false;$('chapter-result-title').textContent=CHAPTER_NAMES[c]+' · 本回结算';$('chapter-result-score').textContent=`${'★'.repeat(score.stars)}${'☆'.repeat(3-score.stars)} · ${score.shots} 箭 · 命中率 ${score.accuracy}% · 神射 ${score.perfect} 次`;$('chapter-result-best').textContent=score.previous?`此前最佳：${score.previous.stars} 星 / ${score.previous.accuracy}% / 神射 ${score.previous.perfect} 次${score.improved?' · 刷新纪录！':' · 最佳纪录已保留'}`:'首次留下本回成绩';$('challenge-retry').hidden=false;const memory=rememberMilestone(profile,s.mission);$('memory-line').hidden=false;const known=memory||profile.memories?.[c];$('memory-line').textContent=known?known.npc+'：'+known.text+'〔收到 '+(TRINKETS.find(i=>i.id===known.gift)?.name||'纪念品')+'〕':'';$('record-review').textContent=(replay?replay.records:profile.records)[s.mission]?.review||'';saveProgress();experienceEvent('chapter');}
function startRetry(){experienceEvent('retry');const c=Math.floor(s.mission/5);replay={chapter:c,id:'challenge-'+Date.now(),records:{},progress:{...createCamp(),mission:c*5}};profile.replay=replay;s={...replay.progress};paused=false;$('chapter-result').hidden=true;$('next').hidden=true;$('restart').hidden=true;$('aim').hidden=false;ready();saveProgress();}
$('challenge-retry').onclick=startRetry;
$('challenge-return').onclick=()=>{$('result-dialog').close();cancel();replay=null;delete profile.replay;s={...profile.progress};$('chapter-result').hidden=true;$('next').hidden=true;$('aim').hidden=false;paused=false;ready();if(s.complete)showEnding();saveProgress();};
$('replay-exit').onclick=()=>{saveProgress();$('challenge-return').onclick();};
function saveProgress(){if(trial)return true;try{const next={...s};if(next.awaitingNext&&next.mission<MISSIONS.length-1){nextMission(next);}else if(next.awaitingNext)next.complete=true;next.awaitingNext=false;if(replay){if(s.awaitingNext&&s.mission===replay.chapter*5+4){Object.assign(next,s,{awaitingNext:true,complete:false});}replay.progress=next;profile.replay=replay;}else profile.progress=next;const latest=loadProfiles(localStorage),current=latest.slots[profileBook.active];latest.slots[profileBook.active]={...profile,name:current?.name||profile.name,character:current?.character||profile.character};latest.slots[profileBook.active].savedAt=Date.now();persistProfiles(localStorage,latest);refreshObjective();return true;}catch{$('stats').textContent='进度保存失败，请在人物档案下载备份。';return false;}}
function showEnding(){$('aim').hidden=true;$('next').hidden=true;$('title').textContent='凯旋归营 · 云麾将军';$('story').textContent=MISSIONS.at(-1).win;$('receipt').textContent='十二回六十关主线完成 · 可重挑战补星，继续收藏与委托';$('task').textContent='所获官阶与藏品均已保留。';$('restart').hidden=false;$('report-open').hidden=false;$('report-open').textContent='重看凯旋战报';restoreHonors(profile);saveProgress();openFinale();}
let character='female',muted=false;try{character=JSON.parse(localStorage.getItem('kg-character'))==='male'?'male':'female';muted=JSON.parse(localStorage.getItem('kg-v3-muted'))??false;}catch{}
character=profile.character||character;
const band=createSoundscape(()=>muted);
let questIndex=Math.max(0,QUESTS.findIndex(q=>!profile.quests?.[q.id]?.claimed));
function showReward(item,heading='关卡奖励'){if(!item)return;$('report-open').hidden=false;$('reward-card').hidden=false;$('reward-name').textContent=heading+' · '+item.name;$('reward-description').textContent=item.story;const use=rewardUse(item),rewardLink=$('reward-card').querySelector('a');rewardLink.textContent=use.action+' →';rewardLink.href=use.href;let purpose=$('reward-card').querySelector('.reward-purpose');if(!purpose){purpose=document.createElement('p');purpose.className='reward-purpose';rewardLink.before(purpose);}purpose.textContent=use.text;const i=TRINKETS.indexOf(item);atlasIcon($('reward-icon'),item.art||'art/relics-v1.webp',item.rect||RELIC_RECTS[i],item.name);$('loot-toast').textContent='收入行囊 · '+item.name;$('loot-toast').hidden=false;toastUntil=performance.now()+3500;if(!result){$('detail-dialog').close();openResult();}}
function updateQuest(preferred=false){const ready=QUESTS.findIndex(q=>questAvailable(profile,q)&&profile.quests?.[q.id]?.count>=q.goal&&!profile.quests[q.id].claimed);if(ready>=0&&!preferred)questIndex=ready;if(!preferred&&(!questAvailable(profile,QUESTS[questIndex])||profile.quests?.[QUESTS[questIndex].id]?.claimed)){const next=QUESTS.findIndex(q=>questAvailable(profile,q)&&!profile.quests?.[q.id]);if(next>=0)questIndex=next;}const q=QUESTS[questIndex],state=profile.quests?.[q.id];$('npc-name').textContent=q.npc+' · '+q.title;$('npc-story').textContent=state?.claimed?'这份人情我记下了。称号已经交给你，继续练弓吧。':state?.count>=q.goal?'办得漂亮！来，把谢礼带上。':q.story+(q.gift?' 完成必得：'+TRINKETS.find(i=>i.id===q.gift).name:'');$('npc-action').textContent=state?.claimed?'已领取谢礼':!state?'接下委托':state.count>=q.goal?'领取谢礼':'委托进行中';const active=QUESTS.filter(q=>profile.quests?.[q.id]&&!profile.quests[q.id].claimed);const claimable=active.filter(q=>profile.quests[q.id].count>=q.goal);$('npc-summary').textContent=claimable.length?`委托完成 · ${claimable.length} 份谢礼待领取`:active.length?`委托 ${active.length} · ${active.map(q=>profile.quests[q.id].count+'/'+q.goal).join(' ｜ ')}`:'新委托 · NPC 有事找你';$('npc-action').disabled=!!state&&(state.claimed||state.count<q.goal);$('quest-track').textContent=QUESTS.filter(q=>profile.quests?.[q.id]&&!profile.quests[q.id].claimed).map(q=>`${q.npc}：${q.title} ${profile.quests[q.id].count}/${q.goal}${profile.quests[q.id].count>=q.goal?' · 可领取':''}`).join(' ｜ ')||'营中委托：与场景下方的 NPC 对话即可接取';}
$('npc-other').onclick=()=>{for(let n=1;n<=QUESTS.length;n++){const i=(questIndex+n)%QUESTS.length;if(questAvailable(profile,QUESTS[i])&&!profile.quests?.[QUESTS[i].id]?.claimed){questIndex=i;break;}}updateQuest();};
$('npc-action').onclick=()=>{const q=QUESTS[questIndex];profile.quests??={};const state=profile.quests[q.id];if(!questAvailable(profile,q))return;if(!state){profile.quests[q.id]={count:0,claimed:false};$('receipt').textContent=`已接下${q.npc}的「${q.title}」，目标已加入追踪。`;}else if(state.count>=q.goal&&!state.claimed){state.claimed=true;questPay(profile,q.id);profile.loot??={};if(q.gift)profile.loot[q.gift]=(profile.loot[q.gift]||0)+1;const item=q.gift?TRINKETS.find(i=>i.id===q.gift):grantLoot(profile,'quest-'+q.id);showReward(item,q.npc+'的委托谢礼');const follow=QUESTS.findIndex(next=>next.requires===q.id);if(follow>=0)questIndex=follow;$('receipt').textContent=`${q.npc}的委托完成！军饷 +60文，获得称号「${q.reward}」。`;}saveProgress();updateQuest();};
function openFinale(){return showFinale(profile,{active:()=>!muted&&band.info().state==='running',toggle:()=>{muted=band.info().state==='running'?!muted:false;if(!muted)band.ensure();band.mute();soundLabel();}});}
function soundLabel(){$('sound').textContent=muted?'开启声音':'声音已开';$('sound').setAttribute('aria-pressed',String(!muted));}soundLabel();
$('sound').onclick=()=>{muted=!muted;if(!muted)band.ensure();band.mute();soundLabel();};
function layout(){refreshArrowOptions();const m=MISSIONS[s.mission];document.body.dataset.theme=sceneTheme(s.mission);$('star-goals').textContent='本回三星：'+STAR_GOALS[Math.floor(s.mission/5)].join(' · ');$('arrow-note').textContent=ARROWS[s.arrow||'standard'].note+(s.tool?' · '+EQUIPMENT[s.tool].note:trial||replay?' · 本模式不使用藏品加成':'');if(Object.keys(s.loadout||{}).length)$('arrow-note').textContent+=' · '+GOODS.filter(g=>s.loadout[g.id]).map(g=>g.name+s.loadout[g.id]+'阶').join('、');document.querySelector('.heading h1').textContent=CHAPTER_NAMES[Math.floor(s.mission/5)];document.querySelector('.heading p').textContent=`军营历练 · 第 ${Math.floor(s.mission/5)+1} 回 / 十二回`;$('progress').textContent=`${s.mission+1} / ${MISSIONS.length}`;$('stage').textContent=`${replay?'重挑战 · ':''}${profile.name}${profile.equipped&&titlesFor(profile).includes(profile.equipped)?'〔'+profile.equipped+'〕':''} · ${CHAPTER_NAMES[Math.floor(s.mission/5)]} · 第 ${s.mission%5+1} 关`;$('title').textContent=m.title;$('story').textContent=trial&&s.mission===1?'试射 · 击碎空坛。':m.story;$('task').textContent=targetHint()+(profile.keepsake?' · 营地陈设：'+(TRINKETS.find(i=>i.id===profile.keepsake)?.name||''):'');if(s.tool==='relic-3-7')$('task').textContent+=' · 行动顺序：'+campTargets(s).map(k=>TARGETS[k].name).join(' → ');canvas.setAttribute('aria-label',`${m.title}：${targetHint()}`);$('steps').innerHTML=campTargets(s).map((kind,i)=>`<span class="${i<s.phase?'done':i===s.phase?'current':''}">${i<s.phase?'✓ ':''}${TARGETS[kind].name}</span>`).join('');$('stats').textContent=`已中 ${s.hits} 箭 · 失手 ${s.misses} 次 · 不影响六十关进度`;if(trial){document.querySelector('.heading h1').textContent='三分钟试射';document.querySelector('.heading p').textContent='同题 '+trial.seed;$('title').textContent='风起校场 · '+m.title;$('npc-invite').hidden=true;$('save-open').hidden=true;$('route-choice').hidden=true;}}
function refreshArrowOptions(){$('arrow-select').replaceChildren();for(const key of unlockArrows(profile)){const option=document.createElement('option');option.value=key;option.textContent=ARROWS[key].name;$('arrow-select').append(option);}$('arrow-select').value=profile.arrow||'standard';$('arrow-select').disabled=!!trial;}
$('first-precision').onclick=()=>{
 if(s.mission!==4||trial||result||holding||s.awaitingNext)return;
 s.precision=!s.precision;ready();saveProgress();
};
$('arrow-select').onchange=()=>{if(result||holding)return;profile.arrow=$('arrow-select').value;saveProgress();ready();};
for(const [id,risk] of [['route-safe',false],['route-risk',true]])$(id).onclick=()=>{if(result||holding||trial||s.awaitingNext)return;if(selectIntro(s,risk)){ready();saveProgress();return;}if(MISSIONS[s.mission].targets[0]==='flag'){s.routeOpen=!risk;s.phase=0;s.precision=false;}else s.precision=risk;ready();};

function ready(){retryUntil=stowUntil=0;$("result-dialog").close();$('chapter-decree').hidden=true;$('memory-line').hidden=true;$('record-review').textContent='';$('share-status').textContent='';$('pay-receipt').textContent='';s.competitive=!!replay;s.loadout=loadout(profile,!!trial||!!replay);s.tool=activeEquipment(profile,!!trial||!!replay);s.arrow=trial?'standard':unlockArrows(profile).includes(profile.arrow)?profile.arrow:'standard';$('report-open').hidden=true;$('replay-exit').hidden=!replay;bow=campBow(s);draw=makeDraw();result=null;age=0;settled=false;groundPlayed=false;resultPresented=false;holding=false;$('reward-card').hidden=true;$('chapter-result').hidden=true;updateQuest();$('draw').disabled=false;$('route-safe').disabled=$('route-risk').disabled=false;$('draw').textContent=tap?'轻点拉弓':'按住拉弓';fieldControls();$('receipt').textContent=targetHint();layout();}
function cancel(){holding=false;pointer=null;pointerBounds=null;band.stopPull();if(!result&&!s.awaitingNext&&!s.complete){draw={...makeDraw(),elapsed:draw.elapsed};$('draw').textContent=tap?'轻点拉弓':'按住拉弓';}}
function hold(){if(document.querySelector('dialog[open]')||trial?.finished||paused||result||s.awaitingNext||s.complete)return;band.ensure();holding=true;stowUntil=retryUntil=0;experienceEvent('first_input');if(!helpSeen){helpSeen=true;try{localStorage.setItem('kg-aim-help-seen','1');}catch{}}band.beginPull();$('draw').textContent=tap?'再点出箭':'松手出箭';setData(document.body,'playState','drawing');}
function release(){if(!holding)return;holding=false;band.stopPull();result=campJudge(s,draw.power,draw,bow);age=0;settled=false;groundPlayed=false;band.event('release',0,{power:draw.power});$('draw').disabled=true;$('draw').textContent='看箭落点…';$('route-safe').disabled=$('route-risk').disabled=true;$('receipt').textContent='箭在途中…';}
// Suppress iOS/Android long-press selection only on the bow control.
for(const type of ['contextmenu','selectstart','dragstart'])$('draw').addEventListener(type,e=>e.preventDefault());
$('draw').onpointerdown=e=>{if(e.button!==0||e.isPrimary===false||pointer!==null)return;e.preventDefault();pointer=e.pointerId;pointerBounds=$('draw').getBoundingClientRect();$('draw').setPointerCapture(pointer);if(tap&&holding)release();else hold();};
function stowOutside(e){
 const r=pointerBounds;
 if(!holding||!r)return false;
 if(e.clientX<r.left-10||e.clientX>r.right+10||e.clientY<r.top-12||e.clientY>r.bottom+12){
   cancel();stowUntil=performance.now()+1200;$('receipt').textContent='已收弓，这次不算失手。';return true;
 }
 return false;
}
$('draw').onpointermove=e=>{if(pointer===e.pointerId)stowOutside(e);};
$('draw').onpointerup=e=>{if(pointer!==e.pointerId||stowOutside(e))return;pointer=null;pointerBounds=null;if(!tap)release();};$('draw').onpointercancel=e=>{if(pointer===e.pointerId)cancel();};$('draw').onlostpointercapture=e=>{if(pointer===e.pointerId)cancel();};
$('cancel').onclick=()=>{cancel();if(!result){stowUntil=performance.now()+1200;$('receipt').textContent='已收弓，重新找准力道。';}};$('tap').onclick=()=>{cancel();tap=!tap;$('tap').setAttribute('aria-pressed',String(tap));$('tap').textContent=tap?'切换按住操作':'切换轻点操作';$('draw').textContent=tap?'轻点拉弓':'按住拉弓';};
window.addEventListener('keydown',e=>{if(e.code==='Escape'){cancel();return;}if(e.target.closest('input,select,textarea')||e.code!=='Space'||e.target.closest('button')&&e.target!==$('draw'))return;e.preventDefault();if(!e.repeat){if(tap&&holding)release();else hold();}});window.addEventListener('keyup',e=>{if(e.code==='Space'){e.preventDefault();if(!tap)release();}});
function pause(){if(s.complete)return;cancel();paused=true;$('pause').hidden=false;band.update({state:'paused'});}window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});$('resume').onclick=()=>{paused=false;$('pause').hidden=true;last=performance.now();};
$('next').onclick=()=>{$('result-dialog').close();if(trial){if(trial.finished){location.href='trial.html';return;}s.mission=(s.mission+1)%MISSIONS.length;s.phase=0;s.awaitingNext=false;$('next').hidden=true;ready();return;}s.precision=false;s.routeOpen=false;if(replay&&s.awaitingNext&&s.mission===replay.chapter*5+4){$('challenge-return').onclick();return;}if(!nextMission(s))return;$('next').hidden=true;if(s.complete){saveProgress();showEnding();band.event('clear');}else{$('aim').hidden=false;ready();}};
$('save-open').onclick=()=>{cancel();paused=true;band.update({state:'paused'});$('pause').hidden=true;$('save-panel').hidden=false;const book=loadProfiles(localStorage);$('save-slots').replaceChildren();book.slots.forEach((slot,i)=>{const row=document.createElement('p');row.textContent=`档案 ${i+1}${i===profileBook.active?' · 当前':''}：${slot?slot.name+' · 第 '+((slot.progress?.mission||0)+1)+' 关':'空档案'}`;$('save-slots').append(row);if(!slot){const copy=document.createElement('button');copy.textContent=`另存到空档案 ${i+1}`;copy.onclick=()=>{if(!saveProgress())return;const latest=loadProfiles(localStorage);if(latest.slots[i]){$('save-status').textContent='这个档案已经有进度，请重新打开存档窗口。';return;}latest.slots[i]=JSON.parse(JSON.stringify(latest.slots[profileBook.active]));latest.slots[i].name=profile.name+'·副本';try{persistProfiles(localStorage,latest);copy.disabled=true;$('save-status').textContent=`已另存到档案 ${i+1}，当前仍使用档案 ${profileBook.active+1}。`;}catch{$('save-status').textContent='另存失败，请下载备份。';}};$('save-slots').append(copy);}});$('save-status').textContent=`当前：第 ${s.mission+1} 关 · 第 ${s.phase+1} 个目标`;};
$('save-now').onclick=()=>{$('save-status').textContent=saveProgress()?`已保存到档案 ${profileBook.active+1} · ${profile.name} · ${new Date().toLocaleTimeString()}`:'保存失败，请下载档案备份。';};
$('save-close').onclick=()=>{$('save-panel').hidden=true;$('pause').hidden=true;paused=false;last=performance.now();};
$('restart').onclick=()=>{cancel();profile.runs=[...(profile.runs||[]),{finished:Date.now(),records:profile.records,progress:{...s}}];profile.records={};s=createCamp();saveProgress();paused=false;$('pause').hidden=true;$('restart').hidden=true;$('aim').hidden=false;ready();};
function loop(now){if(now-last<1000/60-.5){requestAnimationFrame(loop);return;}if(document.hidden||paused||document.querySelector('dialog[open]')){band.update({state:!document.hidden&&document.getElementById('finale-dialog')?.open?'finale':'paused'});last=now;requestAnimationFrame(loop);return;}const elapsed=Math.max(0,(now-last)/1000),dt=Math.min(.05,elapsed);last=now;if(now>toastUntil)$('loot-toast').hidden=true;if(trial&&!trial.finished){trial.remaining=Math.max(0,trial.remaining-elapsed);setText('progress',Math.ceil(trial.remaining)+' 秒 · '+trial.score+' 分');if(trial.remaining===0&&!result)finishTrial();}if(!paused&&!s.complete&&!trial?.finished){t+=dt;if(result){age+=dt;
 if(result.pierceDelay&&!groundPlayed&&age>=result.impact.flight){
   groundPlayed=true;
   band.event('jar',0,{distance:bow.distance});
 }
 if(!settled&&age>=result.impact.flight+result.pierceDelay){settled=true;if(!trial&&!replay)profile.lastArrow={hit:result.hit,perfect:result.kind==='perfect',blocked:result.blocked,kind:result.kind};const previousRank=growth(profile).level;settleCamp(s,result);recordShot(trial?trialRecords:replay||profile,s,result,bow.kind,MISSIONS[s.mission],bow);if(!trial){questHit(profile,result,bow.kind,bow.mounted);storyShot(profile,result,bow.kind);}if(result.hit)experienceEvent('first_hit');if(s.awaitingNext&&s.mission===2)experienceEvent('first_three');if(trial){trial.shots++;if(result.hit){trial.hits++;trial.streak++;trial.bestStreak=Math.max(trial.bestStreak,trial.streak);if(result.kind==='perfect')trial.perfect++;trial.score+=(result.kind==='perfect'?250:100)+Math.min(5,trial.streak-1)*25;}else trial.streak=0;}if(!trial&&s.awaitingNext){const eventId=`${replay?replay.id:'run-'+(profile.runs?.length||0)}-mission-${s.mission}`;const pay=missionPay(profile,s.mission,eventId);const item=grantLoot(profile,eventId);if(s.mission<4)showQuickReward(item,pay.amount);else showReward(item);$('pay-receipt').textContent=pay.amount?'本关军饷 +'+pay.amount+'文'+(pay.bonus?' · 含通章赏赐':'')+' · 结余 '+account(profile).balance+'文':'';}if(!trial&&s.awaitingNext&&s.mission%5===4)chapterReceipt();if(!trial&&(!replay||result.brokenJars===3)){
 const discoveries=replay?discoverCascade(profile,result):discover(profile,result,bow),rank=growth(profile);const notices=discoveries.map(d=>d.name+' · 获赠'+TRINKETS.find(i=>i.id===d.gift).name);if(rank.level>previousRank)notices.push('晋升 · '+rank.name);if(notices.length){$('loot-toast').textContent=[s.awaitingNext?$('loot-toast').textContent:'',...notices].filter(Boolean).join('\n');$('loot-toast').hidden=false;toastUntil=performance.now()+6500;}}saveProgress();updateQuest();$('steps').innerHTML=campTargets(s).map((kind,i)=>`<span class="${s.awaitingNext||i<s.phase?'done':i===s.phase?'current':''}">${s.awaitingNext||i<s.phase?'✓ ':''}${TARGETS[kind].name}</span>`).join('');band.event(result.hit?['disc','gate','flag'].includes(bow.kind)?result.kind:['latch','flagcord'].includes(bow.kind)?'rope':bow.kind:result.blocked?'shield':result.kind,0,{distance:bow.distance});$('receipt').textContent=introCue(bow,draw,result)||(result.hit?({flagcord:'帘绳断了，旗帘收起，下一箭直取靶心！',latch:'门闩绳断了，营门正在升起！',gate:'穿过营门，正中后靶！',flag:'抓住空隙，穿旗中靶！',jar:'坛碎了！这一箭干净利落。',rope:'绳结断了，灯落下来了！',shield:'外盾已破，下一箭取靶心。',disc:result.kind==='perfect'?'神射！正中靶心。':'中了！手越来越稳了。'})[bow.kind]:result.blocked?'旗帘挡住了箭。等到箭时能穿过，再松手。':result.bodyHit?'碰到灯身了。下一箭多拉一点，瞄上方绳结。':result.kind==='short'?'箭低了，下一箭再多拉一点。':'箭高了，下一箭早点松手。');if(s.awaitingNext&&!trial)$('receipt').textContent+=' '+$('pay-receipt').textContent;$('stats').textContent=`已中 ${s.hits} 箭 · 失手 ${s.misses} 次`;}
 if(settled&&result.hit&&bow.kind==='rope'&&!groundPlayed&&lanternFall(result.impact.y,age-result.impact.flight).landed){groundPlayed=true;band.event('lantern_land');if(result.brokenJars)band.event('jar',0,{distance:bow.distance});$('receipt').textContent='绳断，灯落地！这次射对了位置。';}const recovery=result.brokenJars>1||result.brokenJars&&bow.kind==='rope' ? .88 : result.hit&&bow.kind==='rope'?Math.max(.35,lanternFall(result.impact.y,0).duration+.2):result.hit&&['latch','flagcord'].includes(bow.kind)?.65:.35;if(trial&&trial.remaining===0&&settled&&!trial.finished){finishTrial();}if(!trial?.finished&&settled&&!resultPresented&&age>result.impact.flight+recovery){if(s.awaitingNext){resultPresented=true;$('aim').hidden=false;$('next').hidden=false;$('next').textContent=replay&&s.mission%5===4?'回到主线 →':s.mission===MISSIONS.length-1?'完成历练':s.mission%5===4?'进入下一回 →':'下一件差事 →';if(!trial&&s.mission%5===4&&$('chapter-result').hidden)chapterReceipt();$('story').textContent=MISSIONS[s.mission].win;const item=TRINKETS.find(i=>i.id===profile.lastLoot);if(item&&!trial)$('receipt').textContent='已收好 · '+item.name;if(!trial&&s.mission%5===4)openResult();if(trial||s.mission<4){$('next').onclick();}else{$('record-review').textContent=(replay?replay.records:profile.records)[s.mission]?.review||'';}}else{const message=$('receipt').textContent;
 const resume=!result.hit&&bow.rhythm?draw.elapsed+age:0;
 const hint=!result.hit&&bow.intro?introCue(bow,draw,result):'';
 ready();if(resume)draw.elapsed=resume;
 if(hint){retryHint=hint;retryUntil=now+1700;}
 $('receipt').textContent=message;}}}else{advanceDraw(draw,bow,dt,holding);if(holding&&!bow.rhythm&&draw.power>=100)release();}}
 if(typeof updateCompanions==='function')updateCompanions();const z=zoneAt(bow,draw),open=fieldOpen(bow,draw,flightTime(bow));if(bow.kind==='flag'&&!result)setText('receipt',open?'到箭时：旗开，可穿过。':'到箭时：旗合，会挡箭；可先收弓。');setData(document.body,'playState',holding?'drawing':result?'result':'idle');const cue=aimCue(draw.power,z,{holding,open,inFlight:!!result,tap});if(bow.rhythm&&!result){
   if(!holding)cue.label=bow.kind==='rope'?'看灯色 · 按住可等':'看营门 · 按住可等';
   else if(!open||cue.state==='over')cue.label='按住等下一轮';
   else if(cue.state==='drawing'&&draw.returning)cue.label='按住等指针回来';
   if(tap)cue.label=cue.label.replace('按住','');
   cue.detail=targetHint();
 }
 setText('field-cue',fieldMessage(cue,open));setData($('aim'),'state',cue.state);setText('aim-cue',cue.label);setText('aim-detail',cue.detail);setStyle('power-fill','width',Math.max(0,Math.min(100,draw.power))+'%');setStyle('zone','opacity',open?'1':'.25');setStyle('gold','opacity',open?'1':'.25');setStyle('zone','left',z.min+'%');setStyle('zone','width',(z.max-z.min)+'%');setStyle('gold','left',z.perfectMin+'%');setStyle('gold','width',(z.perfectMax-z.perfectMin)+'%');setStyle('needle','left',Math.min(100,draw.power)+'%');setText('power',Math.round(draw.power)+'%');setAttr('meter','aria-valuenow',Math.round(draw.power));setAttr('meter','aria-valuetext',`${Math.round(draw.power)}% · ${cue.label}`);band.update({state:document.getElementById('finale-dialog')?.open&&!document.hidden?'finale':paused||s.complete||trial?.finished?'paused':'play',holding,power:draw.power,bow,aimZone:z});drawScene(g,{fitWorld:true,hideChatter:true,practiceGuide:!trial&&!replay&&(profile.practiceGuide||s.tool==='relic-5-2'),storyDecoration:storyState(profile).stage==='complete'?storyState(profile).choice:null,decoration:profile.keepsake,theme:sceneTheme(s.mission),campMemories:Object.keys(profile.memories||{}).length,holding,character,outfitTier:outfitTier(profile,s.mission),bow,draw,power:draw.power,t,outcome:result?.kind||null,shot:result?.impact,age,shapeScale:sceneScale,projectileMode:result?.blocked?'fall':projectileFor(bow.kind,!!result?.hit),obstacleHit:!!result?.bodyHit||!!result?.blocked,paintTarget:paintCampTarget(bow.kind,result?.bodyHit,result?.impact.y??bow.targetY,{open:fieldOpen(bow,draw,result?Math.min(age,result.impact.flight):0),...introArt(bow,draw,result,age)}),heckle:null});requestAnimationFrame(loop);}
migrateQuestTools(profile);migratePay(profile);restoreHonors(profile);saveProgress();
ready();if(replay&&s.awaitingNext){$('aim').hidden=false;$('next').hidden=false;setText('next','回到主线 →');chapterReceipt();}else if(s.complete)showEnding();requestAnimationFrame(loop);

// First arrow teaches directly in the field; detailed help stays optional.

function openResult(){$('record-review').textContent=trial?trialReview(trial):(replay?replay.records:profile.records)[s.mission]?.review||'';if($('chapter-result').hidden)$('memory-line').hidden=true;const dialog=$('result-dialog');$('result-next').hidden=$('next').hidden;$('result-next').textContent=$('next').textContent;$('result-heading').textContent=$('chapter-result').hidden?'此行所得':'制书 · 本回封赏';$('pay-receipt').hidden=!!trial;document.querySelector('.armory-link').hidden=!!trial;if(!$('pay-receipt').textContent)$('pay-receipt').textContent='军饷结余 '+account(profile).balance+'文';prepareReport();if(!dialog.open){band.update({state:'paused'});dialog.showModal();}}
$('result-next').onclick=()=>{if(!advanceReport())$('next').click();};
$('result-close').onclick=()=>$('result-dialog').close();$('result-stay').onclick=()=>{if(!backReport())$('result-dialog').close();};$('report-open').onclick=()=>s.complete&&!replay?openFinale():openResult();
// Each supplementary panel uses the same native modal and returns to its original slot.
let activeDetail=null,detailSlot=null;
for(const id of ['npc-invite','mission-details','aim-help']){const detail=$(id);detail.addEventListener('toggle',()=>{if(!detail.open||activeDetail)return;cancel();detailSlot=document.createElement('div');detailSlot.setAttribute('aria-hidden','true');detailSlot.style.cssText='flex:none;height:'+Math.ceil(detail.querySelector('summary').getBoundingClientRect().height+2)+'px';detail.before(detailSlot);activeDetail=detail;$('detail-body').append(detail);band.update({state:'paused'});$('detail-dialog').showModal();});}
function restoreDetail(){if(!activeDetail)return;activeDetail.open=false;detailSlot.replaceWith(activeDetail);activeDetail=null;detailSlot=null;}
$('detail-close').onclick=()=>$('detail-dialog').close();$('detail-dialog').addEventListener('close',restoreDetail);

function finishTrial(){if(!trial||trial.finished)return;trial.finished=true;cancel();$('next').hidden=false;$('next').textContent='回到试射榜 →';$('aim').hidden=true;$('reward-card').hidden=true;$('chapter-result').hidden=true;$('memory-line').hidden=true;$('record-review').textContent=trialReview(trial);$('result-heading').textContent=trial.score+' 分 · '+trial.hits+'/'+trial.shots+' 箭';$('share-status').textContent='同题 '+trial.seed+' · 最长连中 '+trial.bestStreak+' 箭';profile.trials??={};const best=profile.trials[trial.seed];if(!best||trial.score>best.score)profile.trials[trial.seed]={score:trial.score,hits:trial.hits,shots:trial.shots,perfect:trial.perfect,bestStreak:trial.bestStreak,at:Date.now()};const latest=loadProfiles(localStorage);latest.slots[latest.active].trials=profile.trials;persistProfiles(localStorage,latest);openResult();$('result-heading').textContent=trial.score+' 分 · 三分钟试射';experienceEvent('trial_complete');}
$('share-result').onclick=async()=>{const url=new URL(trial?'camp.html':'trial.html',location.href);if(trial){url.searchParams.set('mode','trial');url.searchParams.set('seed',trial.seed);}const title=trial?'开弓 · 同题试射':'开弓 · '+CHAPTER_NAMES[Math.floor(s.mission/5)],text=trial?`${profile.name}射得 ${trial.score} 分，最长连中 ${trial.bestStreak} 箭。${trialReview(trial)}`:`${profile.name}完成「${MISSIONS[s.mission].title}」。${$('record-review').textContent}`;try{if(navigator.share)await navigator.share({title,text,url:url.href});else{await navigator.clipboard.writeText(text+'\n'+url.href);$('share-status').textContent='战报和链接已复制。';}}catch{ $('share-status').textContent='可复制：'+text+' '+url.href;}};

$('share-image').onclick=()=>{const card=document.createElement('canvas');card.width=800;card.height=1000;const ctx=card.getContext('2d');ctx.fillStyle='#19232e';ctx.fillRect(0,0,800,1000);ctx.strokeStyle='#c6a46b';ctx.lineWidth=2;ctx.strokeRect(24,24,752,952);ctx.fillStyle='#f4dfb7';ctx.font='54px KaigongDisplay';ctx.fillText('开弓 · 一箭有回响',64,110);const picture=document.createElement('canvas');picture.width=1440;picture.height=840;const pg=picture.getContext('2d');pg.setTransform(1.44,0,0,840/720,0,0);drawScene(pg,{fitWorld:true,hideChatter:true,theme:sceneTheme(s.mission),character,outfitTier:outfitTier(profile,s.mission),bow,draw,power:draw.power,t,outcome:result?.kind||null,shot:result?.impact,age,shapeScale:1440*720/(840*1000),projectileMode:result?.blocked?'fall':projectileFor(bow.kind,!!result?.hit),obstacleHit:!!result?.bodyHit||!!result?.blocked,paintTarget:paintCampTarget(bow.kind,result?.bodyHit,result?.impact.y??bow.targetY,{open:flagOpen(bow,draw),...introArt(bow,draw,result,age)})});ctx.drawImage(picture,40,155,720,420);ctx.font='38px KaigongDisplay';ctx.fillText(trial?trial.score+' 分 · 三分钟试射':CHAPTER_NAMES[Math.floor(s.mission/5)]+' · 战报',64,650);ctx.font='24px KaigongDisplay';ctx.fillText(profile.name,64,700);const words=trial?trialReview(trial):$('record-review').textContent;const rows=words.match(/.{1,23}/gu)||[];rows.slice(0,3).forEach((r,i)=>ctx.fillText(r,64,752+i*36));ctx.fillStyle='#b9c4cb';ctx.font='18px sans-serif';ctx.fillText(trial?'同题：'+trial.seed+' · 连中 '+trial.bestStreak+' 箭':'从伙房借弓，到封帅校场。',64,900);ctx.fillText('赛博小熊猫 Loki · '+location.host,64,937);card.toBlob(blob=>{if(!blob)return;const href=URL.createObjectURL(blob),a=document.createElement('a');a.href=href;a.download='开弓-'+(trial?trial.seed:'战报')+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(href),1000);$('share-status').textContent='战报图片已生成。';});};


const openCampStory=installStory({profile,save:saveProgress,beforeOpen:cancel});
const updateCompanions=installCompanions({openStory:openCampStory,profile,save:saveProgress,state:()=>s,mission:()=>MISSIONS[s.mission],competitive:()=>!!trial||!!replay,openQuest:id=>{const ids={cook:['cook','cook2'],coach:['coach','coach2'],scout:['guard','guard2'],scribe:['scribe']}[id];questIndex=QUESTS.findIndex(q=>ids.includes(q.id)&&questAvailable(profile,q)&&!profile.quests?.[q.id]?.claimed);if(questIndex<0)questIndex=QUESTS.findIndex(q=>q.id===ids.at(-1));updateQuest(true);$('npc-invite').open=true;}});updateCompanions();

refreshObjective=installObjectives({profile,save:saveProgress,beforeOpen:cancel});refreshObjective();

if(query.get('story')==='warm-return'){document.querySelectorAll('dialog[open]').forEach(d=>d.close());openCampStory();}

installCampMenu(cancel);
