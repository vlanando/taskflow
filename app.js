const STORAGE_KEY='taskflow-v1';
const defaultState={people:['Yasmin','Ana','Gabriel'],tasks:[
{id:'t1',title:'Organizar tarefas da equipe',person:'Yasmin',priority:'Alta',status:'todo',link:'',notes:''},
{id:'t2',title:'Conferir documentos',person:'Ana',priority:'Média',status:'doing',link:'',notes:''},
{id:'t3',title:'Atualizar controle diário',person:'Gabriel',priority:'Baixa',status:'done',link:'',notes:''}
]};
let state=loadState(), deferredInstall=null, dragTaskId=null, touchDrag=null, toastTimer;
const $=id=>document.getElementById(id);
function loadState(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY))||structuredClone(defaultState)}catch{return structuredClone(defaultState)}}
function saveState(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2300)}
function initials(name){return (name||'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()}
function escapeHtml(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function render(){
  $('totalCount').textContent=state.tasks.length;$('doingCount').textContent=state.tasks.filter(t=>t.status==='doing').length;$('doneCount').textContent=state.tasks.filter(t=>t.status==='done').length;$('peopleCount').textContent=state.people.length;
  const query=$('searchInput').value.toLowerCase().trim();
  document.querySelectorAll('.task-list').forEach(list=>{const status=list.dataset.dropzone;list.innerHTML='';state.tasks.filter(t=>t.status===status&&(`${t.title} ${t.person} ${t.notes}`.toLowerCase().includes(query))).forEach(t=>list.append(createTaskCard(t)));});
  document.querySelectorAll('.kanban-column').forEach(col=>col.querySelector('.column-count').textContent=state.tasks.filter(t=>t.status===col.dataset.status).length);
  $('peopleList').innerHTML=state.people.map((p,i)=>`<article class="person-card"><span class="person-avatar">${escapeHtml(initials(p))}</span><div><strong>${escapeHtml(p)}</strong><small>${state.tasks.filter(t=>t.person===p).length} tarefa(s) atribuída(s)</small></div><button class="remove-person" data-remove-person="${i}" aria-label="Remover ${escapeHtml(p)}">×</button></article>`).join('')||'<p class="muted">Nenhuma pessoa cadastrada ainda.</p>';
  const select=$('taskPerson'), current=select.value;select.innerHTML='<option value="">Sem responsável</option>'+state.people.map(p=>`<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join('');if(state.people.includes(current))select.value=current;
}
function createTaskCard(t){
 const card=document.createElement('article');card.className='task-card';card.draggable=true;card.dataset.id=t.id;card.innerHTML=`<h4>${escapeHtml(t.title)}</h4><div class="task-meta"><span class="person-chip"><span class="avatar">${escapeHtml(initials(t.person))}</span>${escapeHtml(t.person||'Sem responsável')}</span><span class="priority ${escapeHtml(t.priority)}">${escapeHtml(t.priority)}</span></div>${t.link?`<a class="task-link" href="${escapeHtml(t.link)}" target="_blank" rel="noopener">↗ Abrir link de apoio</a>`:''}${t.notes?`<p class="task-notes">${escapeHtml(t.notes)}</p>`:''}`;
 card.addEventListener('click',e=>{if(e.target.closest('a'))return;openTask(t.id)});
 card.addEventListener('dragstart',e=>{dragTaskId=t.id;card.classList.add('dragging');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',t.id)});
 card.addEventListener('dragend',()=>{dragTaskId=null;card.classList.remove('dragging');document.querySelectorAll('.drop-target').forEach(x=>x.classList.remove('drop-target'))});
 // Pointer-based touch dragging: hold briefly, then drag to another column.
 card.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||e.target.closest('a'))return;touchDrag={id:t.id,x:e.clientX,y:e.clientY,started:false,card};});
 card.addEventListener('pointermove',e=>{if(!touchDrag||touchDrag.id!==t.id)return;const dx=Math.abs(e.clientX-touchDrag.x),dy=Math.abs(e.clientY-touchDrag.y);if(!touchDrag.started&&Math.max(dx,dy)>12){touchDrag.started=true;card.classList.add('dragging');}if(touchDrag.started){const el=document.elementFromPoint(e.clientX,e.clientY);document.querySelectorAll('.drop-target').forEach(x=>x.classList.remove('drop-target'));el?.closest('.kanban-column')?.classList.add('drop-target');}});
 card.addEventListener('pointerup',e=>{if(!touchDrag||touchDrag.id!==t.id)return;const info=touchDrag;touchDrag=null;if(info.started){const el=document.elementFromPoint(e.clientX,e.clientY),col=el?.closest('.kanban-column');if(col)moveTask(t.id,col.dataset.status);document.querySelectorAll('.drop-target').forEach(x=>x.classList.remove('drop-target'));card.classList.remove('dragging');}});
 card.addEventListener('pointercancel',()=>{touchDrag=null;card.classList.remove('dragging');});
 return card;
}
function moveTask(id,status){const t=state.tasks.find(x=>x.id===id);if(!t||!status)return;t.status=status;saveState();render();toast('Tarefa movida para '+({todo:'A fazer',doing:'Em andamento',done:'Concluído'}[status])+'.')}
document.querySelectorAll('.task-list').forEach(list=>{list.addEventListener('dragover',e=>{e.preventDefault();list.closest('.kanban-column').classList.add('drop-target')});list.addEventListener('dragleave',e=>{if(!list.contains(e.relatedTarget))list.closest('.kanban-column').classList.remove('drop-target')});list.addEventListener('drop',e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain')||dragTaskId;moveTask(id,list.dataset.dropzone);list.closest('.kanban-column').classList.remove('drop-target')})});
function openTask(id=null,status='todo'){const t=state.tasks.find(x=>x.id===id);$('dialogTitle').textContent=t?'Editar tarefa':'Nova tarefa';$('taskId').value=t?.id||'';$('taskTitle').value=t?.title||'';$('taskPerson').value=t?.person||'';$('taskPriority').value=t?.priority||'Média';$('taskStatus').value=t?.status||status;$('taskLink').value=t?.link||'';$('taskNotes').value=t?.notes||'';$('deleteTask').hidden=!t;$('taskDialog').showModal();setTimeout(()=>$('taskTitle').focus(),50)}
$('taskForm').addEventListener('submit',e=>{e.preventDefault();const id=$('taskId').value;const item={id:id||'t'+Date.now(),title:$('taskTitle').value.trim(),person:$('taskPerson').value,priority:$('taskPriority').value,status:$('taskStatus').value,link:$('taskLink').value.trim(),notes:$('taskNotes').value.trim()};if(!item.title)return;if(id)state.tasks=state.tasks.map(t=>t.id===id?item:t);else state.tasks.push(item);saveState();render();$('taskDialog').close();toast('Tarefa salva com sucesso!')});
$('deleteTask').onclick=()=>{const id=$('taskId').value;if(!id)return;if(confirm('Excluir esta tarefa?')){state.tasks=state.tasks.filter(t=>t.id!==id);saveState();render();$('taskDialog').close();toast('Tarefa excluída.')}};
$('closeDialog').onclick=$('cancelDialog').onclick=()=>$('taskDialog').close();
$('newTaskTop').onclick=$('newTaskBoard').onclick=()=>openTask();
document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>openTask(null,b.dataset.add));
$('searchInput').addEventListener('input',render);
$('personForm').addEventListener('submit',e=>{e.preventDefault();const name=$('personName').value.trim();if(!name)return;if(state.people.some(p=>p.toLowerCase()===name.toLowerCase()))return toast('Essa pessoa já está cadastrada.');state.people.push(name);saveState();render();$('personName').value='';toast('Pessoa adicionada à equipe!')});
$('peopleList').addEventListener('click',e=>{const b=e.target.closest('[data-remove-person]');if(!b)return;const name=state.people[Number(b.dataset.removePerson)];if(state.tasks.some(t=>t.person===name))return toast('Reatribua as tarefas dessa pessoa antes de removê-la.');state.people=state.people.filter(p=>p!==name);saveState();render();toast('Pessoa removida.')});
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.view').forEach(x=>x.classList.remove('active'));$({board:'boardView',team:'teamView',share:'shareView'}[b.dataset.tab]).classList.add('active')});
function buildSummary(){return 'Olá! Segue a distribuição das tarefas:\\n\\n'+state.tasks.map(t=>`• ${t.title}\\nResponsável: ${t.person||'Não definido'}\\nEtapa: ${{todo:'A fazer',doing:'Em andamento',done:'Concluído'}[t.status]}\\nPrioridade: ${t.priority}${t.link?'\\nLink: '+t.link:''}`).join('\\n\\n')}
$('generateMessage').onclick=()=>{$('messageInput').value=buildSummary();toast('Resumo das tarefas gerado!')};
$('sendWhatsapp').onclick=()=>{const phone=$('phoneInput').value.replace(/\D/g,'');const url='https://wa.me/'+phone+'?text='+encodeURIComponent($('messageInput').value);window.open(url,'_blank','noopener')};
function connection(){const online=navigator.onLine;$('connectionState').classList.toggle('offline',!online);$('connectionState').querySelector('span').textContent=online?'Online':'Modo offline'}
window.addEventListener('online',connection);window.addEventListener('offline',connection);connection();render();
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;$('installBtn').hidden=false});
$('installBtn').onclick=async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$('installBtn').hidden=true};
if('serviceWorker'in navigator&&location.protocol!=='file:'){window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{}))}
