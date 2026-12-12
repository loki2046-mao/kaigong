// Artwork mirrors the already loaded career files. No save or gameplay operations.
import {loadProfiles} from './camp-profile.mjs';
import {outfitTier,OUTFITS} from './camp-wardrobe.mjs';
import {sceneTheme} from './camp-experience.mjs';

function landscape(mission){
  const theme=sceneTheme(mission);
  return "url('art/camp-"+(theme==='autumn'?'autumn-v2':theme+'-v4')+".webp')";
}
function slotPortraits(){
  let profiles;
  try {profiles=loadProfiles(localStorage).slots;} catch {return;}
  document.querySelectorAll('#slots .slot').forEach((slot,i)=>{
    const file=profiles[i];
    if(!file)return;
    const mission=Number(file.progress?.mission)||0;
    const outfit=OUTFITS.find(o=>o.tier===outfitTier(file,mission));
    if(!outfit)return;
    const sex=file.character==='male'?'male':'female';
    const version=sex==='male'?5:({recruit:1,general:2,silver:1}[outfit.id]||5);
    slot.setAttribute('data-attire',outfit.id);
    slot.style.setProperty('--hero',"url('art/"+outfit.id+"-"+sex+"-v"+version+".webp')");
    slot.style.setProperty('--view',landscape(mission));
  });
}
function chapterPaintings(){
  document.querySelectorAll('#stars .chapter-tile').forEach((chapter,i)=>{
    chapter.style.setProperty('--scene',landscape(i*5));
    chapter.style.setProperty('--pan',i%2?'29%':'15%');
  });
}
function foldNotice(){
  const note=document.querySelector('.credits > .save-region-note');
  if(!note)return;
  const drawer=document.createElement('details'),title=document.createElement('summary');
  title.textContent='存档提示';
  drawer.className='archive-notice';
  note.replaceWith(drawer);drawer.append(title,note);
  document.addEventListener('pointerdown',e=>{if(!drawer.contains(e.target))drawer.open=false;});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')drawer.open=false;});
}
for(const [selector,render] of [['#slots',slotPortraits],['#stars',chapterPaintings],['.credits',foldNotice]]){
  const node=document.querySelector(selector);
  if(node){new MutationObserver(render).observe(node,{childList:true});render();}
}
