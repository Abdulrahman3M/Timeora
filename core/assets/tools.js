const labels={
 en:'Use Approximate Location|Select Your City|No Reliable City Match|Backup and Restore|Export Settings and Places|Import Backup|Replace Current Settings and Places?|Backup Saved|Could Not Read or Save Backup|Time Zones|Automatic',
 ar:'استخدام الموقع التقريبي|اختر مدينتك|تعذّر تحديد المدينة بدقة|النسخ الاحتياطي والاستعادة|تصدير الإعدادات والأماكن|استيراد نسخة احتياطية|استبدال الإعدادات والأماكن الحالية؟|حُفظت النسخة الاحتياطية|تعذّرت قراءة النسخة أو حفظها|المناطق الزمنية|تلقائي',
 ru:'Использовать примерное местоположение|Выберите город|Город не определён|Резервные копии|Экспорт настроек и мест|Импорт копии|Заменить настройки и места?|Копия сохранена|Ошибка чтения или записи|Часовые пояса|Автоматически',
 uz:'Taxminiy joylashuvdan foydalanish|Shaharingizni tanlang|Shahar aniqlanmadi|Zaxiralash va tiklash|Sozlamalar va joylarni eksport qilish|Zaxirani import qilish|Sozlamalar va joylar almashtirilsinmi?|Zaxira saqlandi|O‘qish yoki yozish xatosi|Vaqt mintaqalari|Avtomatik',
 tg:'Истифодаи ҷойгиршавии тахминӣ|Шаҳрро интихоб кунед|Шаҳр муайян нашуд|Нусхабардорӣ ва барқарорсозӣ|Содироти танзимот ва маконҳо|Воридоти нусха|Танзимот ва маконҳо иваз шаванд?|Нусха захира шуд|Хатои хондан ё сабт|Минтақаҳои вақт|Худкор',
 tr:'Yaklaşık konumu kullan|Şehrinizi seçin|Şehir belirlenemedi|Yedekle ve geri yükle|Ayarları ve yerleri dışa aktar|Yedeği içe aktar|Ayarlar ve yerler değiştirilsin mi?|Yedek kaydedildi|Yedek okunamadı veya yazılamadı|Saat dilimleri|Otomatik',
 es:'Usar ubicación aproximada|Elige tu ciudad|Ciudad no identificada|Copia y restauración|Exportar ajustes y lugares|Importar copia|¿Reemplazar ajustes y lugares?|Copia guardada|Error al leer o guardar|Zonas horarias|Automático',
 fr:'Utiliser la position approximative|Choisir une ville|Ville non identifiée|Sauvegarde et restauration|Exporter les réglages et lieux|Importer une sauvegarde|Remplacer les réglages et lieux ?|Sauvegarde enregistrée|Erreur de lecture ou écriture|Fuseaux horaires|Automatique',
 de:'Ungefähren Standort verwenden|Stadt wählen|Stadt nicht erkannt|Sichern und wiederherstellen|Einstellungen und Orte exportieren|Sicherung importieren|Einstellungen und Orte ersetzen?|Sicherung gespeichert|Fehler beim Lesen oder Speichern|Zeitzonen|Automatisch',
 pt:'Usar localização aproximada|Escolha sua cidade|Cidade não identificada|Backup e restauração|Exportar configurações e locais|Importar backup|Substituir configurações e locais?|Backup salvo|Erro ao ler ou salvar|Fusos horários|Automático',
 it:'Usa posizione approssimativa|Scegli città|Città non identificata|Backup e ripristino|Esporta impostazioni e luoghi|Importa backup|Sostituire impostazioni e luoghi?|Backup salvato|Errore di lettura o scrittura|Fusi orari|Automatico',
 id:'Gunakan lokasi perkiraan|Pilih kota|Kota tidak dikenali|Cadangkan dan pulihkan|Ekspor pengaturan dan lokasi|Impor cadangan|Ganti pengaturan dan lokasi?|Cadangan disimpan|Gagal membaca atau menyimpan|Zona waktu|Otomatis',
 zh:'使用大致位置|选择城市|无法确定城市|备份与恢复|导出设置和地点|导入备份|替换当前设置和地点？|备份已保存|无法读取或保存备份|时区|自动',
 ja:'おおよその位置情報を使用|都市を選択|都市を特定できません|バックアップと復元|設定と場所を書き出す|バックアップを読み込む|設定と場所を置き換えますか？|保存しました|読み込みまたは保存に失敗|時間帯|自動',
 ko:'대략적인 위치 사용|도시 선택|도시를 찾지 못했습니다|백업 및 복원|설정과 장소 내보내기|백업 가져오기|설정과 장소를 바꿀까요?|백업 저장됨|읽기 또는 저장 실패|시간대|자동',
 uk:'Приблизне місцезнаходження|Виберіть місто|Місто не визначено|Резервування та відновлення|Експорт налаштувань і місць|Імпорт копії|Замінити налаштування та місця?|Копію збережено|Помилка читання або запису|Часові пояси|Автоматично'
}
const T=i=>(labels[locale]||labels.en).split('|')[i]
// Both seasonal abbreviations resolve to the same regional clock.
const families=[
 ['GST','Gulf Standard Time','Asia/Dubai'],
 ['PT','Pacific Time','America/Los_Angeles','PST','PDT','Pacific Standard Time','Pacific Daylight Time'],
 ['ET','Eastern Time','America/New_York','EST','EDT','Eastern Standard Time','Eastern Daylight Time'],
 ['CT','Central Time','America/Chicago','CST','CDT','Central Standard Time','Central Daylight Time'],
 ['CST','China Standard Time','Asia/Shanghai'],
 ['MT','Mountain Time','America/Denver','MST','MDT','Mountain Standard Time','Mountain Daylight Time'],
 ['GMT','United Kingdom','Europe/London','GMT','BST','Greenwich Mean Time','British Summer Time'],
 ['CET','Central Europe','Europe/Paris','CET','CEST','Central European Time','Central European Summer Time'],
 ['EET','Eastern Europe','Europe/Athens','EET','EEST','Eastern European Time','Eastern European Summer Time'],
 ['AST','Arabia Standard Time','Asia/Riyadh'],
 ['AT','Atlantic Time','America/Halifax','AST','ADT','Atlantic Standard Time','Atlantic Daylight Time'],
 ['IST','India Standard Time','Asia/Kolkata'],['PKT','Pakistan Standard Time','Asia/Karachi'],
 ['UZT','Uzbekistan Time','Asia/Tashkent'],['TJT','Tajikistan Time','Asia/Dushanbe'],
 ['MSK','Moscow Time','Europe/Moscow'],['TRT','Türkiye Time','Europe/Istanbul'],
 ['JST','Japan Standard Time','Asia/Tokyo'],['KST','Korea Standard Time','Asia/Seoul'],
 ['SGT','Singapore Time','Asia/Singapore'],['HKT','Hong Kong Time','Asia/Hong_Kong'],
 ['AET','Sydney','Australia/Sydney','AEST','AEDT','Australian Eastern Standard Time','Australian Eastern Daylight Time'],
 ['NZT','New Zealand','Pacific/Auckland','NZST','NZDT','New Zealand Standard Time','New Zealand Daylight Time'],
 ['HST','Hawaii Standard Time','Pacific/Honolulu'],['SAST','South Africa Standard Time','Africa/Johannesburg'],
 ['BRT','Brasília Time','America/Sao_Paulo'],['NPT','Nepal Time','Asia/Kathmandu'],
 ['AKT','Alaska','America/Anchorage','AKST','AKDT','Alaska Standard Time','Alaska Daylight Time'],
 ['ACT','Adelaide','Australia/Adelaide','ACST','ACDT','Australian Central Standard Time','Australian Central Daylight Time'],
 ['WET','Lisbon','Europe/Lisbon','WET','WEST','Western European Time','Western European Summer Time'],
 ['EGT','Egypt','Africa/Cairo','EET','EEST','Eastern European Time','Eastern European Summer Time'],
 ['IT','Israel','Asia/Jerusalem','IST','IDT','Israel Standard Time','Israel Daylight Time']
]
const zoneList=families.map(([code,title,z])=>[code,'',z,null,null,title,'','region:'+z])
const familyFor=c=>c[7]==='region:'+c[2]?families.find(f=>f[2]===c[2]):null
const summerCache=new Map()
function activeCode(c,t){
 const f=familyFor(c)
 if(!f||!f[3]||c[0]!==f[0]||c[6])return c[0]
 const cached=summerCache.get(c[2])
 if(cached?.t===t)return cached.code
 const [dst]=JSON.parse(Native.transition(c[2],t))
 const code=dst===undefined?f[0]:dst?f[4]:f[3]
 summerCache.set(c[2],{t,code})
 return code
}
function matchZones(k){
 return zoneList.filter((c,i)=>known(c[2])&&families[i].some((value,j)=>j!==2&&(j===0||j===3||j===4?normalize(value)===k:normalize(value).includes(k))))
}
function zoneLabel(c){
 const f=familyFor(c)
 return f?.[3]?f[3]+' / '+f[4]+' · '+f[1]:c[5]
}
function nearest(lat,lon,accuracy){
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||accuracy>20000)return []
 const list=[]
 for(let x=Math.floor(lat)-1;x<=Math.floor(lat)+1;x++){
  for(let y=Math.floor(lon)-2;y<=Math.floor(lon)+2;y++){
   for(const [country,index,a,b] of nearbyGrid[x+','+y]||[]){
    const distance=111*Math.hypot(a-lat,(b-lon)*Math.cos(lat*Math.PI/180))
    if(distance<=45)list.push({country,index,distance})
   }
  }
 }
 return list.sort((a,b)=>a.distance-b.distance)
}
let detected=null,localOptions=[]
function localZone(){
 const z=Native.phoneZone()
 return known(z)?z:device
}
function cityOptions(){
 const z=localZone()
 const choices=(cityChoices[z]||[]).map(([cc,i])=>readBlock('@'+cc)[i])
 return [...new Map([...localOptions,...popular.filter(c=>c[2]===z),...choices].filter(Boolean).map(c=>[normalize(c[0]),c])).values()]
}
function located(lat,lon,accuracy){
 if(state.home?.[2]===localZone())return
 const candidates=nearest(lat,lon,accuracy)
 localOptions=candidates.slice(0,5).map(r=>readBlock('@'+r.country)[r.index]).filter(c=>c&&known(c[2]))
 detected=localOptions[0]?.[2]===localZone()?localOptions[0]:null
 if(page==='details'||page==='slider')return displayPage()
 if(page==='settings'){notify(detected?name(detected):T(2));return}
 if(page!=='add')return
 if(!detected)notify(T(2))
 if(!$('#query').value)search()
}
function localRows(){
 const zone=localZone()
 const city=detected||state.home
 const mainZone=zoneList.find(c=>c[2]===zone)||[zone,'',zone,null,null]
 const local=city&&city[2]===zone?city:null
 return '<h3>'+L('Your time zone','منطقتك الزمنية')+'</h3>'+showResults(local?[mainZone,local]:[mainZone])+
 '<button class="item accent" onclick="localMenu()">'+T(1)+'  ›</button>'
}
const sources={
 en:'Phone Time Zone|Network Location',ar:'منطقة الهاتف الزمنية|الموقع عبر الشبكة',ru:'Часовой пояс телефона|По сети',
 uz:'Telefon vaqt mintaqasi|Tarmoq orqali',tg:'Минтақаи вақти телефон|Тавассути шабака',tr:'Telefon saat dilimi|Ağ üzerinden',
 es:'Zona del teléfono|Ubicación por red',fr:'Fuseau du téléphone|Position par réseau',de:'Telefonzeitzone|Netzwerkstandort',
 pt:'Fuso do telefone|Localização pela rede',it:'Fuso del telefono|Posizione di rete',id:'Zona waktu ponsel|Lokasi jaringan',
 zh:'手机时区|网络位置',ja:'端末の時間帯|ネットワーク位置情報',ko:'휴대전화 시간대|네트워크 위치',uk:'Часовий пояс телефона|Через мережу'
}
function localMenu(){
 const [phone,network]=(sources[locale]||sources.en).split('|')
 function select(mode,city=null){
  state.locationMode=mode;state.home=city;detected=null;localOptions=[]
  save();Native.detect(city?'phone':mode)
  if(!city&&mode!=='phone')notify((mode==='gps'?'GPS':mode==='network'?network:T(10))+' …')
  if(page==='add')search()
  else settings()
 }
 const modes={phone:phone+' · '+localZone(),auto:T(10)+' · '+T(0),network,gps:'GPS'}
 sheet(T(1),[...Object.entries(modes).map(([key,title])=>[
  (!state.home&&key===(state.locationMode||'auto')?'✓ ':'')+title,()=>select(key)
 ]),...cityOptions().map(c=>[(state.home&&same(c,state.home)?'✓ ':'')+flag(c)+name(c),()=>select('phone',c.slice(0,8))])],localZone())
}
function allZones(){sheet(T(9),zoneList.filter(c=>known(c[2])).map(c=>[name(c)+' · '+zoneLabel(c)+' (UTC'+difference(offset(instant,c[2]))+')',()=>pick(results.push(c)-1)]))}

