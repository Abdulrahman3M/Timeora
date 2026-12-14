(() => {
  const call = (method, ...args) => prompt('Timeora', JSON.stringify([method,...args]))
  window.Native = Object.freeze({
    load:()=>call('load')||'{}', save:value=>call('save',value),
    phoneZone:()=>call('zone'), zones:()=>call('zones'),
    catalog:()=>call('catalog'), block:(...args)=>call('block',...args),
    transition:(...args)=>call('transition',...args),
    allowed:()=>call('allowed')==='1', detect:mode=>call('detect',mode),
    link:()=>call('link'), send:(...args)=>call('send',...args),
    backup:data=>call('backup',data),
    pickTime(h,m,military,light,lang){
      const dialog=document.createElement('dialog')
      dialog.style='border:0;border-radius:18px;padding:24px;color:var(--text);background:var(--row)'
      const input=document.createElement('input')
      input.type='time'
      input.value=[h,m].map(v=>String(v).padStart(2,'0')).join(':')
      input.style='font-size:24px;display:block;margin-bottom:20px'
      dialog.append(input)
      for(const [label,value] of [[lang==='ar'?'إلغاء':'Cancel',''],[lang==='ar'?'تطبيق':'Apply','ok']]){
        const button=document.createElement('button')
        button.textContent=label
        button.style='padding:12px;color:var(--a)'
        button.onclick=()=>dialog.close(value)
        dialog.append(button)
      }
      dialog.onclose=()=>{
        dialog.remove()
        if(dialog.returnValue==='ok'&&input.value) finishTime(...input.value.split(':').map(Number))
        else finishTime()
      }
      document.body.append(dialog)
      dialog.showModal()
    }
  })
})()
