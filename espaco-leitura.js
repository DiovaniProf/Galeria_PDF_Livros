/* V7.5 — Espaço Leitura. Dados locais, sem modificar os bancos existentes. */
'use strict';
(()=>{
 const {all,current,select}=window.BDIThemes;
 const points=[
 ['Estante','Acervo','biblioteca',9,37,14,46],
 ['Quadro esquerdo','Estúdio de criação','gerador',30,32,16,29],
 ['Quadro central','Diário de aprendizagem','diario',52,32,27,29],
 ['Quadro direito','Portfólio de produções','portfolio',77,32,16,29],
 ['Sofá central','Continuar leitura','leitor',51,61,40,15],
 ['Mesa central','Caixa de ferramentas','tools',50,79,31,17],
 ['Janela','Alterar ambiente e estética','appearance',94,32,11,45],
 ['Poltrona esquerda','Favoritos','favorites',14,73,21,23],
 ['Poltrona direita','Histórico de leitura','history',86,73,21,23]];
 const available=()=>all.filter(t=>t.room).length;
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
 const btn=(label,fn,cls='room-action')=>{const b=el('button',label,cls);b.type='button';b.onclick=fn;return b};
 const dlg=$('roomDialog'),details=$('roomDetails'),bookDlg=$('roomBookDialog'),help=$('roomHelp');
 const safeGet=(k,defaultValue)=>{try{return JSON.parse(localStorage.getItem(k))??defaultValue}catch{return defaultValue}};
 const safeSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{toast('Não foi possível guardar a preferência neste navegador.',true);return false}};
 let fav=new Set((()=>{const a=safeGet('bdi-v75-favorites',[]);return Array.isArray(a)?a:[]})());
 let history=(()=>{const a=safeGet('bdi-v75-history',[]);return Array.isArray(a)?a.filter(r=>r&&typeof r.id==='string'&&Number.isFinite(r.time)):[]})();
 let labels=true,bookToken=0;
 function stamp(id){history=[{id,time:Date.now()},...history.filter(h=>h.id!==id)].slice(0,300);safeSet('bdi-v75-history',history)}
 const oldLoad=loadV4Reader;loadV4Reader=async function(id){await oldLoad(id);if(state.readerId===id&&state.pdf&&!id.startsWith("estacao-temp-"))stamp(id)};
 function closeRoom(){if(dlg.open)dlg.close()}
 function navigateView(v){closeRoom();if(v==='gerador')startNew();else switchView(v)}
 function act(key){if(key==='appearance'){closeRoom();$('appearanceDialog').showModal();return}if(['favorites','history','tools','leitor'].includes(key)){closeRoom();showBooks(key);return}navigateView(key)}
 function toggleFavorite(id){if(fav.has(id))fav.delete(id);else fav.add(id);safeSet('bdi-v75-favorites',[...fav])}
 async function readNow(id,editing=false){bookDlg.close();try{const record=await notesRead(id);reading.mode=MODES.some(m=>m.id===record.preferredMode)?record.preferredMode:'flip';await loadV4Reader(id);if(editing&&state.readerId===id&&state.pdf)changeMarking(true)}catch(e){toast('Não foi possível abrir o livro: '+e.message,true)}}
 async function showBooks(kind){const token=++bookToken;const list=$('roomBookList');$('roomBookTitle').textContent={favorites:'Favoritos',history:'Histórico de leitura',tools:'Caixa de ferramentas — selecione um material',leitor:'Iniciar ou continuar leitura'}[kind];list.replaceChildren(el('p','Carregando acervo…'));if(!bookDlg.open)bookDlg.showModal();let records=[];try{records=await listStoredDiaries()}catch{}if(token!==bookToken||!bookDlg.open)return;const byId=new Map(records.map(r=>[r.id,r]));const byHistory=new Map(history.map(h=>[h.id,h.time]));const books=state.books.slice();
 if(kind==='history'){for(let i=books.length-1;i>=0;i--)if(!byHistory.has(books[i].id)&&!byId.has(books[i].id))books.splice(i,1);books.sort((a,b)=>(byHistory.get(b.id)||0)-(byHistory.get(a.id)||0))}else if(kind==='favorites'){books.sort((a,b)=>Number(fav.has(b.id))-Number(fav.has(a.id))||a.title.localeCompare(b.title,'pt-BR'))}else{books.sort((a,b)=>(byHistory.get(b.id)||0)-(byHistory.get(a.id)||0))}
 list.replaceChildren();if(kind==='favorites')list.append(el('p','Marque a estrela de qualquer livro para adicioná-lo aos favoritos. Os favoritos aparecem primeiro.'));
 if(kind==='tools')list.append(el('p','Escolha o material para abrir a central de edição e marcação. As seis identidades possuem as mesmas ferramentas.'),btn('Personalizar nome da caixa',()=>{bookDlg.close();$('appearanceDialog').showModal();$('appearanceToolIdentity').click()}));
 if(!books.length){list.append(el('p',kind==='history'?'Nenhuma leitura registrada neste navegador.':'Nenhum livro cadastrado neste navegador.'));list.append(btn(kind==='history'?'Ir ao leitor':'Cadastrar livro',()=>{bookDlg.close();navigateView(kind==='history'?'leitor':'gerador')}));return}
 for(const b of books){const row=el('article',null,'room-book-row');const inf=el('div');inf.append(el('strong',b.title),el('small',`${b.author||b.category||'Acervo'} · ${byId.has(b.id)?'Página '+(byId.get(b.id).lastPage||1):'Não iniciado'}`));if(kind==='history')inf.append(el('small',byHistory.has(b.id)?new Date(byHistory.get(b.id)).toLocaleString('pt-BR'):'Registro de leitura anterior (sem data)'));const f=btn(fav.has(b.id)?'★':'☆',()=>{toggleFavorite(b.id);f.textContent=fav.has(b.id)?'★':'☆';f.setAttribute('aria-pressed',String(fav.has(b.id)));if(kind==='favorites')showBooks(kind)});f.setAttribute('aria-label','Favoritar '+b.title);f.setAttribute('aria-pressed',String(fav.has(b.id)));row.append(inf,f,btn(kind==='tools'?'Editar e marcar':'Ler',()=>readNow(b.id,kind==='tools')));list.append(row)}
 }
 bookDlg.addEventListener('close',()=>bookToken++);
 function makePoint(p,i){const b=btn(String(i+1).padStart(2,'0')+' · '+p[1],()=>act(p[2]),'room-hotspot');b.style.cssText=`--x:${p[3]}%;--y:${p[4]}%;--w:${p[5]}%;--h:${p[6]}%`;b.setAttribute('aria-label',`${p[0]} — ${p[1]}`);b.title=p[0]+' — '+p[1];return b}
 $('roomHotspots').replaceChildren(...points.map(makePoint));$('roomShortcuts').replaceChildren(...points.map((p,i)=>btn(`${String(i+1).padStart(2,'0')} · ${p[1]}`,()=>act(p[2]))));
 $('roomHelpMap').replaceChildren(...points.map((p,i)=>{const r=el('div',null,'room-map-row');r.append(el('b',String(i+1).padStart(2,'0')+' — '+p[0]),el('span',p[1]));return r}));
 function setRoom(){const t=current();$('roomTitle').textContent=t.name+' · '+t.english;$('roomSubtitle').textContent=t.audience;$('roomCounter').textContent=`${available()} de ${all.length} salas disponíveis`;$('roomStage').hidden=!t.room;$('roomUnavailable').hidden=!!t.room;$('roomShortcuts').hidden=!t.room;$('roomLabels').hidden=!t.room;if(t.room){const im=$('roomImage');if(im.getAttribute('src')!==t.room)im.src=t.room;im.alt='Sala de leitura '+t.name}else $('roomImage').removeAttribute('src')}
 function showRoom(){setRoom();if(!dlg.open)dlg.showModal()}
 $('roomImage').onerror=()=>{$('roomStage').hidden=true;$('roomUnavailable').hidden=false;$('roomShortcuts').hidden=true;$('roomLabels').hidden=true};
 $('roomClose').onclick=closeRoom;$('roomOpenHome').onclick=showRoom;$('roomOpenHeader').onclick=showRoom;$('roomOther').onclick=()=>showDetails('rooms');
 $('roomLabels').onclick=()=>{labels=!labels;$('roomStage').classList.toggle('room-labels-off',!labels);$('roomLabels').textContent=labels?'Ocultar atalhos':'Mostrar atalhos';$('roomLabels').setAttribute('aria-pressed',String(labels))};
 document.querySelectorAll('[data-room-help]').forEach(b=>b.onclick=()=>{if(!help.open)help.showModal()});document.querySelectorAll('[data-close-room]').forEach(b=>b.onclick=()=>$(b.dataset.closeRoom).close());
 const metrics=[['15 temas','15 universos originais para planos de fundo de bibliotecas temáticas.','themes'],['15 salas imersivas',`${available()} disponíveis · ${all.length-available()} em preparação. Ambientes de produção, organização e aprendizagem.`, 'rooms'],['90 combinações de personalização','15 temas visuais × 6 nomes de atribuição às ferramentas de edição.','combinations']];
 $('roomPatrimony').replaceChildren(...metrics.map(([title,desc,key])=>{const box=el('article',null,'room-metric');box.append(el('strong',title),el('p',desc),btn('Ver detalhes',()=>showDetails(key)));return box}));
 function showDetails(kind){const area=$('roomDetailsContent');area.replaceChildren();$('roomDetailsTitle').textContent={themes:'15 universos originais',rooms:'15 salas imersivas',combinations:'90 combinações de personalização'}[kind];if(kind==='combinations'){area.append(el('p','As seis identidades são nomes alternativos da mesma central de edição. Cada nome pode ser combinado com qualquer um dos 15 universos.'));const names=[...$('toolIdentitySelect').options].map(o=>o.textContent);names.forEach(n=>area.append(el('p',n,'room-name-row')))}else{const grid=el('div',null,'room-catalog');all.forEach((t,i)=>{const a=el('article',null,'room-catalog-card');const src=kind==='themes'?t.image:t.room;if(src){const im=el('img');im.src=src;im.alt=t.name;im.loading='lazy';a.append(im)}else a.append(el('div','Em preparação','room-pending'));a.append(el('strong',`${String(i+1).padStart(2,'0')} · ${t.name}`),el('small',t.english+' · '+t.audience));const p=el('div',null,'room-palette');for(const c of t.palette){const sw=el('span');sw.style.background=c;sw.title=c;p.append(sw)}a.append(p);if(kind==='rooms'&&t.room)a.append(btn('Entrar na sala',()=>{details.close();if(help.open)help.close();if($('app').hidden){$('universeGrid').querySelector(`[data-theme-choice="${t.id}"]`).click()}else select(t.id);showRoom()}));grid.append(a)});area.append(grid)}if(!details.open)details.showModal()}
 const glyphs={pen:'✎',line:'╱',arrow:'↗', 'double-arrow':'↔',ellipse:'◯',rect:'▭',triangle:'△',hexagon:'⬡',marker:'▰',fill:'◩',colors:'◉',select:'⌖',erase:'◇',undo:'↶',redo:'↷',clear:'⌫'};
 const toolEntries=[['pen','Caneta livre'],['line','Linha reta'],['arrow','Seta'],['double-arrow','Seta dupla'],['ellipse','Círculo'],['rect','Retângulo'],['triangle','Triângulo'],['hexagon','Hexágono'],['marker','Marca-texto'],['fill','Preenchimento'],['colors','Cores'],['select','Selecionar'],['erase','Borracha'],['undo','Desfazer'],['redo','Refazer'],['clear','Limpar página']];
 function inputValue(id,value){const n=$(id);n.value=value;n.dispatchEvent(new Event('input',{bubbles:true}))}
 function toolAction(k){if(['ellipse','rect','triangle','hexagon'].includes(k)){inputValue('v7Tool','draw');inputValue('v7Shape',k)}else if(k==='fill'){if($('v7Style').disabled)inputValue('v7Tool','draw');inputValue('v7Style',$('v7Style').value==='fill'?'outline':'fill')}else if(k==='colors')$('v7Color').click();else if(['undo','redo','clear'].includes(k))$({undo:'v7Undo',redo:'v7Redo',clear:'v7Clear'}[k]).click();else inputValue('v7Tool',k);syncGrid()}
 $('roomToolGrid').replaceChildren(...toolEntries.map(([k,n])=>{const b=btn(null,()=>toolAction(k),'room-tool-card');b.dataset.roomTool=k;b.append(el('span',glyphs[k]),el('b',n));return b}));
 function syncGrid(){const active=$('v7Tool').value==='draw'?$('v7Shape').value:$('v7Tool').value;for(const b of $('roomToolGrid').children){const k=b.dataset.roomTool;b.setAttribute('aria-pressed',String(k===active||(k==='fill'&&$('v7Style').value!=='outline'&&!$('v7Style').disabled)));if(k==='undo'||k==='redo')b.disabled=$(k==='undo'?'v7Undo':'v7Redo').disabled;}}
 for(const id of ['v7Tool','v7Shape','v7Style'])$(id).addEventListener('input',syncGrid);new MutationObserver(syncGrid).observe($('v7Undo'),{attributes:true,attributeFilter:['disabled']});new MutationObserver(syncGrid).observe($('v7Redo'),{attributes:true,attributeFilter:['disabled']});
 function themeChanged(){const t=current();$('roomHomeStatus').textContent=t.room?`Sala temática disponível · ${t.name}`:`Sala em preparação · ${t.name}`;$('roomOpenHome').textContent=t.room?'Entrar na sala':'Ver disponibilidade';if(dlg.open)setRoom();$('roomThemeSwatches').replaceChildren(...t.palette.map(c=>{const b=btn('',()=>inputValue('v7Color',c.toLowerCase()),'room-swatch');b.style.background=c;b.title=c;b.setAttribute('aria-label','Cor '+c);return b}));}
 document.addEventListener('bdi-theme-change',themeChanged);themeChanged();syncGrid();
})();
