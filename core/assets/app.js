const $=s=>document.querySelector(s),main=$('main'),head=$('header'),foot=$('footer'),overlay=$('#overlay')
const icons={
 add:'M12 3v18M3 12h18',back:'M20 12H4m7-7-7 7 7 7',
 share:'M8 11l8-5M8 13l8 5M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 settings:'M10 2h4l.6 2.5 2.4 1 2.2-1.2 2.5 3.5-1.8 2 .2 3.2 2 1.7-2.3 4-2.7-.6-2.4 1.4L14 22h-4l-.7-2.5-2.4-1.4-2.7.6-2.3-4 2-1.7.2-3.2-1.8-2 2.5-3.5L7 5.5l2.4-1zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 date:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6h5',
 lines:'M3 6h18M3 12h12M3 18h16',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 sort:'M6 3v18m-4-4 4 4 4-4M12 5h10m-10 6h7m-7 6h4',
 remove:'M4 6h16M9 3h6M6 6l1 15h10l1-15M10 10v7m4-7v7'}
const icon=k=>'<svg class="'+k+'" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const popular=[
 ['Dubai','AE','Asia/Dubai',25.2,55.27,'','دبي'],
 ['Los Angeles','US','America/Los_Angeles',34.05,-118.24,'California','لوس أنجلوس'],
 ['New York City','US','America/New_York',40.71,-74,'New York','نيويورك'],
 ['London','GB','Europe/London',51.51,-.13,'','لندن'],
 ['Paris','FR','Europe/Paris',48.85,2.35,'','باريس'],
 ['Mumbai','IN','Asia/Kolkata',19.07,72.88,'','مومباي'],
 ['Singapore','SG','Asia/Singapore',1.29,103.85,'','سنغافورة'],
 ['Tokyo','JP','Asia/Tokyo',35.68,139.69,'','طوكيو'],
 ['Sydney','AU','Australia/Sydney',-33.87,151.21,'','سيدني'],
 ['Abu Dhabi','AE','Asia/Dubai',24.45,54.38,'','أبو ظبي'],
 ['Cairo','EG','Africa/Cairo',30.04,31.24,'','القاهرة']]
const device=Intl.DateTimeFormat().resolvedOptions().timeZone
const zoneCity=z=>[z.split('/').pop().replaceAll('_',' '),'',z,null,null]
const state={variants:[false,false,false],suggest:false,groups:[],grouped:false,foldOther:false,cities:[],home:null,mil:false,compact:false,fontScale:1,colorway:0,lang:'auto',theme:0,sort:0,slider:0,start:9,end:18,details:[true,false,true,true,true],...JSON.parse(Native.load())}
const languages={auto:'Auto',ar:'العربية',zh:'简体中文',en:'English',fr:'Français',de:'Deutsch',id:'Bahasa Indonesia',it:'Italiano',ja:'日本語',ko:'한국어',pt:'Português',ru:'Русский',es:'Español',tg:'Тоҷикӣ',tr:'Türkçe',uk:'Українська',uz:'O‘zbekcha'}
let locale=state.lang&&state.lang!=='auto'?state.lang:navigator.language.split('-')[0]
state.ar=locale==='ar'
function L(en,ar){
 if(state.ar)return ar
 if(translations[locale])return translations[locale][en]||en
 return en
}
const save=()=>Native.save(JSON.stringify(state))
const name=c=>String(state.ar&&c[6]?c[6]:activeCode(c,instant))
const flag=c=>state.details[3]&&c[1]?Array.from(c[1],l=>String.fromCodePoint(127397+l.charCodeAt(0))).join('')+' ':''
const regions=['en','ar',locale].map(lang=>new Intl.DisplayNames([lang],{type:'region'}))
const country=c=>c[1]?regions[2].of(c[1]):c[2]
const desc=c=>familyFor(c)?zoneLabel(c)+' · UTC'+difference(offset(instant,c[2])):[c[5]!==c[0]?c[5]:'',country(c)].filter(Boolean).join(', ')
let page='home',instant=Date.now(),live=true,actions=[],timer,items=[],catalog,results=[],drag=false
function notify(s){$('#toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2700)}
function closeSheet(){overlay.hidden=true}
function back(){if(!overlay.hidden)closeSheet();else if(['details','slider'].includes(page))go('settings');else if(page!=='home')go('home');else return false;return true}
overlay.onclick=e=>{if(e.target===overlay)closeSheet()}
function sheet(title,options,info='',body=''){
 actions=options.map(o=>o[1])
 $('section').innerHTML='<h2>'+esc(title)+'</h2>'+(info?'<p>'+esc(info)+'</p>':'')+body+
 options.map(([label,fn,cls],i)=>'<button class="'+(cls||'')+'" onclick="choose('+i+')">'+esc(label)+'</button>').join('')+
 '<button onclick="closeSheet()">'+L('Cancel','إلغاء')+'</button>'
 overlay.hidden=false;$('section').scrollTop=0
}
function choose(i){closeSheet();actions[i]()}
function bar(k,label,fn){return '<button aria-label="'+label+'" onclick="'+fn+'">'+icon(k)+'</button>'}
function go(p){
 page=p;closeSheet();main.scrollTop=0
 document.documentElement.dir=L('ltr','rtl');document.documentElement.lang=locale
 document.body.className=(state.theme===1||state.theme===2&&matchMedia('(prefers-color-scheme:light)').matches?'light ':'')+(state.compact?'compact':'')
 document.body.dataset.colorway=['cyan','gold','violet'][Math.max(0,Math.min(2,state.colorway||0))]
 document.documentElement.style.setProperty('--text-scale',String(Math.max(.85,Math.min(1.3,state.fontScale||1))))
 const home=p==='home'
 head.innerHTML=(home?'<div>'+bar('add',L('Add location','إضافة مكان'),"go('add')")+bar('grid',G(0),'manageGroups()')+'</div>':bar('back',L('Back','رجوع'),'back()'))+
 '<strong>'+(home?'Timeora':p==='details'?L('Place details','تفاصيل المكان'):p==='slider'?L('Time slider','شريط الوقت'):p==='add'?L('Add location','إضافة مكان'):L('Settings','الإعدادات'))+'</strong>'+
 (home?'<div>'+bar('share',L('Share','مشاركة'),'share()')+bar('settings',L('Settings','الإعدادات'),"go('settings')")+'</div>':'')
 foot.innerHTML=''
 if(home)render()
 else if(p==='settings')settings()
 else if(p==='details'||p==='slider'){
  displayPage()
  if((!state.home||state.home[2]!==localZone())&&state.locationMode!=='phone'&&Native.allowed())Native.detect(state.locationMode||'auto')
 }else if(p==='appearance')appearance()
 else addPage()
}
const pad=n=>String(n).padStart(2,'0')
function clock(t,z){
 const d=new Date(local(t,z)),h=d.getUTCHours()
 return (state.mil?pad(h):h%12||12)+':'+pad(d.getUTCMinutes())+(state.mil?'':h<12?L(' am',' ص'):L(' pm',' م'))
}
function date(t,z){return new Date(local(t,z)).toLocaleDateString(state.ar?'ar-EG-u-nu-latn':locale,{timeZone:'UTC',weekday:'short',month:'short',day:'numeric'})}
function track(c,t=instant){
 const night='#578bb8',day='#ffe69c'
 if(state.slider===2||(!state.slider&&c[3]==null))return 'var(--a)'
 if(state.slider===1){
  const rest='var(--muted)',x=state.start/24*100,y=state.end/24*100
  if(!workday(c,new Date(local(t,c[2]))))return rest
  return 'linear-gradient(to right,'+rest+' '+x+'%,var(--a) '+x+'% '+y+'%,'+rest+' '+y+'%)'
 }
 const [a,b]=sunlight(t,c[2],c[3],c[4])
 if(a===b)return night
 if(b-a>=1440)return day
 const wrap=a<0||b>1440,x=(wrap?b%1440:a)/14.4,y=(wrap?(a+1440)%1440:b)/14.4
 const out=wrap?day:night,inside=wrap?night:day
 return 'linear-gradient(to right,'+out+' '+(x-2)+'%,'+inside+' '+(x+2)+'%,'+inside+' '+(y-2)+'%,'+out+' '+(y+2)+'%)'
}
let selectedPlace=-1
function render(){
 items=state.cities.slice()
 if(!items.length){main.innerHTML='<div class="empty">'+icon('clock')+'<h2>'+L('Your world clock','ساعتك العالمية')+'</h2><button onclick="go(\'add\')">＋ '+L('Add location','إضافة مكان')+'</button></div>';foot.innerHTML='';return}
 if(state.sort===1||state.sort===3)items.sort((a,b)=>(state.sort===3?-1:1)*name(a).localeCompare(name(b),locale))
 if(state.sort===2||state.sort===4)items.sort((a,b)=>(state.sort===4?-1:1)*(offset(instant,a[2])-offset(instant,b[2])))
 main.innerHTML='<div id="suggestion"></div>'+groupBoard((c,i,hidden=false)=>'<article'+(hidden===true?' hidden':'')+(selectedPlace===i?' class="time-source"':'')+'><div class="pair"><button class="city" onclick="detail('+i+')">'+esc(name(c))+'</button><button class="clock" onclick="edit('+i+',false)"></button></div><div class="line meta" onclick="detail('+i+')"><span></span><span></span></div><input type="range" min="0" max="1439" aria-label="'+esc(name(c))+'" oninput="slide('+i+',+this.value)" onchange="update()"></article>')
 main.querySelectorAll('article').forEach(bindRow)
 update()
}
function bindRow(el,index){
 let start,hold,frame,active=false,y,origin,scroll,rows,target
 function draw(){
  if(!active)return
  const bounds=main.getBoundingClientRect()
  if(y<bounds.top+40)main.scrollTop-=7
  if(y>bounds.bottom-40)main.scrollTop+=7
  const delta=y-start.clientY+main.scrollTop-scroll
  el.style.transform='translateY('+delta+'px)'
  const center=origin+delta
  target=rows.reduce((best,r,j)=>!r.el.hidden&&Math.abs(r.center-center)<Math.abs(rows[best].center-center)?j:best,index)
  rows.forEach((r,j)=>{
   if(j===index)return
   const shift=j>index&&j<=target?-1:j<index&&j>=target?1:0
   r.el.style.transform='translateY('+shift*el.offsetHeight+'px)'
  })
  frame=requestAnimationFrame(draw)
 }
 function finish(commit){
  clearTimeout(hold);cancelAnimationFrame(frame)
  start=null;drag=false
  if(!active)return
  active=false
  el.classList.remove('moving')
  rows.forEach(r=>r.el.style.transform='')
  if(commit&&index!==target){
   const next=items.slice()
   if(state.grouped)next[index][8]=next[target][8]||0
   next.splice(target,0,next.splice(index,1)[0])
   state.cities=next;state.sort=0
   save();render()
  }
 }
 el.oncontextmenu=e=>e.preventDefault()
 el.ontouchstart=e=>{
  if(e.touches.length!==1)return finish(false)
  if(e.target.tagName==='INPUT'){drag=true;return}
  start=e.touches[0];y=start.clientY
  hold=setTimeout(()=>{
   scroll=main.scrollTop
   rows=Array.from(main.querySelectorAll('article'),node=>{
    const box=node.getBoundingClientRect()
    return {el:node,center:box.top+box.height/2}
   })
   origin=rows[index].center
   el.classList.add('moving')
   active=drag=true;draw()
  },420)
 }
 el.addEventListener('touchmove',e=>{
  if(!start)return
  if(e.touches.length!==1)return finish(false)
  y=e.touches[0].clientY
  if(active)e.preventDefault()
  else if(Math.hypot(e.touches[0].clientX-start.clientX,y-start.clientY)>9)clearTimeout(hold)
 },{passive:false})
 el.ontouchend=e=>{
  const p=e.changedTouches[0]
  if(active)e.preventDefault()
  else if(start&&start.clientX-p.clientX>85&&Math.abs(start.clientY-p.clientY)<46)remove(items[index])
  finish(true)
 }
 el.ontouchcancel=()=>finish(false)
}
function update(skip=-1){
 const ref=state.cities[0];if(!ref||page!=='home')return

 main.querySelectorAll('article').forEach((el,i)=>{
  if(el.hidden)return
  const c=items[i],z=c[2],d=new Date(local(instant,z)),range=el.querySelector('input')
  el.querySelector('.city').textContent=name(c)
  el.querySelector('.clock').textContent=clock(instant,z)
 el.classList.toggle('time-source',items.indexOf(c)===selectedPlace)
  const [left,right]=metadata(c,ref,instant)
  el.querySelector('span').textContent=left
 el.querySelector('span:last-child').innerHTML=right
  range.hidden=state.slider===3
  range.style.setProperty('--track',track(c))
  if(skip!==i)range.value=d.getUTCHours()*60+d.getUTCMinutes()
 })
 const box=$('#suggestion'),key=Math.ceil(instant/900000)
 if(skip===-1&&box.dataset.slot!==String(key)){
  box.innerHTML=suggestion();box.dataset.slot=key
 }
 foot.innerHTML='<button onclick="edit('+items.indexOf(ref)+',true)">'+icon('date')+date(instant,ref[2])+'</button><button class="'+(live?'':'active')+'" onclick="now()">'+icon('clock')+(live?L('Now','الآن'):L('Back to Now','العودة للآن'))+'</button>'
}
function now(){live=true;instant=Date.now();render()}
function setTime(t){instant=t;live=false;go('home')}
function slide(i,m){
 selectedPlace=i
 const z=items[i][2],d=new Date(local(instant,z))
 const options=resolveTime(d.setUTCHours(0,m),z)
 if(!options.length){notify(L('This hour is skipped','هذه الساعة غير موجودة'));return}
 instant=options.find(t=>offset(t,z)===offset(instant,z))??options[0];live=false;update(i)
}
function applyWall(w,z){
 const ts=resolveTime(w,z)
 if(!ts.length)return notify(L('Clock change · choose another time','الساعة غير موجودة بسبب تغيير التوقيت'))
 if(ts.length===1)return setTime(ts[0])
 sheet(L('This time occurs twice','هذا الوقت يتكرر مرتين'),ts.map(t=>[clock(t,z)+' · UTC'+difference(offset(t,z)),()=>setTime(t)]))
}
let pendingTime
function finishTime(h,m){
 const pending=pendingTime
 pendingTime=null
 if(!pending)return
 pending.button.classList.remove('accent')
 if(h!==undefined)applyWall(pending.wall.setUTCHours(h,m),pending.zone)
}
function edit(i,day){
 selectedPlace=i
 const c=items[i],z=c[2],d=new Date(local(instant,z))
 if(!day){
  const button=main.querySelectorAll('.clock')[i]
  pendingTime={wall:d,zone:z,button}
  button.classList.add('accent')
  Native.pickTime(d.getUTCHours(),d.getUTCMinutes(),!!state.mil,document.body.classList.contains('light'),locale)
  return
 }
 const wall=d.toISOString()
 sheet(name(c),[[L('Apply','تطبيق'),()=>{
  const v=$('#value').value
  if(v)applyWall(Date.parse(v+'T'+wall.slice(11,16)+':00Z'),z)
 }]],z,'<label><input id="value" type="date" min="1900-01-01" max="2100-12-31" value="'+wall.slice(0,10)+'"></label>')
}
function remove(c){
 sheet(name(c),[[L('Delete','حذف'),()=>{state.cities.splice(state.cities.indexOf(c),1);save();render()},'danger']])
}
function move(c,to){
 state.cities.splice(state.cities.indexOf(c),1);state.cities.splice(to,0,c);state.sort=0;save();render()
}
function detail(i){
 const c=items[i],z=c[2],idx=state.cities.indexOf(c)
 const [dst,next,change]=JSON.parse(Native.transition(z,instant))
 const info=[desc(c),z+' · UTC'+difference(offset(instant,z)),dst?L('Daylight saving time','توقيت صيفي'):L('Standard time','توقيت قياسي'),
 next?L('Next change ','التغيير القادم ')+date(next,z)+' '+new Date(local(next,z)).getUTCFullYear()+' · '+difference(change):L('No scheduled clock changes','لا تغييرات مجدولة')].join('\n')
 const options=[[L('Set time','ضبط الوقت'),()=>edit(i,false)],[L('Set date','ضبط التاريخ'),()=>edit(i,true)]]
 options.push([G(0),()=>assignCity(c)])
 if(idx)options.push([L('Make reference','تعيين كمرجع'),()=>move(c,0)],[L('Move up','تحريك لأعلى'),()=>move(c,idx-1)])
 if(idx<items.length-1)options.push([L('Move down','تحريك لأسفل'),()=>move(c,idx+1)])
 options.push([L('Rename','إعادة التسمية'),()=>sheet(name(c),[[L('Save','حفظ'),()=>{
  const n=$('#rename').value.trim();if(n){c[0]=n;c[6]=n;save();render()}
 }]],'','<label><input maxlength="60" id="rename" value="'+esc(name(c))+'"></label>')],
 [L('Delete','حذف'),()=>remove(c),'danger'])
 sheet(flag(c)+name(c),options,info)
}
function share(){
 if(!items.length)return go('add')
 const message=items.map(c=>flag(c)+name(c)+' · '+clock(instant,c[2])+' · '+date(instant,c[2])+' '+new Date(local(instant,c[2])).getUTCFullYear()+' (UTC'+difference(offset(instant,c[2]))+')').join('\n')
 const stamp=t=>new Date(t).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')
 const link='timeora://compare?t='+Math.floor(instant)+'&places='+encodeURIComponent(JSON.stringify(state.cities.map(c=>c.slice(0,8))))
 sheet(L('Share This Time','مشاركة هذا الوقت'),[
 [L('Send Times','إرسال الأوقات'),()=>Native.send(0,message,instant)],
 [L('Send Link','إرسال رابط'),()=>Native.send(0,message+'\n'+link,instant)],
 [L('Add to Calendar','إضافة للتقويم'),()=>Native.send(1,message,instant)],
 [L('Add to Google Calendar','إضافة إلى تقويم Google'),()=>Native.send(2,'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Timeora&details='+encodeURIComponent(message)+'&dates='+stamp(instant)+'/'+stamp(instant+3600000),instant)],
 [L('Find a shared 30-minute slot','اقتراح موعد مشترك لمدة 30 دقيقة'),best]
 ],L('Send the times, or add them to a calendar.','أرسل الأوقات أو أضفها إلى التقويم.'))
}
function best(){
 const t=overlap(instant,items.map(c=>c[2]),state.start,state.end)
 if(t)setTime(t)
 else sheet(L('No overlap in the next 48 hours','لا يوجد وقت مشترك خلال 48 ساعة'),[[L('Working hours','ساعات العمل'),hours]])
}
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\p{L}\p{N}]/gu,'')
const zones=[...new Set(['UTC',device,...(Intl.supportedValuesOf?Intl.supportedValuesOf('timeZone'):JSON.parse(Native.zones()))])]
function known(z){if(formats.has(z))return true;try{local(instant,z);return true}catch{return false}}
function data(){if(!catalog)catalog=JSON.parse(Native.catalog());return catalog}
function readBlock(k){
 const index=data()?.[2]
 if(!index)return []
 let key=k.startsWith('@')?k:[...k].slice(0,2).join('')
 while(index[key]?.[3]&&key.length<k.length)key+=String.fromCodePoint(k.codePointAt(key.length))
 const loc=index[key];if(!loc)return []
 const rows=JSON.parse(Native.block(...loc.slice(0,3)))
 if(!rows)notify(L('Cannot read catalogue','تعذر فتح الفهرس'))
 return rows||[]
}
function same(a,b){return a[7]&&b[7]?a[7]===b[7]:a[2]===b[2]&&normalize(a[0])===normalize(b[0])}
function showResults(list){
 return list.map(c=>{
  const i=results.push(c)-1,added=state.cities.some(x=>same(x,c))
  return '<button class="item result" onclick="pick('+i+')"><span><b>'+flag(c)+esc(name(c))+(added?' <strong class="accent">✓ '+L('Added','مضافة')+'</strong>':'')+'</b><small>'+esc(desc(c))+'</small></span><time>'+clock(instant,c[2])+'</time></button>'
 }).join('')
}
let wait,typed,askedLocation=false
function addPage(){
 main.innerHTML='<div class="search"><input type="search" id="query" autocomplete="off" placeholder="'+L('City, country, time zone, or 3pm','مدينة أو دولة أو منطقة زمنية أو 3pm')+'"></div><div id="results"></div>'
 $('#query').oninput=()=>{clearTimeout(wait);wait=setTimeout(search,200)}
 search()
 if(state.home&&state.home[2]!==localZone())state.home=null
 if(!state.home&&state.locationMode!=='phone'&&(Native.allowed()||!askedLocation)){
  askedLocation=true
  Native.detect(state.locationMode||'auto')
 }
}
function search(){
 if(page!=='add')return
 const q=$('#query').value.trim(),k=normalize(q)
 results=[];typed=null
 let html=''
 const match=q.match(/^(\d{1,2})(?::([0-5]\d))?\s*(am|pm)?$/i)
 if(match&&+match[1]<(match[3]?13:24)&&(!match[3]||+match[1])){
  typed=(match[3]?+match[1]%12+(/pm/i.test(q)?12:0):+match[1])*60+Number(match[2]||0)
  html='<h3>'+L('Set time in','ضبط الوقت في')+'</h3>'+showResults(state.cities.length?state.cities:[detected||state.home||zoneCity(localZone())])
 }else if(!k){
  html=localRows()+'<button class="item accent" onclick="allZones()">'+T(9)+'  ›</button><h3>'+L('Popular places','أماكن شائعة')+'</h3>'+showResults(popular.filter(c=>!results.some(r=>same(c,r))))
 }else{
  const countries=(data()?.[1]||[]).filter(code=>[code,...regions.map(r=>r.of(code))].some(s=>normalize(s).startsWith(k)))
  const aliases=matchZones(k)
  const found=aliases.concat(zones.filter(z=>normalize(z).includes(k)&&!z.startsWith('Etc/')&&(!aliases.length||!aliases.some(c=>c[2]===z))).slice(0,10).map(zoneCity))
  if(k.length>=2){
   const rows=readBlock(k).filter(c=>c[8].some(n=>n.startsWith(k)))
   const exact=rows.filter(c=>c[8].includes(k))
   const cities=[...exact,...rows.filter(c=>!c[8].includes(k))].filter(c=>known(c[2]))
   const top=({usa:'US',uae:'AE',uk:'GB'})[k]||countries.find(code=>[code,...regions.map(r=>r.of(code))].some(s=>normalize(s)===k))
   if(top)html+='<h3>'+esc(country(['',top]))+'</h3>'+showResults(readBlock('@'+top).filter(c=>known(c[2])).slice(0,15))
   else if(countries.length&&k.length>2)html+=countries.slice(0,4).map(code=>'<button class="item accent" onclick="countrySearch(\''+code+'\')">'+flag(['',code])+esc(country(['',code]))+'</button>').join('')
   const zoneRows=showResults(found)
   if(aliases.length||q.includes('/'))html+=zoneRows
   html+=showResults(cities.slice(0,Math.max(100,exact.length)))
   if(!aliases.length&&!q.includes('/'))html+=zoneRows
   if(cities.length>100)html+='<p>'+L('Type more letters to narrow the list.','اكتب المزيد لتحديد النتائج.')+'</p>'
  }else html+='<p>'+L('Enter at least two letters for city search.','أدخل حرفين على الأقل للبحث عن مدينة.')+'</p>'
  if(!html)html='<p>'+L('No matches. Try a different spelling.','لا توجد نتائج. جرب تهجئة أخرى.')+'</p>'
 }
 $('#results').innerHTML=html+'<button class="item accent" onclick="custom()">＋ '+L('Custom place','مكان مخصص')+'</button>'
 main.scrollTop=0
}
function countrySearch(code){$('#query').value=country(['',code]);search()}
function pick(i){
 const c=results[i]
 if(c[1]&&c[2]===localZone()&&(state.home||(!Native.allowed()&&state.locationMode!=='phone'))){state.home=c.slice(0,8);detected=null}
 if(!state.cities.some(x=>same(x,c))){state.cities.push(c.slice(0,8));state.foldOther=false}
 save()
 if(typed!=null){
  const d=new Date(local(instant,c[2]));applyWall(d.setUTCHours(0,typed),c[2])
 }else go('home')
}
function custom(){
 sheet(L('Custom place','مكان مخصص'),[[L('Add','إضافة'),()=>{
  const n=$('#new').value.trim(),z=$('#zone').value,cc=$('#country').value
  if(!n)return notify(L('Enter a name','أدخل اسمًا'))
  state.cities.push([n,cc,z,null,null]);state.foldOther=false;save();go('home')
 }]],'','<label>'+L('Name','الاسم')+'<input id="new" maxlength="60" value="'+esc($('#query').value)+'"></label><label>'+L('Country','الدولة')+'<select id="country"><option value="">—</option>'+data()[1].map(code=>'<option value="'+code+'">'+esc(country(['',code]))+'</option>').join('')+'</select></label><label>'+L('Time zone','المنطقة الزمنية')+'<select id="zone">'+zones.sort().map(z=>'<option '+(z===device?'selected':'')+'>'+z+'</option>').join('')+'</select></label>')
}
const themes=()=>[L('Dark','داكن'),L('Light','فاتح'),L('System','حسب النظام')]
const sliders=()=>[L('Daylight','ضوء النهار'),L('Working hours','ساعات العمل'),L('Plain','بسيط'),L('Hidden','مخفي')]
const sorts=()=>[L('Manual','يدوي'),L('Name','الاسم')+' ↑',L('Time difference','فرق التوقيت')+' (GMT ↑)',L('Reverse alphabetical','الاسم تنازليًا'),L('Reverse GMT offset','فرق التوقيت تنازليًا (GMT)')]
const fields=()=>[L('Date','التاريخ'),L('Time zone','المنطقة الزمنية'),L('Time difference','فرق التوقيت'),L('Country flag','علم الدولة'),L('Country','الدولة')]
function change(k,v){state[k]=v;save();go('settings')}
function options(k,title,labels){sheet(title,labels.map((x,i)=>[(state[k]===i?'✓ ':'')+x,()=>change(k,i)]))}
function currentPlace(){
 const z=localZone()
 return [state.home,detected].find(c=>c&&c[2]===z)||popular.find(c=>c[2]===z&&c[0]===zoneCity(z)[0])||zoneCity(z)
}
function metadata(c,ref,t){
 const [showDate,zone,diff,flags,place]=state.details,z=c[2]
 const [relative,short,gmt]=state.variants
 let label=''
 if(zone&&(short||!place||!c[1])){
  label=new Intl.DateTimeFormat(locale,{timeZone:z,timeZoneName:short?'short':'long'}).formatToParts(t).find(p=>p.type==='timeZoneName')?.value||z
 }
 const left=(flags?flag(c):'')+[place&&c[1]?desc(c):'',label].filter(Boolean).join(' · ')
 const delta=Math.floor(local(t,z)/86400000)-Math.floor(local(Date.now(),z)/86400000)
 const day=relative?new Intl.RelativeTimeFormat(locale,{numeric:'auto'}).format(delta,'day'):date(t,z)
 const gap=gmt?'GMT'+difference(offset(t,z)):ref&&c!==ref?difference(offset(t,z)-offset(t,ref[2])):''
 const highlighted=showDate?'<b class="date-highlight">'+esc(day)+'</b>':''
 return [left,(diff?gap:'')+(highlighted?(diff?' | ':'')+highlighted:'')]
}
function preference(k,v){
 const scroll=main.scrollTop
 if(typeof k==='number'){
  state.details[k]=v!==2
  if(k<3)state.variants[k]=v===1
 }else state[k]=k==='suggest'?!state.suggest:v
 save();displayPage();main.scrollTop=scroll
}
function toggleRow(title,key,on){
 return '<button class="item" role="switch" aria-checked="'+on+'" onclick="preference('+key+','+(on?2:0)+')"><span>'+title+'</span><i></i></button>'
}
function displayPage(){
 const c=currentPlace(),ref=state.cities[0],t=live?Date.now():instant

 let sample=t
 if(page==='slider'&&state.slider===1){
  while(!workday(c,new Date(local(sample,c[2]))))sample+=86400000
 }
 const [left,right]=metadata(c,ref,sample),d=new Date(local(sample,c[2]))
 const caption=page==='slider'&&state.slider===1?' · '+date(sample,c[2]):''
 const preview='<h3>'+L('Preview','معاينة')+caption+'</h3><article><div class="pair"><button class="city" disabled>'+esc(name(c))+'</button><button class="clock" disabled>'+clock(sample,c[2])+'</button></div><div class="line meta"><span>'+esc(left)+'</span><span>'+right+'</span></div>'+
 (state.slider===3?'':'<input type="range" disabled max="1439" value="'+(d.getUTCHours()*60+d.getUTCMinutes())+'" style="--track:'+track(c,sample)+'">')+'</article>'
 let html=preview
 if(page==='details'){
  const labels=fields(),off=L('Off','إيقاف')
  const choices=[[L('Exact','محدد'),L('Relative','نسبي')],[L('Full','كامل'),L('Short','مختصر')],[L('Ahead/Behind','تقدّم أو تأخر'),L('GMT offset','فرق غرينتش')]]
  choices.forEach((pair,i)=>{
   const selected=state.details[i]?+state.variants[i]:2
   html+='<h3>'+labels[i]+'</h3><div class="segments">'+[...pair,off].map((x,j)=>'<button aria-pressed="'+(selected===j)+'" onclick="preference('+i+','+j+')">'+x+'</button>').join('')+'</div>'
   if(i===1)html+='<p>'+L('Country replaces the full zone name for cities.','تظهر الدولة بدل اسم المنطقة الزمنية الكامل للمدن.')+'</p>'
   if(i===2&&ref)html+='<p>'+L('Compared with','بالمقارنة مع')+' '+esc(name(ref))+'</p>'
  })
  html+=toggleRow(labels[3],3,state.details[3])+toggleRow(labels[4],4,state.details[4])
 }else html=sliderSettings(preview)
 main.innerHTML='<div class="preferences">'+html+'</div>'
}
function sliderSettings(preview){
 const list=sliders()
 list[2]+=' · '+L('Standard','قياسي')
 list[3]+=' · '+L('Off','إيقاف')
 let html=[3,2,0,1].map(i=>'<button class="item" aria-pressed="'+(state.slider===i)+'" onclick="preference(\'slider\','+i+')"><span>'+list[i]+'</span>'+(state.slider===i?'<b class="accent">✓</b>':'')+'</button>').join('')
 html+=preview+toggleRow(L('Best time','أفضل وقت'),"'suggest'",state.suggest)
 html+='<p>'+L('For two or more places, suggest a shared 30-minute meeting or the closest compromise.','لمكانين أو أكثر، نقترح موعدًا مشتركًا لمدة 30 دقيقة أو أقرب بديل مناسب.')+'</p>'
 if(state.slider===1){
  html+='<p>'+L('Working hours follow each place’s local workdays.','ساعات العمل حسب أيام الدوام والتوقيت المحلي لكل مكان.')+'</p>'
  for(const k of ['start','end'])html+='<button class="item" onclick="hours()"><span>'+(k==='start'?L('Start','البداية'):L('End','النهاية'))+'</span><bdi class="accent">'+pad(state[k])+':00</bdi>›</button>'
 }
 return html
}
function suggestion(){
 if(!state.suggest||items.length<2)return ''
 const ref=state.cities[0],slot=meeting(instant,items,state.start,state.end)
 const title=slot.worst?L('Closest compromise','أقرب بديل'):L('Best time','أفضل وقت')
 return '<button class="item" onclick="setTime('+slot.time+')">'+icon('clock')+'<span>'+title+'<small>'+esc(name(ref))+' · '+date(slot.time,ref[2])+'</small></span><bdi class="accent">'+clock(slot.time,ref[2])+'</bdi>›</button>'
}
function hours(){
 sheet(L('Working hours','ساعات العمل'),[[L('Save','حفظ'),()=>{
  const a=+$('#start').value,b=+$('#end').value
  if(b<=a)return notify(L('End must follow start','اختر نهاية بعد البداية'))
  state.start=a;state.end=b;state.slider=1;save();if(page==='slider')displayPage();else go(page)
 }]],L('Local hours in every city','الساعات المحلية في كل مدينة'),['start','end'].map((k,i)=>'<label>'+(i?L('End','النهاية'):L('Start','البداية'))+'<select id="'+k+'">'+Array.from({length:24},(_,j)=>'<option value="'+(j+i)+'" '+(j+i===state[k]?'selected':'')+'>'+pad(j+i)+':00</option>').join('')+'</select></label>').join(''))
}
function settings(){
 let html='',handlers=[]
 function row(k,label,fn,value='',cls=''){
  const i=handlers.push(fn)-1
  html+='<button class="item '+cls+'" data-id="'+i+'">'+icon(k)+'<span>'+esc(label)+'</span><em>'+esc(value)+'</em>›</button>'
 }
 if(typeof Native.pin==='function')row('grid',L('Home screen widgets','أدوات الشاشة الرئيسية'),()=>sheet('Timeora',[[L('First city','أول مدينة'),()=>Native.pin(true)],[L('First three cities','أول ثلاث مدن'),()=>Native.pin(false)]],L('Uses saved order and live time','حسب ترتيب الحفظ والوقت الفعلي')))
 html+='<h3>'+L('Display','العرض')+'</h3>'
 const lang=L('Language','اللغة')
 row('lines',lang,()=>{
  const entries=Object.entries(languages)
  sheet(lang,entries.map(([k,n])=>[n,()=>{
  state.lang=k
  locale=k==='auto'?navigator.language.split('-')[0]:k
  state.ar=locale==='ar'
  regions[2]=new Intl.DisplayNames([locale],{type:'region'})
  save();go('settings')
  }]))
  const english=new Intl.DisplayNames(['en'],{type:'language'})
  const buttons=$('section').querySelectorAll('button')
  entries.forEach(([k,n],i)=>{
   const button=buttons[i],selected=k===(state.lang||'auto')
   button.className='language'
   button.setAttribute('aria-pressed',String(selected))
   button.innerHTML='<span>'+(k==='auto'?'Automatic':english.of(k))+'</span><bdi lang="'+k+'">'+n+'</bdi><span>'+(selected?'✓':'')+'</span>'
  })
 },languages[state.lang||'auto'])
 function option(k,title,list,sym){row(sym,title,()=>options(k,title,list),list[state[k]])}
 option('theme',L('Appearance','المظهر'),themes(),'sun')
 const format=L('Time format','تنسيق الوقت'),formats=[L('12 hour','12 ساعة'),L('24 hour','24 ساعة')]
 row('clock',format,()=>sheet(format,formats.map((label,i)=>[
  (!!state.mil===!!i?'✓ ':'')+label,()=>change('mil',!!i)
 ])),formats[+!!state.mil])
 row('sun',L('Clock appearance','مظهر الساعة'),()=>go('appearance'),L('Customize','تخصيص'))
 row('lines',L('Place details','تفاصيل المكان'),()=>go('details'))
 row('settings',L('Time slider','شريط الوقت'),()=>go('slider'),sliders()[state.slider])
 row('clock',L('Working hours','ساعات العمل'),hours,pad(state.start)+':00 – '+pad(state.end)+':00')
 row('lines',L('Row density','كثافة الصفوف'),()=>change('compact',!state.compact),state.compact?L('Compact','مضغوط'):L('Standard','قياسي'))
 option('sort',L('Sort order','الترتيب'),sorts(),'sort')
 row('grid',G(7),manageGroups,String(state.groups.length))
 row('grid',T(1),localMenu,state.home?name(state.home):state.locationMode==='gps'?'GPS':state.locationMode==='network'?(sources[locale]||sources.en).split('|')[1]:state.locationMode==='phone'?localZone():T(10))
 html+='<h3>'+T(3)+'</h3>'
 row('share',T(4),exportBackup)
 row('grid',T(5),()=>Native.backup(''))
 html+='<h3>'+L('Privacy','الخصوصية')+'</h3>'
 row('grid',L('About','حول التطبيق'),()=>sheet('Timeora v1.0.3',[],L('Offline · No ads or analytics','دون إنترنت أو إعلانات أو تتبع')+'\n'+data()[0].toLocaleString(locale)+' '+L('places','مكان')+' · '+data()[1].length+' '+L('regions','دولة وإقليم')+'\nGeoNames · geonames.org · CC BY 4.0\n'+L('Daylight is approximate. Time rules follow your device.','ضوء النهار تقريبي وقواعد التوقيت تتبع جهازك.')),'Timeora v1.0.3')
 row('remove',L('Remove all saved places','حذف كل الأماكن المحفوظة'),()=>sheet(L('Remove all saved places?','حذف كل الأماكن المحفوظة؟'),[[L('Delete','حذف'),()=>{state.cities=[];save();go('home')},'danger']],L('Your settings will stay unchanged.','لن تتغير إعداداتك.')),'','danger')
 main.innerHTML=html
 main.querySelectorAll('button').forEach(b=>b.onclick=handlers[b.dataset.id])
}
function appearance(){
 const sizes=[L('Small','صغير'),L('Default','افتراضي'),L('Large','كبير'),L('Extra large','كبير جدًا')]
 const colors=[L('Cyan','سماوي'),L('Gold','ذهبي'),L('Violet','بنفسجي')]
 let html='<h3>'+L('Clock and city text size','حجم الساعة والمدينة')+'</h3><div class="segments">'+sizes.map((x,i)=>'<button aria-pressed="'+((state.fontScale??1)===[.9,1,1.15,1.3][i])+'" onclick="setAppearance(\'fontScale\','+[.9,1,1.15,1.3][i]+')">'+x+'</button>').join('')+'</div>'
 html+='<h3>'+L('Clock highlight color','لون إبراز الوقت')+'</h3><div class="segments">'+colors.map((x,i)=>'<button class="swatch swatch-'+['cyan','gold','violet'][i]+'" aria-pressed="'+((state.colorway||0)===i)+'" onclick="setAppearance(\'colorway\','+i+')">'+x+'</button>').join('')+'</div>'
 html+='<p>'+L('The selected city keeps the reference time. Its date and the matching dates in other cities use the highlight color.','تحتفظ المدينة المحددة بوقت المرجع. يظهر تاريخها والتواريخ الموافقة في المدن الأخرى بلون الإبراز.')+'</p><h3>'+L('Preview','معاينة')+'</h3>'
 const c=state.cities[0]||popular[0]
 html+='<article class="time-source"><div class="pair"><button class="city" disabled>'+esc(name(c))+'</button><button class="clock" disabled>'+clock(instant,c[2])+'</button></div><div class="line meta"><span>'+esc(desc(c))+'</span><span class="date-highlight">'+date(instant,c[2])+'</span></div></article>'
 main.innerHTML=html
}
function setAppearance(key,value){state[key]=value;save();go('appearance')}
function receive(){
 const raw=Native.link()
 if(!raw||raw.length>50000)return
 try{
  const u=new URL(raw),t=Number(u.searchParams.get('t')),cities=JSON.parse(u.searchParams.get('places'))
  if(u.protocol!=='timeora:'||u.host!=='compare'||!Number.isFinite(t)||Math.abs(t)>5e12||!Array.isArray(cities)||!cities.length||cities.length>200)return
  for(const c of cities){
   if(!Array.isArray(c)||c.length>8||typeof c[0]!=='string'||typeof c[1]!=='string'||!/^([A-Z]{2})?$/.test(c[1])||typeof c[2]!=='string'||!known(c[2])||!c.every(v=>v===null||typeof v==='string'||typeof v==='number'))return
  }
  sheet(L('Add shared places?','إضافة الأماكن المشتركة؟'),[[L('Add','إضافة'),()=>{for(const c of cities)if(!state.cities.some(x=>same(c,x)))state.cities.push(c);save();setTime(t)}]],cities.map(name).join(', '))
 }catch{}
}
go('home');receive()
setInterval(()=>{if(live&&!drag&&overlay.hidden&&page==='home'){instant=Date.now();update()}},10000)
