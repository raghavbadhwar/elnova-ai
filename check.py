"""Check generated pages, local links, fragments and the verified request destination."""
import re
from industries import sectors
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import urlopen
import os
base='http://127.0.0.1:'+os.getenv('ELNOVA_PORT','8787')
pages={}
industry_paths=['/industries/'+sector[0]+'/' for sector in sectors.values()]
for url in Path('sources.txt').read_text().splitlines()+['/careers/']+industry_paths+[route.replace('/industries/','/demo/') for route in industry_paths]:
    path=urlsplit(url).path.rstrip('/')+'/'
    with urlopen(base+path) as res:
        pages[path]=res.read().decode()
    assert pages[path].count('<h1')==1,path
    ids=re.findall(r' id="([^"]+)"',pages[path])
    assert len(ids)==len(set(ids)),path
    for target in re.findall(r'aria-controls="([^"]+)"',pages[path]):
        assert target in ids,(path,target)
assert len(pages)==37
for slug,_,_,_,packages in sectors.values():
    path=f'/industries/{slug}/'
    assert pages[path].count('class="package"')==len(packages)
    for key,label,*_ in packages:
        assert f'href="{path}#{key}"' in pages['/']
        assert f'<summary id="{key}">{label}</summary>' in pages[path]
assets=set()
for path,html in pages.items():
    assert all(route in html.split("</header>")[0] for route in industry_paths)
    assets.update(re.findall(r'(?:src|srcset)="(/[^"]+)"',html))
    for href in re.findall('href="([^"]+)"',html):
        link=urlsplit(href)
        if link.scheme: continue
        if href.endswith(('.css','.svg','.woff2','audit-report.html','.pdf')):
            assets.add(href)
            continue
        target=pages[link.path or path]
        assert not link.fragment or f'id="{link.fragment}"' in target,(path,href)
    assert re.findall(r"<form[^>]*>",html)==['<form id="assessment">'] and 'googletagmanager' not in html
    assert 'https://docs.google.com/forms/d/e/1FAIpQLSc5fUVCRqW_BpFN3SJAnxsFbv1SrBgBRIx5E1vzsjSazxSJ_w/viewform' in html
    requests=re.findall(r'<a href="([^"]+)"[^>]+>Request a call',html)
    assert requests and all(dest==requests[0] and dest.startswith('https://docs.google.com/forms/') for dest in requests)
    if path.startswith('/services/') and path!='/services/':
        assert html.count('<details>')==1
assert sum('class="follow"' in page for page in pages.values())==8
assert '/ribbon.webp' in assets and '/finish.js' in assets
for path,html in pages.items():
    if path.count('/')==3 and path.startswith(('/blog/','/compare/')):
        assert 'class="exercise' in html and '/readings.js' in html,path
assert pages['/faq/'].count('<details>')==16
for href in re.findall(r'url\((/[^)]*)\)',Path('site/manual.css').read_text()):
    assets.add(href)
assets.add('/showroom/breakfast.webp')
for asset in assets:
    with urlopen(base+asset) as r: assert r.status==200
assert all('/edition.css' in html and '/manual.css' in html for html in pages.values())
assert len([src for src in assets if src.startswith('/editions/')])==7
assert all('/service-'+name+'.svg' in assets for name in ('reception','automation','systems'))
assert {f'/campaign/{s[0]}-{frame}.webp' for s in sectors.values() for frame in ('home','hall','portrait','detail')} <= assets
assert all(f'<link rel="canonical" href="https://elnovaai.com{path}">' in html for path,html in pages.items())
assert all('id="consult"' in html for html in pages.values())
assert Path('site/sitemap.xml').read_text().count('<url>') == len(pages)
assert Path('site/atelier/share.jpg').stat().st_size > 0
assert pages['/services/'].count('class="tour"')==3
assert pages['/']==Path('site/index.html').read_text()
study=Path('site/concepts/light.html')
if study.exists():
    assert pages['/']==study.read_text()
assert pages['/services/'].count('class="serviceLink"')==11
assert pages['/'].count('class="demoEntry"')==3
for route in industry_paths:
    workspace=route.replace('/industries/','/demo/')
    assert f'href="{workspace}"' in pages['/']
    assert '/showroom/day.js' in pages[workspace] and 'Watch it work' in pages[workspace]
    assert all(f'id="{part}"' in pages[workspace] for part in ('studio','pilot','calculator'))
    assert 'id="demo"' in pages[route] and 'id="scope"' in pages[route]
    assert '/flagship.js' in pages[route] and 'id="studio"' in pages[route]
    assert 'id="calculator"' in pages[route] and '/calculators.js' in pages[route]
    assert 'mailto:elnova@elnovaai.com?subject=' in pages[route]
    assert f'href="{route}#calculator"' in pages['/']
for i in range(6):
    assets.add(f'/showroom/{i}.webp')
assert 'PO 217' in pages['/services/document-intelligence/']
assert pages['/'].count('Try the demo →')==4
assert pages['/'].count('data-call=') == 3
assert '2–3 weeks' in pages['/audit/'] and 'Full fee credit' in pages['/audit/']
assert '0 — none' in Path('site/score.js').read_text()
print(f'{len(pages)} pages, internal links and anchors, request destination and {len(assets)} assets passed')
