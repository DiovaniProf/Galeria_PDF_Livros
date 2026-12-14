/* V11.8: independent functional palettes. No dependency on cover catalog. */
'use strict';
window.BDIRoomAtmospheres=(()=>{
 const KEY='bdi-room-atmospheres-v118';
 // Recovered functional values. Unrecovered roles retain the earlier room identity.
 const data={
 blue:{status:'partial',items:[{name:'Prata Cristal',en:'Silver Crystal',bg:'#DFEAF5',card:'#F8FAFD',text:'#172D46',line:'#C5D5E5',scheme:'light'},{name:'Safira Imperial',en:'Imperial Sapphire',bg:'#142C43',card:'#24435D',text:'#EDF5FC',line:'#456680',scheme:'dark'}]},
 oxford:{status:'partial',items:[{name:'Marfim Imperial',en:'Imperial Ivory',bg:'#EDE5D7',card:'#FBF7EE',header:'#503522',text:'#302820',scheme:'light'},{name:'Bordô Imperial',en:'Imperial Bordeaux',bg:'#35221F',card:'#4A302C',header:'#603238',text:'#F4EFE5',scheme:'dark'}]},
 green:{status:'recovered',items:[{name:'Horizonte Regenerativo',bg:'#F0EFE4',card:'#FFFCF5',header:'#FFFCF5',text:'#243C30',muted:'#53665A',line:'#D5DACB',scheme:'light'},{name:'Refúgio da Terra',bg:'#20352D',card:'#30483D',header:'#294438',text:'#FFF9EC',muted:'#CDD9C9',line:'#627865',scheme:'dark'}],categories:[['#BB6240','#E9AF92','#934528','#FBE9DF'],['#648747','#BDD79C','#42652C','#EAF2DE'],['#378B9D','#A2D9E1','#226575','#E2F3F5'],['#C79B3B','#E9CB87','#795515','#FFF2D2']]}
 };
 let prefs={};try{const p=JSON.parse(localStorage.getItem(KEY)||'{}');if(p&&typeof p==='object'&&!Array.isArray(p))prefs=p}catch{}
 const active=()=>document.documentElement.dataset.theme||'horizon';
 const index=key=>prefs[key]===1?1:0;
 const info=key=>data[key]||null;
 const current=key=>info(key)?.items[index(key)]||null;
 function select(value,key=active()){if(!data[key])return; prefs[key]=String(value)==='1'?1:0;try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch{};if(key===active())window.BDIThemes?.select(key);}
 function apply(t){const root=document.documentElement,p=current(t.id),d=info(t.id);delete root.dataset.bdiAtmosphere;delete root.dataset.roomAtmosphere;delete root.dataset.roomPaletteStatus;for(const k of ['--room-header','--room-header-text','--room-card','--room-surface','--room-text','--room-muted','--room-border'])root.style.removeProperty(k);
 if(!p)return t;
 root.dataset.roomAtmosphere=String(index(t.id));root.dataset.roomPaletteStatus=d.status;
 const v={...t,colors:[...t.colors],ui:{...t.ui},surface:p.card,muted:p.muted||p.text,atmosphere:p.name,atmosphereIndex:index(t.id),atmosphereScheme:p.scheme,atmosphereLine:p.line||null};
 v.colors[0]=p.bg;v.colors[1]=p.card;v.colors[5]=p.text;v.ui.text=p.text;
 // Preserve original category hue; adjust contrast only when needed.
 const rgb=h=>h.slice(1).match(/../g).map(x=>parseInt(x,16));
 const lum=h=>rgb(h).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
 const cr=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
 const readable=(a,b)=>{if(!/^#[0-9a-f]{6}$/i.test(a||''))return p.text;const target=cr('#FFFFFF',b)>cr('#111111',b)?'#FFFFFF':'#111111';for(let i=0;i<=20;i++){const c='#'+rgb(a).map((x,j)=>Math.round(x+(rgb(target)[j]-x)*i/20).toString(16).padStart(2,'0')).join('');if(cr(c,b)>=4.5)return c;}return target;};
 v.ui.accent=readable(t.ui?.rawAccent||t.colors[2],p.card);v.ui.accent2=readable(t.ui?.rawSecondary||t.colors[3],p.card);v.ui.gold=readable(t.ui?.rawDetail||t.colors[4],p.card);v.colors[2]=v.ui.accent;v.colors[3]=v.ui.accent2;v.colors[4]=v.ui.gold;
 if(t.id==='green'){v.font='Lora, Georgia, serif';v.ui={...v.ui,accent:p.scheme==='light'?'#42652C':'#BDD79C',accent2:p.scheme==='light'?'#226575':'#A2D9E1',gold:p.scheme==='light'?'#795515':'#E9CB87',primary:'#42652C',ink:'#FFFFFF',rawAccent:'#BB6240',rawSecondary:'#648747',rawDetail:'#378B9D'};v.colors[2]=v.ui.accent;v.colors[3]=v.ui.accent2;v.colors[4]=v.ui.gold;}
 const vars={'--room-header':p.header||p.card,'--room-header-text':t.id==='oxford'?'#F4EFE5':p.text,'--room-card':p.card,'--room-surface':p.bg,'--room-text':p.text,'--room-muted':p.muted||p.text,'--room-border':p.line||`color-mix(in srgb, ${p.text} 28%, ${p.card})`};
 for(const [k,val] of Object.entries(vars))root.style.setProperty(k,val);return v;
 }
 function sync(){const key=active(),d=info(key);for(const id of ['bdi117-quick','bdi117-appearance','bdi118-ia-room-select']){const el=document.getElementById(id);if(!el)continue;const values=d?d.items.map((p,i)=>[String(i),p.name+(d.status==='partial'?' · recuperação parcial':'')]):[['base','Identidade anterior · revisão pendente']];const sig=JSON.stringify(values);if(el.dataset.signature!==sig){el.replaceChildren(...values.map(([v,n])=>new Option(n,v)));el.dataset.signature=sig;}el.disabled=!d;el.value=d?String(index(key)):'base';}for(const el of document.querySelectorAll('[data-room-atmosphere-status]'))el.textContent=!d?'Paletas funcionais finais ainda não recuperadas. Mantida a identidade anterior.':d.status==='partial'?'Valores recuperados aplicados; demais detalhes mantidos da versão anterior ou ajustados apenas para legibilidade.':'Paletas funcionais recuperadas; independentes das capas.';}
 function categoryIcons(){for(const h of document.querySelectorAll('.ia-category-heading')){const old=h.querySelector('.bdi118-room-icon');if(active()!=='green'){old?.remove();continue;}if(old)continue;const span=document.createElement('span');span.innerHTML='<svg class="bdi118-room-icon" viewBox="0 0 28 28" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12A10 10 0 0 1 17 4l-1-3m1 3-3 2M21 6a10 10 0 0 1 3 14l3-1m-3 1-2-3M20 24A10 10 0 0 1 4 18l-2 2m2-2 3 1M10 19c-3-6 2-10 8-11 1 6-2 10-8 11Zm0 0 5-6"/></svg>';h.append(span.firstElementChild);}}
 function boot(){const target=document.getElementById('iaCatalog');if(target)new MutationObserver(categoryIcons).observe(target,{childList:true,subtree:true});categoryIcons();for(const id of ['bdi117-quick','bdi117-appearance','bdi118-ia-room-select'])document.getElementById(id)?.addEventListener('change',e=>select(e.target.value));sync();}
 document.addEventListener('bdi-theme-change',()=>{sync();categoryIcons()});document.addEventListener('DOMContentLoaded',boot,{once:true});
 return {info,current,index,select,apply,sync};
})();
