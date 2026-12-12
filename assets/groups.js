const groupTerms={
 en:'Groups|New Group|Collapse All|Expand All|Ungrouped|Show Groups|Group Name|Manage Groups',
 ar:'المجموعات|مجموعة جديدة|طي الكل|توسيع الكل|دون مجموعة|عرض المجموعات|اسم المجموعة|إدارة المجموعات',
 ru:'Группы|Новая группа|Свернуть все|Развернуть все|Без группы|Показать группы|Название группы|Управление группами',
 uz:'Guruhlar|Yangi guruh|Hammasini yig‘ish|Hammasini ochish|Guruhsiz|Guruhlarni ko‘rsatish|Guruh nomi|Guruhlarni boshqarish',
 tg:'Гурӯҳҳо|Гурӯҳи нав|Ҳамаро пӯшидан|Ҳамаро кушодан|Бе гурӯҳ|Намоиши гурӯҳҳо|Номи гурӯҳ|Идоракунии гурӯҳҳо',
 tr:'Gruplar|Yeni grup|Tümünü daralt|Tümünü genişlet|Grupsuz|Grupları göster|Grup adı|Grupları yönet',
 es:'Grupos|Nuevo grupo|Contraer todo|Expandir todo|Sin grupo|Mostrar grupos|Nombre del grupo|Gestionar grupos',
 fr:'Groupes|Nouveau groupe|Tout réduire|Tout déplier|Sans groupe|Afficher les groupes|Nom du groupe|Gérer les groupes',
 de:'Gruppen|Neue Gruppe|Alle zuklappen|Alle aufklappen|Ohne Gruppe|Gruppen anzeigen|Gruppenname|Gruppen verwalten',
 pt:'Grupos|Novo grupo|Recolher tudo|Expandir tudo|Sem grupo|Mostrar grupos|Nome do grupo|Gerenciar grupos',
 it:'Gruppi|Nuovo gruppo|Comprimi tutto|Espandi tutto|Senza gruppo|Mostra gruppi|Nome del gruppo|Gestisci gruppi',
 id:'Grup|Grup baru|Tutup semua|Buka semua|Tanpa grup|Tampilkan grup|Nama grup|Kelola grup',
 zh:'分组|新建分组|全部收起|全部展开|未分组|显示分组|分组名称|管理分组',
 ja:'グループ|新規グループ|すべて折りたたむ|すべて展開|未分類|グループを表示|グループ名|グループ管理',
 ko:'그룹|새 그룹|모두 접기|모두 펼치기|미분류|그룹 표시|그룹 이름|그룹 관리',
 uk:'Групи|Нова група|Згорнути все|Розгорнути все|Без групи|Показати групи|Назва групи|Керування групами'
}
const G=i=>(groupTerms[locale]||groupTerms.en).split('|')[i]
function refreshGroups(){
 save()
 if(page==='settings')settings()
 else render()
}
function foldGroup(id,closed){
 if(id===0||id===-1)state.foldOther=closed
 for(const group of state.groups)if(id===-1||group.id===id)group.closed=closed
 refreshGroups()
}
function groupBoard(row){
 if(!state.grouped)return items.map((c,i)=>row(c,i,false)).join('')
 const sections=state.groups.concat({id:0,title:G(4),closed:state.foldOther})
 let html='<div class="board"><button onclick="foldGroup(-1,true)">'+G(2)+'</button><button onclick="foldGroup(-1,false)">'+G(3)+'</button></div>'
 const buckets=new Map(sections.map(g=>[g.id,[]]))
 for(const c of items)buckets.get(c[8]||0).push(c)
 items=[]
 for(const g of sections){
  const list=buckets.get(g.id)
  if(!list.length&&!g.id)continue
  html+='<div class="group"><button aria-expanded="'+!g.closed+'" onclick="foldGroup('+g.id+','+!g.closed+')"><span>'+(g.closed?'▸':'▾')+'</span><bdi>'+esc(g.title)+'</bdi><small>'+list.length+'</small></button>'+
   (g.id?'<button aria-label="'+G(7)+'" onclick="editGroup('+g.id+')">•••</button>':'')+'</div>'
  for(const c of list)html+=row(c,items.push(c)-1,g.closed)
 }
 return html
}
function manageGroups(){
 sheet(G(7),[[G(1),()=>editGroup(0)],[(state.grouped?'✓ ':'○ ')+G(5),()=>{
  state.grouped=!state.grouped;refreshGroups()
 }],...state.groups.map(g=>[g.title,()=>editGroup(g.id)])])
}
function assignCity(c){
 sheet(G(0),[[G(1),()=>editGroup(0,c)],...[...state.groups,{id:0,title:G(4)}].map(g=>[
  ((c[8]||0)===g.id?'✓ ':'')+g.title,()=>{
   c[8]=g.id;state.grouped=true
   if(g.id)g.closed=false
   else state.foldOther=false
   refreshGroups()
  }
 ])])
}
function editGroup(id,initial){
 const list=state.groups
 const existing=list.find(g=>g.id===id)
 const group=existing||{title:'',closed:false,id:1+Math.max(0,...list.map(g=>g.id))}
 const body='<label>'+G(6)+'<input id="groupName" maxlength="60" value="'+esc(group.title)+'"></label><div class="members">'+
  state.cities.map((c,i)=>'<label><input type="checkbox" value="'+i+'" '+(c[8]===group.id||initial===c?'checked':'')+'><bdi>'+esc(name(c))+'</bdi></label>').join('')+'</div>'
 const options=[[L('Save','حفظ'),()=>{
  const title=$('#groupName').value.trim()
  if(!title||list.some(g=>g!==existing&&g.title===title)){
   overlay.hidden=false;$('#groupName').focus();$('#groupName').select();notify(G(6));return
  }
  group.title=title
  if(!existing)list.push(group)
  $('section').querySelectorAll('.members input').forEach(box=>{
   const c=state.cities[+box.value]
   if(box.checked)c[8]=group.id
   else if(c[8]===group.id)c[8]=0
  })
  state.grouped=true;refreshGroups()
 }]]
 if(existing){
  const index=list.indexOf(group)
  function shift(by){list.splice(index,1);list.splice(index+by,0,group);refreshGroups()}
  if(index)options.push([L('Move up','تحريك لأعلى'),()=>shift(-1)])
  if(index<list.length-1)options.push([L('Move down','تحريك لأسفل'),()=>shift(1)])
  options.push([L('Delete','حذف'),()=>sheet(group.title,[[L('Delete','حذف'),()=>{
   list.splice(index,1)
   for(const c of state.cities)if(c[8]===id)c[8]=0
   state.foldOther=false
   if(!list.length)state.grouped=false
   refreshGroups()
  },'danger']],G(4)),'danger'])
 }
 sheet(existing?group.title:G(1),options,'',body)
}

