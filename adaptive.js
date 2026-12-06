/* V6.1 — quick page layout and unobstructed fullscreen reading. */
(()=>{
 const reader=$('reader'), layout=$('pageLayoutBtn');
 function sync(){const single=singlePageMode();layout.textContent=single?'▯ Uma página':'▥ Duas páginas';layout.setAttribute('aria-pressed',String(single));layout.title=single?'Alternar para duas páginas':'Alternar para uma página';}
 layout.addEventListener('click',()=>{if(!state.pdf)return;reading.mode=singlePageMode()?'flip':'presentation';state.zoom=1;renderSpread();sync();});
 const originalUpdate=updateToolbar;updateToolbar=function(){originalUpdate();sync();};
 let timer;function reveal(){reader.classList.remove('adaptive-controls-hidden');clearTimeout(timer);if(document.fullscreenElement!==reader||reader.hidden||!reader.classList.contains('adaptive-fit')||reader.classList.contains('notes-open')||reader.classList.contains('highlight-active'))return;timer=setTimeout(()=>{if(document.fullscreenElement===reader&&!reader.hidden&&!reader.classList.contains('notes-open')&&!reader.classList.contains('highlight-active')&&!reader.querySelector('.reader-controls:hover,.reader-footer:hover,.page-arrow:hover')&&!reader.querySelector('input:focus,textarea:focus,select:focus'))reader.classList.add('adaptive-controls-hidden');},2200);}
 reader.addEventListener('pointermove',reveal);reader.addEventListener('pointerdown',reveal);reader.addEventListener('focusin',reveal);reader.addEventListener('pointerleave',reveal);document.addEventListener('keydown',()=>{if(!reader.hidden)reveal();});document.addEventListener('fullscreenchange',()=>{state.zoom=1;reveal();requestAnimationFrame(()=>{if(state.pdf&&!reader.hidden)renderSpread();});});
 new MutationObserver(()=>{if(reader.hidden){clearTimeout(timer);reader.classList.remove('adaptive-controls-hidden');}else reveal();}).observe(reader,{attributes:true,attributeFilter:['hidden']});
 const base=renderSpread;renderSpread=async function(){await base();sync();if(document.fullscreenElement===reader&&!reader.classList.contains('adaptive-controls-hidden'))reveal();};
})();
