"""Validate packed blocks and multilingual city lookups without extracting them."""
from pathlib import Path
import gzip,json
assets=Path('core/assets')
count,countries,index=json.loads((assets/'catalog.json').read_text(encoding='utf8'))
files={p.name:p.open('rb') for p in assets.glob('geo*.bin')}
def block(key):
    part,pos,size=index[key][:3]
    f=files[f'geo{part}.bin']
    f.seek(pos)
    return gzip.decompress(f.read(size))
for k in index:
    assert block(k).startswith(b'[['), k
for cc in countries: assert '@'+cc in index
for term,zone in [('dubai','Asia/Dubai'),('القاهره','Africa/Cairo'),('wensleydale','Australia/Melbourne'),('jerseycity','America/New_York'),('kathmandu','Asia/Kathmandu')]:
    key=term[:2]
    while len(index[key])>3 and len(key)<len(term):
        key=term[:len(key)+1]
    assert any(zone==row[2] and term in row[8] for row in json.loads(block(key))),term
print(count,'places',len(countries),'regions',len(index),'verified blocks')
