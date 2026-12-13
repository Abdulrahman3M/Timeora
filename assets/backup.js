// Only copy supported preferences. Device grants and detected coordinates never travel.
function parseBackup(text){
 const input=JSON.parse(text)
 if(input?.format!=='Timeora'||input.schema!==1)throw Error('schema')
 const data=input.preferences
 function check(condition){if(!condition)throw Error('invalid preferences')}
 function number(n,max){return Number.isInteger(n)&&n>=0&&n<=max}
 const ids=new Set([0])
 const groups=data.groups??[]
 check(Array.isArray(groups))
 for(const g of groups){
  check(number(g.id,1000000000)&&!ids.has(g.id))
  check(typeof g.title==='string'&&g.title.trim()&&g.title.length<=60&&typeof g.closed==='boolean')
  ids.add(g.id)
 }
 const grouped=data.grouped??false,foldOther=data.foldOther??false
 check(typeof grouped==='boolean'&&typeof foldOther==='boolean')
 function place(c){
  check(Array.isArray(c)&&c.length>=5&&c.length<=9)
  if(c.length===9)check(ids.has(c[8]))
  check(typeof c[0]==='string'&&c[0].trim()&&c[0].length<=512)
  check(typeof c[1]==='string'&&/^([A-Z]{2})?$/.test(c[1]))
  check(typeof c[2]==='string'&&c[2].length<=100&&known(c[2]))
  for(const i of [3,4])check(c[i]===null||(Number.isFinite(c[i])&&Math.abs(c[i])<=(i===3?90:180)))
  for(const s of c.slice(5,8))check(s===null||(typeof s==='string'&&s.length<=512))
  return c
 }
 check(Array.isArray(data.cities))
 check(Object.hasOwnProperty.call(languages,data.lang)&&typeof data.lang==='string')
 check(number(data.theme,2)&&number(data.slider,3)&&number(data.sort,4))
 check(number(data.start,23)&&number(data.end,24)&&data.start<data.end)
 check(typeof data.compact==='boolean'&&typeof data.mil==='boolean')
 check(Array.isArray(data.details)&&data.details.length===5&&data.details.every(x=>typeof x==='boolean'))
 const variants=data.variants??[false,false,false],suggest=data.suggest??false
 check(Array.isArray(variants)&&variants.length===3&&variants.every(x=>typeof x==='boolean')&&typeof suggest==='boolean')
 const locationMode=data.locationMode||'auto'
 check(['phone','auto','network','gps'].includes(locationMode))
 return {variants,suggest,cities:data.cities.map(place),home:data.home===null?null:place(data.home),locationMode,groups,grouped,foldOther,
  lang:data.lang,mil:data.mil,compact:data.compact,theme:data.theme,slider:data.slider,
  sort:data.sort,start:data.start,end:data.end,details:data.details}
}
function exportBackup(){
 try{
  const preferences=parseBackup(JSON.stringify({format:'Timeora',schema:1,preferences:state}))
  Native.backup(JSON.stringify({format:'Timeora',schema:1,preferences}))
 }catch{notify(T(8))}
}
function fileResult(value){
 if(value==='saved')return notify(T(7))
 try{
  if(!value.startsWith('json:'))throw Error()
  const next=parseBackup(value.slice(5))
  const preview=[languages[next.lang],next.cities.length+' '+L('places','مكان'),...next.cities.slice(0,8).map(name)]
  if(next.cities.length>8)preview.push('…')
  sheet(T(6),[[L('Apply','تطبيق'),()=>{
   Object.assign(state,next)
   locale=state.lang==='auto'?navigator.language.split('-')[0]:state.lang
   state.ar=locale==='ar'
   regions[2]=new Intl.DisplayNames([locale],{type:'region'})
   detected=null;localOptions=[];instant=Date.now();live=true
   save();go('home')
  }]],preview.join('\n'))
 }catch{notify(T(8))}
}
