const formats=new Map()
function local(t,z){
 if(!formats.has(z))formats.set(z,new Intl.DateTimeFormat('en-GB',{timeZone:z,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}))
 const p={}
 for(const part of formats.get(z).formatToParts(t))p[part.type]=+part.value
 return Date.UTC(p.year,p.month-1,p.day,p.hour%24,p.minute)
}
const offset=(t,z)=>(local(t,z)-Math.floor(t/60000)*60000)/60000
function resolveTime(wall,z){
 const offsets=new Set([-36,0,36].map(h=>offset(wall+h*3600000,z)))
 return [...offsets].map(m=>wall-m*60000).filter(t=>local(t,z)===wall).sort((a,b)=>a-b)
}
function difference(m){
 return (m<0?'−':'+')+Math.floor(Math.abs(m)/60)+':'+String(Math.abs(m)%60).padStart(2,'0')
}
// Approximate solar altitude using the equation of time and solar declination.
function sunlight(t,z,lat,lon){
 const date=new Date(local(t,z))
 const day=(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate())-Date.UTC(date.getUTCFullYear(),0,0))/86400000
 const r=Math.PI/180,g=2*Math.PI*(day-1)/365
 const {sin,cos,acos}=Math
 const eq=229.18*(.000075+.001868*cos(g)-.032077*sin(g)-.014615*cos(2*g)-.040849*sin(2*g))
 const dec=.006918-.399912*cos(g)+.070257*sin(g)-.006758*cos(2*g)+.000907*sin(2*g)-.002697*cos(3*g)+.00148*sin(3*g)
 const angle=(cos(90.833*r)-sin(lat*r)*sin(dec))/(cos(lat*r)*cos(dec))
 if(angle>=1)return [0,0]
 if(angle<=-1)return [0,1440]
 const noon=(720-4*lon-eq+offset(t,z)+1440)%1440
 const span=4*acos(angle)/r
 return [noon-span,noon+span]
}
function overlap(t,zones,start,end){
 for(let u=Math.ceil(t/900000)*900000;u<t+48*3600000;u+=900000){
  if(zones.every(z=>{const m=((local(u,z)%86400000)+86400000)%86400000/60000;return m>=start*60&&m+30<=end*60}))return u
 }
 return null
}
const weekends=new Map()
function workday(c,d){
 const region=c[1]||'US'
 if(!weekends.has(region)){
  const info=new Intl.Locale('en-'+region)
  weekends.set(region,info.getWeekInfo?.().weekend||info.weekInfo?.weekend||[6,7])
 }
 return !weekends.get(region).includes(d.getUTCDay()||7)
}
// Search quarter-hour starts for a 30-minute meeting. Minimize the worst
// deviation first, then the total deviation across all places.
function meeting(t,places,start,end){
 const first=Math.ceil(t/900000)*900000
 let best=null
 for(let h=0;h<168;h++){
  const base=Math.floor(first/3600000)*3600000+h*3600000
  const walls=places.map(c=>local(base,c[2]))
  for(let q=0;q<4;q++){
   if(base+q*900000<first)continue
   let worst=0,total=0
   for(let i=0;i<places.length;i++){
    const d=new Date(walls[i]+q*900000),m=d.getUTCHours()*60+d.getUTCMinutes()
    const penalty=Math.max(0,start*60-m,m+30-end*60)+(workday(places[i],d)?0:1440)
    worst=Math.max(worst,penalty);total+=penalty
    if(best&&worst>best.worst)break
   }
   if(!best||worst<best.worst||worst===best.worst&&total<best.total)best={time:base+q*900000,worst,total}
   if(!worst)return best
  }
 }
 return best
}
if(typeof module!=='undefined')module.exports={local,offset,resolveTime,difference,sunlight,overlap}
