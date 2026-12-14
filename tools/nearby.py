"""Build a compact grid for the offline approximate-city suggestions."""
import json,gzip,math
from pathlib import Path
a=Path('core/assets')
_,codes,idx=json.loads((a/'catalog.json').read_text(encoding='utf8'))
grid={}
byZone={}
for code in codes:
    part,pos,length=idx['@'+code][:3]
    with (a/f'geo{part}.bin').open('rb') as f:
        f.seek(pos)
        rows=json.loads(gzip.decompress(f.read(length)))
    for i,row in enumerate(rows):
        cell=f'{math.floor(row[3])},{math.floor(row[4])}'
        grid.setdefault(cell,[]).append([code,i,row[3],row[4]])
        choices=byZone.setdefault(row[2],[])
        if len(choices)<6: choices.append([code,i])
(a/'nearby.js').write_text('const nearbyGrid='+json.dumps(grid,separators=(',',':'))+'\nconst cityChoices='+json.dumps(byZone,separators=(',',':'))+'\n',encoding='utf8')
print(len(grid),len(byZone),byZone.get('Asia/Dubai'))
