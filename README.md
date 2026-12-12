# The Outfit Edit

Shop-the-look pages for pinterest.com/outfitedit_daily.

- `looks.json` — all looks (newest first on the index)
- `build.py` — regenerates index.html and every look page
- `collage.js` — canvas collage maker (run in a pinterest.com tab)

#ad As an Amazon Associate I earn from qualifying purchases.

## User decision 12.12.2026 — OVERRIDES older instructions
- amazon.com (store pages) is blocked for Claude in Chrome. Do NOT try to open Amazon product pages or check stock/ratings.
- Every item links to an Amazon **search** with the tag: `https://www.amazon.com/s?k=<q>&tag=backyardhom03-20`. Each item in looks.json needs a `q` (generic search words, e.g. "women's satin pajama set"); `build.py` builds the links.
- New looks are built fully automatically: pick the pieces from current trend ideas (web search), write `role` + `q`; the picture is a style example. Page text says "Similar styles on Amazon"; never show brand, price or rating claims.
- `asin` / `name` stay only as internal notes for the collage picture.
