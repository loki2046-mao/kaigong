/* The game owns every action. This layer only positions and labels its native controls. */
(() => {
 const $=id=>document.getElementById(id), one=x=>document.querySelector(x);
 const area=one('.arena'), canvas=$('scene');
 const paths={
   sound:'<path d="M3 9h4l5-5v16l-5-5H3z"/><path class="waves" d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/><path class="quiet" d="m16 9 6 6m0-6-6 6"/>',
   'save-open':'<path d="M5 6h14l3 5v8H2v-8zM5 6V3h14v3M2 11h20m-13 0v4h6v-4M6 16v3m12-3v3"/>',
   'objective-open':'<path d="M5 21V3m1 2c6-6 9 3 15-1l-3 5 3 5c-6 3-9-6-15 0M2 21h7"/>',
   'camp-menu-open':'<path d="m2 10 10-7 10 7M3 10h18M5 10v10m14-10v10M3 20h18m-11 0v-6h4v6M4 6l1-1m15 1-1-1M9 3h6"/>',
   'replay-exit':'<path d="M9 5 2 12l7 7M2 12h13q5 0 6 6"/>',
   'cancel':'<path d="M4 3v6h6M4 9a9 9 0 1 1-1 7"/>',
   'help':'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3h.1"/>',
   'invite':'<path d="M6 4h14v13H7a2 2 0 1 0 0 4h13m-2-4v4M6 4a2 2 0 0 0-2 2v13M8 8h8M8 12h6"/>',
   'more':'<path d="M8 6l6 6-6 6"/>'
 };
 function decorate(el,key,label){
  const holder=document.createElement('div');
  holder.className='action action-'+key;
  el.before(holder);holder.append(el);
  holder.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="currentColor" stroke-width="1.55">'+paths[key]+'</svg>');
  if(label)el.setAttribute('title',label);
  holder.dataset.caption=key==='replay-exit'?'返回':el.textContent;
 }
 function positions(){
  const host=$('companions');
  if(!host||!canvas.clientWidth||!canvas.clientHeight)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  const ratio=w*.72/h, sx=Math.min(1,1.22/ratio), sy=ratio*sx;
  const dy=Math.min(535*(1-sy),704-690*sy);
  const dims=[[75,666,125],[340,682,139],[725,681,136],[935,669,132]];
  [...host.children].forEach((b,i)=>{
    const [x,y,n]=dims[i], height=n*sy*h/720;
    const left=(500+(x-500)*sx)*w/1000, bottom=(dy+y*sy)*h/720;
    b.style.setProperty('--cx',Math.max(27,Math.min(w-27,left))+'px');
    b.style.setProperty('--foot',Math.min(h-20,bottom)+'px');
    b.style.setProperty('--tall',Math.max(40,height)+'px');
  });
 }
 const numeral=['一','二','三','四','五','六','七','八','九','十','十一','十二'];
 function marks(){
  const v=$('progress').textContent.match(/^(\d+)\s*\/\s*60$/);
  one('.marks').hidden=!v;
  if(!v){delete one('.chapter-id').dataset.chap;delete one('.mission-cap').dataset.level;return;}
  const stage=Number(v[1])-1, chap=Math.floor(stage/5);
  one('.chapter-id').dataset.chap='第'+numeral[chap]+'回';
  one('.mission-cap').dataset.level='第'+numeral[stage%5]+'关';
  one('.chap-progress').setAttribute('title','主线第 '+(stage+1)+' 关，共 60 关');
  one('.marks').querySelectorAll('i').forEach((i,k)=>i.className=k<stage%5?'done':k===stage%5?'now':'');
 }
 function install(){
  const header=one('main>header');
  ['replay-exit','sound','save-open','objective-open','camp-menu-open'].forEach(k=>{
   const b=$(k);if(b)decorate(b,k);
  });
  function audio(){
    const b=$('sound');
    b.title=b.getAttribute('aria-pressed')==='true'?'声音已开，点击关闭':'声音已关，点击开启';
    b.setAttribute('aria-label',b.title);b.parentNode.dataset.caption=b.getAttribute('aria-pressed')==='true'?'音开':'音关';
  }
  audio();new MutationObserver(audio).observe($('sound'),{attributes:true,attributeFilter:['aria-pressed']});
  const cap=one('.mission-cap');
  const stageBar=one('.heading');stageBar.classList.add('camp-name');
  header.firstElementChild.after(stageBar);
  area.append(cap);
  const invite=$('npc-invite');area.append(invite);
  invite.classList.add('invite-ready');
  function inviteText(){
   const summary=$('npc-summary'),t=summary.textContent;
   if(!t)return;
   let label=t.includes('待领取')?'领谢礼':t.includes('新委托')?'新委托':'委托进度';
   summary.dataset.short=label;
   const track=$('quest-track');
   if(track.textContent.includes('NPC'))track.textContent='点选校场里的同伴，也能接到各自的委托。';
   summary.title=t.replace('NPC','同伴');
   summary.setAttribute('aria-label',summary.title);
  }
  inviteText();new MutationObserver(inviteText).observe($('npc-summary'),{childList:true,characterData:true,subtree:true});
  const note=one('.info-fold>details');
  const help=$('aim-help');
  const label=help.querySelector('summary');label.setAttribute('aria-label','操作说明');label.setAttribute('title','操作说明');
  for(const [target,id] of [[$('cancel'),'cancel'],[label,'help']]){
    target.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65">'+paths[id]+'</svg>');
  }
  one('.mission-cap summary').setAttribute('title','查看本关详情');
  header.querySelector('a').setAttribute('aria-label','开弓 · 返回首页');
  const n=$('mission-details').querySelector('summary');n.setAttribute('aria-label','本关详情');
  const step=document.createElement('div');step.className='cue-rail';
  one('.aim-readout').before(step);step.append(one('.aim-readout'),one('.meter-title'));
  const wrap=document.createElement('div');wrap.className='trigger';
  $('draw').before(wrap);wrap.append($('draw'));
  for(const side of ['l','r'])wrap.insertAdjacentHTML('beforeend','<svg aria-hidden="true" viewBox="0 0 72 20" class="engraving '+side+'" stroke="currentColor" fill="none" stroke-width="1.1"><path d="M0 10h65M10 10l8-6h14l9 6-9 6H18ZM36 3h19l10 7-10 7H36"/><path d="m20 10 5-3 5 3-5 3zM59 10l6-4 6 4-6 4z" fill="currentColor" stroke="none"/></svg>');
  header.querySelector('a').setAttribute('title','返回首页');
  if(new URLSearchParams(location.search).get('mode')==='trial')document.body.classList.add('trial-course');
  // Keep status text accessible while the action stays fixed beneath the same finger.
  const live=document.createElement('span');
  live.className='live-cue';live.setAttribute('role','status');
  one('.aim-readout').prepend(live);
  function syncCue(){
    let t=$('field-cue').textContent;
    if(!t&&document.body.dataset.playState==='idle')t=$('task').textContent.split(' · 营地')[0].split(' · 行动')[0]||$('aim-cue').textContent;
    if(!t)t='箭已离弦';
    if(live.textContent!==t)live.textContent=t;
  }
  const msg=new MutationObserver(syncCue);for(const id of ['field-cue','aim-cue','task'])msg.observe($(id),{childList:true,subtree:true,characterData:true});
  msg.observe(document.body,{attributes:true,attributeFilter:['data-play-state','data-lesson']});
  syncCue();
  document.addEventListener('pointerdown',e=>{if(note.open&&!note.contains(e.target))note.open=false;});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')note.open=false});
  // Use exactly the scene transform for the four existing companion buttons.
  const cook=one('#companions [data-npc="cook"]');
  if(cook){
    const label=cook.lastElementChild;
    const story=()=>{cook.classList.toggle('has-story',label.textContent.includes('回音'));cook.setAttribute('aria-label','伙头兵 '+label.textContent)};
    story();new MutationObserver(story).observe(label,{childList:true});
  }
  const ro=new ResizeObserver(positions);ro.observe(canvas);positions();
  new MutationObserver(marks).observe($('progress'),{characterData:true,subtree:true,childList:true});marks();
  document.body.classList.add('shell-ready');
 }
 if($('camp-menu-open'))install();else{
   const ob=new MutationObserver(()=>{if($('camp-menu-open')){ob.disconnect();install()}});
   ob.observe(one('header'),{childList:true});
 }
})();
