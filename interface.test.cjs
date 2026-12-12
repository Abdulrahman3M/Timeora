const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const asset=name=>fs.readFileSync('assets/'+name+'.js','utf8')
const code=asset('app')
const dict=vm.runInNewContext(asset('i18n')+';'+asset('locales')+';translations')
for(const [key,strings] of Object.entries(dict)){
 assert.deepEqual(Object.keys(strings),Object.keys(dict.es),key)
 assert(Object.values(strings).every(value=>value.trim()),key)
}
for(const lang of ['ru','uz','tg','tr'])assert(dict[lang])
const rows=[0,1,2].map(i=>({
 getBoundingClientRect:()=>({top:i*100,height:100}),offsetHeight:100,style:{},
 classList:{add(){},remove(){}},addEventListener(type,fn){this[type]=fn}
}))
let hold,draw,saves=0,removed=0
const env={
 main:{scrollTop:0,querySelectorAll:()=>rows,getBoundingClientRect:()=>({top:0,bottom:300})},
 state:{cities:['A','B','C'],sort:1},items:['B','C','A'],
 setTimeout(fn){hold=fn},clearTimeout(){hold=null},
 requestAnimationFrame(fn){draw=fn},cancelAnimationFrame(){draw=null},
 save(){saves++},render(){},remove(){removed++}
}
vm.runInNewContext(code.slice(code.indexOf('function bindRow'),code.indexOf('function update(')),env)
const el=rows[0]
env.bindRow(el,0)
function event(x,y,tagName='BUTTON'){
 const p={clientX:x,clientY:y}
 return {target:{tagName},touches:[p],changedTouches:[p],preventDefault(){}}
}
el.ontouchstart(event(180,50))
el.touchmove(event(50,50))
assert.equal(hold,null)
el.ontouchend(event(50,50))
assert.equal(removed,1)
el.ontouchstart(event(180,50,'INPUT'))
el.ontouchend(event(10,50))
assert.equal(removed,1)
for(const cancel of [true,false]){
 el.ontouchstart(event(180,50))
 hold()
 el.touchmove(event(160,249))
 draw()
 if(cancel){el.ontouchcancel();assert.equal(saves,0)}
 else el.ontouchend(event(160,249))
}
assert.deepEqual(env.state.cities,['C','A','B'])
assert.equal(env.state.sort,0)
assert.equal(saves,1)
console.log('Language keys and long-press, swipe, slider, cancel and reorder tests passed')
