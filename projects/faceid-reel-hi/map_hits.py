"""Hinglish: copy the English sound hits through the inverse time warp (warp.json) as design-frame hits."""
import json, re
W = json.load(open('warp.json')); en = json.load(open('../faceid-reel/script.json')); hi = json.load(open('script.json'))
enp = {s['id']: s for s in json.load(open('../faceid-reel/project.json'))['scenes']}
clean = lambda w: re.sub(r"[^a-z0-9']", "", w.lower())
def inv(p, te):
    for i in range(1, len(p)):
        if te <= p[i][1]:
            a, b = p[i - 1], p[i]
            return a[0] + (te - a[1]) / max(1e-3, b[1] - a[1]) * (b[0] - a[0])
    return p[-1][0] + (te - p[-1][1])
for se, sh in zip(en['scenes'], hi['scenes']):
    p = W[se['id']]['pairs']; words = [clean(w) for w in se['text'].split()]; cues = enp[se['id']]['cues']
    out = []
    for h in se['hits']:
        te = h['frame'] if 'frame' in h else cues.get(f"i:{words.index(clean(h['word']))}") + h.get('offset', 0)
        hh = {k: v for k, v in h.items() if k not in ('word', 'offset')}; hh['frame'] = round(inv(p, te), 1); out.append(hh)
    sh['hits'] = out
json.dump(hi, open('script.json', 'w'), indent=2, ensure_ascii=False)
print(sum(len(s['hits']) for s in hi['scenes']), 'hits mapped')
