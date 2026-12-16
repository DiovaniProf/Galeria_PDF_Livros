'use strict';
(()=>{
const root=document.documentElement,hex=/^#[0-9a-f]{6}$/i;
function paint(){const input=document.getElementById('v7Color'),target=document.getElementById('roomThemeSwatches');if(!input||!target)return;
 const colors=Array.from({length:4},(_,i)=>root.style.getPropertyValue(`--room-cat${i+1}-accent`).trim()||root.style.getPropertyValue(`--room-p${i+1}`).trim()).filter(c=>hex.test(c));
 const signature=colors.join(',');if(target.dataset.v130!==signature){target.dataset.v130=signature;target.replaceChildren(...colors.map(c=>{const b=document.createElement('button');b.type='button';b.title=c;b.setAttribute('aria-label','Aplicar cor '+c);b.style.setProperty('--v130-swatch',c);b.dataset.v130Color=c;b.addEventListener('click',()=>{input.value=c;input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));paint()});return b}));}
 for(const b of document.querySelectorAll('#highlightTools [data-v7-color],#roomThemeSwatches [data-v130-color]')){const c=b.dataset.v7Color||b.dataset.v130Color;if(hex.test(c)){b.style.setProperty('--v130-swatch',c);b.setAttribute('aria-pressed',String(input.value.toLowerCase()===c.toLowerCase()))}}
}
document.addEventListener('bdi-theme-change',paint);document.addEventListener('input',e=>{if(e.target.id==='v7Color')paint()});document.addEventListener('DOMContentLoaded',()=>{paint();const target=document.getElementById('roomThemeSwatches');if(target)new MutationObserver(paint).observe(target,{childList:true});document.querySelectorAll('[data-view="criacao-autoral"]').forEach(b=>b.addEventListener('click',()=>{window.BDICoverStudio?.sync();if(typeof updatePreview==='function')updatePreview()}));});
})();
