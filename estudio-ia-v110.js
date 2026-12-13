(()=>{
'use strict';
const $=id=>document.getElementById(id);
const groups=[
 ['Produção visual e criativa','01',[
 ['hq','HQ Studio','Histórias em quadrinhos','Transforme conteúdos em narrativas ilustradas, com roteiro, personagens e diálogos.','M3 4h18v15H3z M12 4v15 M6 8h3 M15 8h3 M6 12h3 M15 12h3'],
 ['infografico','Infographic Studio','Infográficos','Converta textos em sínteses visuais, comparações e linhas do tempo.','M4 20V4 M4 20h17 M8 16v-5 M13 16V7 M18 16V3'],
 ['mapa','Mind Map Studio','Mapas mentais','Organize conceitos, conexões, hierarquias e relações entre ideias.','M9 9h6v6H9z M12 9V4 M9 12H4 M15 12h5 M12 15v5 M10 2h4v3h-4z M2 10h3v4H2z M19 10h3v4h-3z M10 19h4v3h-4z']]],
 ['Planejamento pedagógico','02',[
 ['plano','Lesson Planner','Planos de aula','Estruture objetivos, habilidades, metodologias, recursos e avaliação.','M7 4H4v17h16V4h-3 M8 2h8v5H8z M8 11h8 M8 15h8 M8 18h5'],
 ['avaliacao','Assessment Studio','Avaliações','Elabore questões, rubricas, atividades diagnósticas e gabaritos comentados.','M3 5l2 2 4-4 M11 6h10 M3 12l2 2 4-4 M11 13h10 M3 19l2 2 4-4 M11 20h10'],
 ['metodologias','Active Learning','Metodologias ativas','Planeje experiências com POE, projetos, estações e estudos de caso.','M9 18h6 M10 22h4 M8 15a7 7 0 1 1 8 0l-1 3H9z']]],
 ['Transformação de conteúdos','03',[
 ['documento','Smart Document','Digitalização inteligente','Converta prints e páginas digitalizadas em texto organizado para DOCX ou PDF.','M8 3H3v5 M16 3h5v5 M3 16v5h5 M21 16v5h-5 M7 8h10 M7 12h10 M7 16h7'],
 ['texto','Text Transformer','Adaptação de textos','Produza resumos, sínteses, aprofundamentos e adaptações de linguagem.','M4 3h12l4 4v14H4z M16 3v5h4 M8 11h8 M8 15h8 M8 18h5'],
 ['slides','Slide Studio','Apresentações','Transforme textos em sequências de slides e roteiros de exposição.','M3 3h18v13H3z M12 16v5 M8 21h8 M7 12l3-4 3 3 4-5']]],
 ['Experiências de aprendizagem','04',[
 ['jogos','Game Creator','Jogos educacionais','Crie desafios, quizzes, bingos e atividades de associação.','M7 7h10c3 0 5 3 5 8 0 4-3 5-6 1H8c-3 4-6 3-6-1 0-5 2-8 5-8z M6 11v4 M4 13h4 M16 12h.1 M19 14h.1'],
 ['inclusao','Inclusive Learning','Educação inclusiva','Adapte materiais, estratégias e linguagem para diferentes necessidades.','M12 2a2 2 0 1 0 .01 4 M3 8l9 2 9-2 M12 10v5 M12 15l-5 7 M12 15l5 7'],
 ['portfolio','Portfolio Studio','Portfólio reflexivo','Organize evidências, relatos, feedbacks e reflexões sobre a aprendizagem.','M3 6h7l2 2h9v12H3z M7 12h10 M7 16h7']]]
];
const gems=groups.flatMap(g=>g[2]); const key='bdi-gems-local-v110';
function valid(value){const v=String(value??'').trim();if(!v)return '';try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&(u.hostname==='gemini.google.com'||(u.hostname==='g.co'&&u.pathname.startsWith('/gemini/')))?u.href:null;}catch{return null;}}
const defaults=Object.fromEntries(gems.map(([id])=>[id,valid(window.BDI_GEM_LINKS?.[id])||'']));
let overrides={};try{const saved=JSON.parse(localStorage.getItem(key)||'{}');for(const [id] of gems)if(Object.hasOwn(saved||{},id)&&valid(saved[id])!==null)overrides[id]=valid(saved[id]);}catch{}
const current=()=>({...defaults,...overrides});
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
function render(){const links=current(),query=normalize($('iaSearch').value.trim()),catalog=$('iaCatalog');catalog.replaceChildren();let shown=0;
 $('iaCount').textContent=`${gems.filter(([id])=>links[id]).length} de ${gems.length} Gems conectados`;
 for(const [name,num,items] of groups){const visible=items.filter(g=>normalize(name+' '+g.slice(1,4).join(' ')).includes(query));if(!visible.length)continue;shown+=visible.length;const section=node('section','ia-category');section.dataset.group=num;const head=node('div','ia-category-heading');head.append(node('span','ia-category-num',num),node('h2','',name));section.append(head);const grid=node('div','ia-grid');
 for(const [id,en,pt,desc,path] of visible){const card=node('article','ia-card');card.dataset.gem=id;const top=node('div','ia-card-top');const icon=node('span','ia-card-icon');icon.innerHTML=`<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;top.append(icon,node('span','ia-gem-state',links[id]?'Gem configurado':'Link pendente'));card.append(top,node('h3','',pt),node('div','ia-english',en),node('p','ia-desc',desc));if(links[id]){const a=node('a','ia-open','Abrir Gem ↗');a.href=links[id];a.target='_blank';a.rel='noopener noreferrer';card.append(a);}else{const b=node('button','ia-open','Aguardando link');b.type='button';b.disabled=true;card.append(b);}grid.append(card);}section.append(grid);catalog.append(section);}
 $('iaEmpty').hidden=shown>0;
}
function fields(){const area=$('iaLinkFields');area.replaceChildren();const links=current();for(const [id,en,pt] of gems){const label=node('label','ia-link-field');label.htmlFor='ia-link-'+id;label.append(node('span','',pt+' · '+en));const inp=node('input');inp.id=label.htmlFor;inp.type='url';inp.placeholder='https://gemini.google.com/gem/...';inp.value=links[id];inp.autocomplete='off';inp.addEventListener('input',()=>inp.setCustomValidity(''));label.append(inp);area.append(label);}}
function collect(){const links={};for(const [id] of gems){const input=$('ia-link-'+id),v=valid(input.value);if(v===null){input.setCustomValidity('Insira um link HTTPS válido do Gemini.');input.reportValidity();return null;}input.setCustomValidity('');links[id]=v;}return links;}
function status(message){$('iaStatus').textContent=message;}
$('iaManage').addEventListener('click',()=>{fields();status('');$('iaManager').showModal();});
$('iaClose').addEventListener('click',()=>$('iaManager').close());
$('iaSearch').addEventListener('input',render);
$('iaLinkForm').addEventListener('submit',e=>{e.preventDefault();const links=collect();if(!links)return;const next=Object.fromEntries(Object.entries(links).filter(([id,v])=>defaults[id]!==v));try{localStorage.setItem(key,JSON.stringify(next));overrides=next;render();status('Links salvos neste navegador.');}catch{status('Não foi possível gravar no navegador. Exporte os links para preservar a configuração.');}});
$('iaExport').addEventListener('click',()=>{const links=collect();if(!links)return;const blob=new Blob(['// Biblioteca Digital Imersiva — links públicos dos Gems.\nwindow.BDI_GEM_LINKS = '+JSON.stringify(links,null,2)+';\n'],{type:'text/javascript;charset=utf-8'});const url=URL.createObjectURL(blob);const a=node('a');a.href=url;a.download='gems-links.js';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status('Arquivo exportado. Substitua gems-links.js na raiz do GitHub para publicar os links.');});
$('iaReset').addEventListener('click',()=>{if(!confirm('Descartar os links locais e voltar à configuração publicada no site?'))return;try{localStorage.removeItem(key);overrides={};fields();render();status('Links do site restaurados.');}catch{status('Não foi possível limpar a configuração local.');}});
render();
})();
