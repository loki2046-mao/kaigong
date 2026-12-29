const id=k=>document.getElementById(k)
const hash=location.hash
const mode=hash==='#twin'?'twin':hash==='#moon'?'moon':'home'
if(hash==='#home')history.replaceState(null,'',location.pathname+location.search)
window.addEventListener('hashchange',()=>{
 const dest=location.hash
 if([hash,dest].some(k=>k==='#moon'||k==='#twin'||k==='#home'))location.reload()
})
if(mode!=='home')document.querySelector('main').remove()
if(mode!=='moon')id('moon').remove()
if(mode!=='twin')id('duo').remove()
document.body.dataset.view=mode
let loaded
if(mode==='twin'){
 loaded=import('./twin-960.js')
}else if(mode==='moon'){
 loaded=import('./moon-960.js')
}else{
 id('joinDuo').onclick=()=>{location.hash='twin'}
 id('joinSolo').onclick=()=>{location.hash='moon'}
 loaded=import('./journey-960.js')
}
loaded.catch(e=>{
 const tip=id(mode==='moon'?'veil':mode==='twin'?'loading9':'loading')
 if(tip){tip.hidden=false;tip.textContent='场景加载失败，点这里重试';tip.onclick=()=>location.reload()}
 console.error(e)
})
