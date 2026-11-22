import { storage } from './storage.js';
const disk=storage('crm'), main=document.querySelector('#cm-main');
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names=['Mateo Silva','Valentina Ruiz','Renato Rojas','Lucía Mendoza','Diego Flores','Camila Torres','Adrián Vega','Sofía Ramos','Nicolás Castro','Mariana León','Gabriel Paredes','Daniela Soto','Sebastián Ríos','Ana López','Luis Salazar'];
const seed=()=>names.map((name,i)=>({id:i+1,name,email:`cliente${i+1}@example.test`,phone:'—',status:i<2?'aprobado':'pendiente',assigned:i<2,created:'2026-11-11',notes:i<2?['Contacto inicial completado.']:[]}));
let clients;try{clients=JSON.parse(disk.getItem('clients'))||seed();}catch{clients=seed();}
let view='available',query='',page=1,statusFilter='',selected=null;
const labels={pendiente:'Pendiente',aprobado:'Aprobado',rechazado:'Rechazado',activo:'Activo',inactivo:'Inactivo'};
function save(){disk.setItem('clients',JSON.stringify(clients));}
function flash(text){const status=document.querySelector('#crm-status');status.textContent=text;}
function field(name,label,value='',type='text'){return `<label class="demo-field">${label}<input name="${name}" type="${type}" value="${esc(value)}" required maxlength="120"></label>`;}
function render(focus=false){
 document.querySelectorAll('.cm-nav-link').forEach(a=>{const active=a.dataset.view===view;a.setAttribute('aria-current',active?'page':'false');});
 main.innerHTML=`<div id="crm-status" role="status" class="demo-status"></div><div class="cm-page cm-client-list ${view==='available'?'cm-available':view==='mine'?'cm-assigned':'dashboard-container'}"><header class="cm-page-heading"><h1 class="cm-title">${selected?'Ficha de cliente':view==='available'?'Clientes disponibles':view==='mine'?'Mis clientes':'Reportes'}</h1><p class="cm-page-summary">${selected?'Consulta sus datos y registra el seguimiento comercial.':view==='available'?'Revisa los registros y asígnate los clientes que vas a atender.':view==='mine'?'Gestiona tus clientes y actualiza el estado de cada atención.':'Resumen de la actividad con los datos de esta demo.'}</p></header><div id="crm-content"></div></div>`;
 const content=document.querySelector('#crm-content');
 if(selected){detail(content);return;}
 if(view==='reports'){reports(content);return;}
 const filtered=clients.filter(c=>c.assigned===(view==='mine')&&(!statusFilter||c.status===statusFilter)&&(c.name+' '+c.email).toLowerCase().includes(query.toLowerCase()));
 const pages=Math.max(1,Math.ceil(filtered.length/6));page=Math.min(page,pages);
 content.innerHTML=`<div class="cm-workbar"><p class="cm-result-count">${filtered.length} clientes ${view==='mine'?'asignados':'disponibles'}</p><button class="demo-primary" data-action="new">Nuevo cliente</button></div><div class="demo-filters"><label>Buscar cliente<input id="crm-search" type="search" value="${esc(query)}" placeholder="Nombre o correo"></label><label>Estado<select id="crm-filter"><option value="">Todos los estados</option>${Object.entries(labels).map(([value,label])=>`<option value="${value}" ${statusFilter===value?'selected':''}>${label}</option>`).join('')}</select></label><button class="demo-button" data-action="refresh">Actualizar</button></div><div class="cm-table-scroll table-to-card" role="region" aria-label="Clientes" tabindex="0"><table class="min-w-full text-sm text-left"><thead><tr>${['Cliente','Teléfono','Estado','Registro','Acciones'].map(s=>`<th scope="col" class="px-6 py-3">${s}</th>`).join('')}</tr></thead><tbody>${filtered.slice((page-1)*6,page*6).map(c=>`<tr class="cliente-row"><td class="cm-record-identity"><div class="cm-record-person"><span class="cm-record-initial">${esc(c.name[0])}</span><div><strong>${esc(c.name)}</strong><span class="cm-record-email">${esc(c.email)}</span></div></div></td><td class="cm-record-phone"><span class="cm-field-label">Teléfono</span>${esc(c.phone)}</td><td class="cm-record-status"><span class="cm-field-label">Estado</span><span class="cm-record-badge ${c.status==='aprobado'||c.status==='activo'?'bg-green-100 text-green-800':c.status==='rechazado'?'bg-red-100 text-red-800':'bg-yellow-100 text-yellow-800'}">${labels[c.status]}</span></td><td class="cm-record-date"><span class="cm-field-label">Registro</span>${esc(c.created)}</td><td class="cm-row-actions"><button class="cm-record-view" data-action="view" data-id="${c.id}">Ver</button>${c.assigned?'':`<button class="cm-record-assign" data-action="assign" data-id="${c.id}">Asignarme</button>`}</td></tr>`).join('')||'<tr><td colspan="5" class="cm-empty">No hay clientes con estos filtros.</td></tr>'}</tbody></table></div><div class="demo-pagination"><button class="demo-button" data-action="prev" ${page===1?'disabled':''}>Anterior</button><span>Página ${page} de ${pages}</span><button class="demo-button" data-action="next" ${page===pages?'disabled':''}>Siguiente</button></div>`;
 document.querySelector('#crm-search').oninput=e=>{query=e.target.value;page=1;render(true);};
 document.querySelector('#crm-filter').onchange=e=>{statusFilter=e.target.value;page=1;render();};
 if(focus){const input=document.querySelector('#crm-search');input.focus();input.setSelectionRange(query.length,query.length);}
}
function detail(content){
 const c=clients.find(c=>c.id===selected);
 content.innerHTML=`<button class="demo-button" data-action="back">Volver a la lista</button><div class="demo-detail cm-detail-card"><div class="cm-record-person"><span class="cm-record-initial">${esc(c.name[0])}</span><div><h2>${esc(c.name)}</h2><p>${esc(c.email)}</p></div></div><form id="crm-edit" class="demo-form">${field('name','Nombre',c.name)}${field('email','Correo',c.email,'email')}${field('phone','Teléfono',c.phone)}<label class="demo-field">Estado<select name="status">${Object.entries(labels).map(([v,l])=>`<option value="${v}" ${c.status===v?'selected':''}>${l}</option>`).join('')}</select></label><button class="demo-primary">Guardar cambios</button></form><div class="demo-actions">${c.assigned?'<button class="demo-button" data-action="release">Liberar cliente</button>':'<button class="demo-primary" data-action="assign" data-id="'+c.id+'">Asignarme</button>'}<button class="demo-button demo-danger" data-action="delete">Eliminar cliente</button></div><h2>Historial de seguimiento</h2><ul class="demo-notes">${c.notes.map(n=>`<li>${esc(n)}</li>`).join('')||'<li>Aún no hay notas de seguimiento.</li>'}</ul><form id="crm-note" class="demo-form"><label>Agregar nota<textarea name="note" required maxlength="1000" rows="3" placeholder="Resultado de la llamada o próximo paso"></textarea></label><button class="demo-primary">Guardar nota</button></form></div>`;
 document.querySelector('#crm-edit').onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));const previous=c.status;Object.assign(c,data);if(previous!==c.status)c.notes.push(`Estado actualizado: ${labels[c.status]}.`);save();render();flash('Cliente actualizado en esta demo.');};
 document.querySelector('#crm-note').onsubmit=e=>{e.preventDefault();const note=new FormData(e.target).get('note').trim();if(!note)return;c.notes.push(new Date().toLocaleDateString('es-PE')+' · '+note);save();render();flash('Nota guardada.');};
}
function reports(content){
 const assigned=clients.filter(c=>c.assigned).length;
 content.innerHTML=`<div class="demo-report-summary"><p><strong>${clients.length}</strong>Total de clientes</p><p><strong>${assigned}</strong>Clientes asignados</p><p><strong>${clients.length-assigned}</strong>Disponibles</p></div><div class="cm-detail-card demo-detail"><h2>Distribución por estado</h2><div class="demo-bars">${Object.entries(labels).map(([s,label])=>{const count=clients.filter(c=>c.status===s).length;return `<div><span>${label}</span><meter min="0" max="${Math.max(1,clients.length)}" value="${count}">${count}</meter><strong>${count}</strong></div>`;}).join('')}</div><button class="demo-primary" data-action="export">Exportar clientes CSV</button></div>`;
}
function newClient(){
 const dialog=document.querySelector('#crm-dialog');dialog.innerHTML=`<form id="crm-new" class="demo-form"><h2>Nuevo cliente</h2>${field('name','Nombre')}${field('email','Correo','','email')}${field('phone','Teléfono')}<div class="demo-actions"><button class="demo-button" type="button" data-action="cancel">Cancelar</button><button class="demo-primary">Crear cliente</button></div></form>`;dialog.showModal();
 dialog.querySelector('form').onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));if(!data.name.trim())return;clients.unshift({...data,name:data.name.trim(),id:Date.now(),assigned:false,status:'pendiente',created:new Date().toISOString().slice(0,10),notes:[]});save();dialog.close();view='available';query='';statusFilter='';page=1;render();flash('Cliente creado con datos de demostración.');};
}
document.addEventListener('click',e=>{
 const nav=e.target.closest('[data-view]');if(nav){e.preventDefault();view=nav.dataset.view;selected=null;query='';statusFilter='';page=1;render();document.querySelector('#mobile-menu').classList.add('hidden');document.querySelector('#menu-toggle').setAttribute('aria-expanded','false');return;}
 const button=e.target.closest('[data-action]');if(!button)return;const action=button.dataset.action;
 if(action==='view')selected=Number(button.dataset.id);
 else if(action==='back')selected=null;
 else if(action==='new'){newClient();return;}
 else if(action==='cancel'){document.querySelector('#crm-dialog').close();return;}
 else if(action==='assign'){const c=clients.find(c=>c.id===Number(button.dataset.id));c.assigned=true;c.notes.push('Asignado a Visitante Demo.');save();render();flash('Cliente asignado. Puedes gestionarlo en Mis clientes.');return;}
 else if(action==='release'){clients.find(c=>c.id===selected).assigned=false;save();}
 else if(action==='delete'){if(!confirm('¿Eliminar este cliente de la demo?'))return;clients=clients.filter(c=>c.id!==selected);selected=null;save();}
 else if(action==='next')page++;
 else if(action==='prev')page--;
 else if(action==='refresh'){render();flash('Datos locales actualizados.');return;}
 else if(action==='export'){
  const cell=v=>'"'+String(v).replaceAll('"','""').replace(/^[=+@-]/,"'$&")+'"';
  const csv='\uFEFFNombre,Correo,Estado,Asignado\r\n'+clients.map(c=>[c.name,c.email,labels[c.status],c.assigned?'Sí':'No'].map(cell).join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));const a=document.createElement('a');a.href=url;a.download='clientes-demo.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
 }else return;
 render();
});
document.querySelector('#menu-toggle').onclick=e=>{const button=e.currentTarget;const closed=document.querySelector('#mobile-menu').classList.toggle('hidden');button.setAttribute('aria-expanded',String(!closed));};
render();
