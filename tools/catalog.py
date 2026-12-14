"""Build an offline, prefix-indexed GeoNames catalogue. Run from project root."""
import gzip, json, re, sqlite3, sys, unicodedata, zipfile
from pathlib import Path
w = Path('Work-Space')
w.mkdir(exist_ok=True)
source = w / ('world.zip' if '--world' in sys.argv else 'cities.zip')
admin = dict(line.split('\t')[:2] for line in (w/'admin.txt').read_text(encoding='utf8').splitlines())
fold = str.maketrans('أإآىة','ااايه')
def key(s):
    return ''.join(c for c in unicodedata.normalize('NFD',s.lower().translate(fold)) if c.isalnum())
def encode(x):
    return json.dumps(x,ensure_ascii=False,separators=(',',':'))
db = sqlite3.connect(w/'sort.db')
db.executescript('pragma journal_mode=off;pragma temp_store=memory;drop table if exists t;create table t(k text,p int,v text,c text)')
countries=set()
count=0
with zipfile.ZipFile(source) as z, z.open('allCountries.txt' if '--world' in sys.argv else 'cities500.txt') as f:
    for line in f:
        a=line.decode().split('\t')
        if a[6]!='P' or a[7] in ('PPLH','PPLQ','PPLW') or not a[17] or not a[8]: continue
        c=a[8]
        countries.add(c)
        count+=1
        arabic=next((n for n in a[3].split(',') if re.match('[ء-ي]',n)),'')
        names=list(dict.fromkeys(key(n) for n in (a[1],a[2],arabic) if n))
        value=encode([a[1],c,a[17],round(float(a[4]),4),round(float(a[5]),4),admin.get(c+'.'+a[10],''),arabic,a[0],names])
        pop=int(a[14] or 0)+(100000000 if a[7]=='PPLC' else 0)
        db.executemany('insert into t values(?,?,?,?)',[(k,pop,value,c if i==0 else '') for i,k in enumerate(dict.fromkeys(n[:2] for n in names))])
db.commit()
index={}
with open(w/'places.bin','wb') as out:
    def emit(k,rows):
        start=out.tell()
        out.write(gzip.compress(('['+','.join(rows)+']').encode(),compresslevel=5,mtime=0))
        index[k]=[start,out.tell()-start]
    import itertools
    for k,g in itertools.groupby(db.execute('select k,v from t order by k,p desc'),lambda row:row[0]):
        emit(k,[r[1] for r in g])
    for c,g in itertools.groupby(db.execute("select c,v from t where c<>'' order by c,p desc"),lambda row:row[0]):
        emit('@'+c,[r[1] for r in itertools.islice(g,100)])
Path('core/assets').mkdir(exist_ok=True)
(w/'places.bin').replace('core/assets/places.bin')
Path('core/assets/catalog.json').write_text(encode([count,sorted(countries),index]),encoding='utf8')
print(count,len(countries),out.name)
