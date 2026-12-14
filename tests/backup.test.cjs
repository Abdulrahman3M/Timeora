const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const code=name=>fs.readFileSync(__dirname+'/../core/assets/'+name+'.js','utf8')
const languages=vm.runInNewContext('('+code('app').match(/const languages=(.*)/)[1]+')')
let exported,confirm,applied,alert
const sandbox={languages,known:z=>{try{new Intl.DateTimeFormat('en',{timeZone:z});return true}catch{return false}},
 state:{cities:[],lang:'en',mil:false,home:null,sort:0,theme:0,start:9,end:17,details:[true,true,true,true,true],slider:0,compact:false},Native:{backup:s=>exported=s},
 name:c=>c[0],L:s=>s,sheet:(title,options)=>confirm=options[0][1],notify:s=>alert=s,
 regions:[],locale:'en',save:()=>applied=true,go:()=>{}}
vm.createContext(sandbox)
vm.runInContext(['nearby','tools','backup'].map(code).join('\n;'),sandbox)
const {nearest,parseBackup,exportBackup,fileResult}=sandbox
assert.equal(nearest(24.45,54.38,1000)[0].country,'AE')
assert.equal(nearest(24.45,54.38,50000).length,0)
assert(vm.runInContext('zoneList.every(c=>known(c[2]))&&Object.values(labels).every(x=>x.split("|").length===11)',sandbox))
exportBackup()
assert.equal(parseBackup(exported).cities.length,0)
const data=JSON.parse(exported)
data.preferences.cities=[['London','GB','Europe/London',51,-0.1]]
fileResult('json:'+JSON.stringify(data))
assert.equal(applied,undefined)
confirm()
assert(applied)
exportBackup()
assert.deepEqual(JSON.parse(exported),data)
data.preferences.cities[0][2]='Missing/City'
assert.throws(()=>parseBackup(JSON.stringify(data)))
fileResult('json:invalid')
assert(alert)
if(process.argv[2]){
 const profile=fs.readFileSync(process.argv[2],'utf8')
 const prefs=parseBackup(profile)
 fileResult('json:'+profile)
 confirm()
 exportBackup()
 assert.deepEqual(JSON.parse(exported).preferences,JSON.parse(JSON.stringify(prefs)))
 console.log(prefs.cities.map(c=>c[0]).join(', '))
}
console.log('Backup round trip, validation and local suggestions passed')
const {offset}=require('../core/assets/time.js')
sandbox.normalize=s=>s.toLowerCase().replaceAll(' ','')
sandbox.Native={...sandbox.Native,transition:(z,t)=>JSON.stringify([offset(t,z)>-480])}
const pacific=sandbox.matchZones('pst')[0]
assert.equal(pacific[2],'America/Los_Angeles')
assert.equal(sandbox.matchZones('pdt')[0][7],pacific[7])
for(const [month,minutes,code] of [[0,-480,'PST'],[6,-420,'PDT']]){
 const t=Date.UTC(2026,month,15)
 assert.equal(offset(t,pacific[2]),minutes)
 assert.equal(sandbox.activeCode(pacific,t),code)
 assert.equal(offset(t,sandbox.matchZones('gst')[0][2]),240)
}
const groups=[{id:1,title:'Group 1',closed:true},{id:2,title:'Group 2',closed:false}]
const grouped=JSON.parse(exported)
Object.assign(grouped.preferences,{groups,grouped:true,foldOther:true,
 cities:Array.from({length:20},(_,i)=>['City '+i,'GB','Europe/London',51,0,null,null,null,i%3])})
fileResult('json:'+JSON.stringify(grouped))
confirm()
exportBackup()
assert.deepEqual(JSON.parse(exported),grouped)
grouped.preferences.cities[0][8]=7
assert.throws(()=>parseBackup(JSON.stringify(grouped)))
console.log('Group membership, partial folds, and invalid group checks passed')
