import os, html
import sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from guides_data import G
CSS="""<style>:root{--bg:#F6F3EE;--ink:#1E2925;--ink2:#44514C;--sage:#4F7F6E;--sage-d:#3B6556;--soft:#E4EEE9}@media(prefers-color-scheme:dark){:root{--bg:#1C1A17;--ink:#F3EEE7;--ink2:#C9CFCB;--sage:#7FB09E;--sage-d:#9CC8B7;--soft:#25302B}}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:19px/1.6 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}.w{max-width:640px;margin:0 auto;padding:20px 20px 40px}a{color:var(--sage-d)}h1{font:600 2rem/1.2 Georgia,serif;margin:12px 0}h2{font:600 1.35rem Georgia,serif;margin:28px 0 6px}p{color:var(--ink2);margin:0 0 12px}.brand{font:700 1.1rem Georgia,serif;letter-spacing:.14em;text-decoration:none}.cta{display:flex;align-items:center;justify-content:center;min-height:56px;border-radius:999px;background:var(--sage);color:#fff;font-weight:700;text-decoration:none;margin:24px 0}.box{background:var(--soft);border-radius:22px;padding:16px 20px;margin-top:28px}.small{font-size:.9rem}ul.l{padding-left:20px}ul.l li{margin:8px 0}@media(max-width:420px){h1{font-size:1.7rem}}</style>"""
def page(slug,title,desc,secs):
    def sec(h,t):
        out=f"<h2>{html.escape(h)}</h2>";items=[]
        def flush():
            nonlocal out,items
            if items: out+='<ul class="l">'+"".join(f"<li>{html.escape(x)}</li>" for x in items)+"</ul>";items=[]
        for para in ([t] if isinstance(t,str) else t):
            if para.startswith("- "): items.append(para[2:])
            else: flush(); out+=f"<p>{html.escape(para)}</p>"
        flush(); return out
    body="".join(sec(h,t) for h,t in secs)
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{html.escape(title)} | Kindstart</title><meta name="description" content="{html.escape(desc)}"><link rel="canonical" href="https://kleinstephen843-jpg.github.io/forma/guides/{slug}.html"><meta property="og:title" content="{html.escape(title)}"><meta property="og:description" content="{html.escape(desc)}"><meta property="og:image" content="https://kleinstephen843-jpg.github.io/forma/marketing/og.png"><link rel="icon" href="../icons/icon.svg">{CSS}</head><body><div class="w"><a class="brand" href="../welcome.html">Kindstart</a><h1>{html.escape(title)}</h1><p>{html.escape(desc)}</p>{body}<a class="cta" href="../?src=guide-{slug}">Make my free plan</a><div class="box small"><b>Good to know.</b> This guide is general wellness information, not medical advice. Talk to your doctor before starting a new exercise program or changing how you eat.</div><p class="small" style="margin-top:20px"><a href="./">More guides</a> · <a href="../privacy.html">Privacy</a></p></div></body></html>"""
os.makedirs("guides",exist_ok=True)
for g in G: open(f"guides/{g[0]}.html","w").write(page(*g))
idx="".join(f'<li><a href="{g[0]}.html"><b>{html.escape(g[1])}</b></a><br><span class="small">{html.escape(g[2])}</span></li>' for g in G)
open("guides/index.html","w").write(f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Guides | Kindstart</title><meta name="description" content="Plain, kind guides on strength, protein, balance and calories."><link rel="icon" href="../icons/icon.svg">{CSS}</head><body><div class="w"><a class="brand" href="../welcome.html">Kindstart</a><h1>Guides</h1><p>Plain, kind advice you can use today.</p><ul class="l" style="list-style:none;padding:0">{idx}</ul></div></body></html>""")
