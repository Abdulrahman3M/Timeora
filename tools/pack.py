"""Subdivide large GeoNames blocks and keep each asset below 64 MiB."""
import json,gzip
from pathlib import Path
from collections import defaultdict
p=Path('core/assets')
n,c,index=json.loads((p/'catalog.json').read_text(encoding='utf8'))
new={}
part=0
def output():
    return (p/f'geo{part}.bin').open('wb')
out=output()
def emit(k,rows):
    global part,out
    small=rows if len(rows)<=1600 else rows[:100]+[r for r in rows[100:] if k in r[8]]
    raw=json.dumps(small,ensure_ascii=False,separators=(',',':')).encode()
    blob=gzip.compress(raw,compresslevel=5,mtime=0)
    if out.tell()+len(blob)>64*1024**2:
        out.close()
        part+=1
        out=output()
    new[k]=[part,out.tell(),len(blob)]
    out.write(blob)
    if len(rows)>1600 and not k.startswith('@'):
        groups=defaultdict(list)
        for row in rows:
            for sub in set(s[:len(k)+1] for s in row[8] if s.startswith(k) and len(s)>len(k)):
                groups[sub].append(row)
        for sub,group in groups.items(): emit(sub,group)
        new[k].append(1)
with (p/'places.bin').open('rb') as src:
    for key,(pos,size) in index.items():
        src.seek(pos)
        rows=json.loads(gzip.decompress(src.read(size)))
        if len(rows)>1600:
            groups=defaultdict(list)
            for row in rows:
                for sub in set(s[:3] for s in row[8] if s.startswith(key) and len(s)>2):
                    groups[sub].append(row)
            emit(key,rows[:100]+[r for r in rows[100:] if key in r[8]])
            new[key].append(1)
            for sub,group in groups.items(): emit(sub,group)
        else: emit(key,rows)
out.close()
(p/'catalog.json').write_text(json.dumps([n,c,new],ensure_ascii=False,separators=(',',':')),encoding='utf8')
(p/'places.bin').unlink()

