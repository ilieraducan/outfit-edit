"""Builds the Outfit Edit site from looks.json.
Usage: python3 build.py   (run inside the repo folder; writes index.html + one page per look)
"""
import json, html, urllib.parse

TAG = 'backyardhom03-20'
SITE = 'https://ilieraducan.github.io/outfit-edit/'
looks = json.load(open('looks.json'))
looks_newest = sorted(looks, key=lambda l: l['date'], reverse=True)

def page(title, desc, body, og=''):
    return f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)}</title><meta name="description" content="{html.escape(desc)}">
<meta property="og:title" content="{html.escape(title)}"><meta property="og:description" content="{html.escape(desc)}">{og}
<link rel="stylesheet" href="style.css"></head><body>
<header><a class="brand" href="./">The Outfit Edit</a></header>{body}
<footer>#ad &middot; As an Amazon Associate I earn from qualifying purchases. Product photos are style examples; links open Amazon search results for similar items in stock.<br>&copy; 2026 The Outfit Edit &middot; <a href="https://www.pinterest.com/outfitedit_daily/">Follow us on Pinterest</a></footer></body></html>"""

def looks_grid(skip=None, limit=None):
    s = '<div class="looks">'
    n = 0
    for l in looks_newest:
        if l['slug'] == skip:
            continue
        s += (f'<a href="{l["slug"]}.html"><img src="{l["hero"]}" alt="{html.escape(l["name"])} outfit" loading="lazy">'
              f'{html.escape(l["name"])}</a>')
        n += 1
        if limit and n >= limit:
            break
    return s + '</div>'

for l in looks:
    cards = ''
    for it in l['items']:
        # Search link (user decision 12.12.2026): always shows in-stock items; no exact product, price or rating claims.
        url = 'https://www.amazon.com/s?' + urllib.parse.urlencode({'k': it['q'], 'tag': TAG})
        cards += (f'<div class="card"><a href="{url}" rel="sponsored nofollow noopener" target="_blank">'
                  f'<img src="{it["img"]}" alt="{html.escape(it["role"])} style idea" loading="lazy"></a>'
                  f'<div class="role">{html.escape(it["role"])}</div><p class="name">Similar styles on Amazon</p>'
                  f'<a class="btn" href="{url}" rel="sponsored nofollow noopener" target="_blank">Shop similar on Amazon</a></div>')
    body = (f'<main><h1 style="text-align:center">{html.escape(l["name"])}</h1>'
            f'<p class="sub" style="text-align:center">{html.escape(l["lead"])}</p>'
            f'<img class="hero" src="{l["hero"]}" alt="{html.escape(l["alt"])}"><div class="grid">{cards}</div>'
            f'<div class="more"><h2>More looks to shop</h2></div>{looks_grid(l["slug"], 12)}</main>')
    t = f'Shop the Look: {l["name"]} | The Outfit Edit'
    open(f'{l["slug"]}.html', 'w').write(page(t, l['lead'], body, f'<meta property="og:image" content="{l["hero"]}">'))

body = ('<main><h1 style="text-align:center">Affordable outfit ideas you can shop</h1>'
        '<p class="sub" style="text-align:center">Pick a look, then shop similar pieces on Amazon in one tap.</p>'
        f'<div style="height:20px"></div>{looks_grid()}</main>')
open('index.html', 'w').write(page('The Outfit Edit | Affordable Outfit Ideas to Shop',
     "Affordable outfit ideas: winter, holiday party, travel, work and men's looks you can shop on Amazon.", body))
print('built', len(looks), 'looks')
