"""Rebuild the isolated design review from the current homepage."""
from pathlib import Path
import re
folder=Path('site/concepts')
home=Path('studio/preceding-home.html').read_text()
call=re.search(r'<a href="https://docs.google.com/.*?</a>',home)[0]
cards=[]
for key,letter,title,headline,description,layer in [
('glass','A','Invisible infrastructure','Automate work<br>across the tools<br>you already use.','Teal threads travel through clear glass. A single copper strand traces the path of a request across systems.','threads'),
('paper','B','Contemporary surrealism','From paperwork<br>to <i>workflow.</i>','A continuous paper form curls into an orderly stack. Oxblood, soft ivory and oversized editorial type give the work a tactile presence.','ribbon'),
('light','C','Atmospheric intelligence','Many systems.<br>One workflow.','Light passes through a sequence of aligned openings. A translucent foreground brings the three stages of delivery into view.','')]:
    front=f'<img class="front" src="{layer}.png" alt="">' if layer else ''
    pitch='Elnova connects your existing systems and automates everyday workflows, from invoice approvals to sales follow-ups.'
    hero=f'''<section class="campaign"><img class="back" src="{key}.png" alt="">
    {front}<div class="wrap"><div class="message"><div class="tag">AI automation &amp; engineering</div>
    <h1>{headline}</h1><p>{pitch}</p><div class="actions">{call}<a class="go" href="#workflows">See how it works ↓</a></div></div></div>
    </section>'''
    strip='''<nav class="path" aria-label="Our approach"><a href="/audit/"><span>01</span> Audit the process ↗</a><a href="/services/"><span>02</span> Build the workflow ↗</a><a href="/services/team-enablement/"><span>03</span> Hand over to your team ↗</a></nav>'''
    html=home[:home.index('<section class="hero')]+hero+strip+home[home.index('<section id="workflows"'):]
    html=html.replace('class="p1"',f'class="p1 {key}"').replace('</head>','<link rel="stylesheet" href="campaign.css"></head>').replace('<title>',f'<title>{letter} · {title} | ')
    html=html.replace('<footer>', '<footer><div class="wrap"><a href="./">← Compare all three concepts</a></div>')

    if key == 'light': key = 'light-study'
    (folder/f'{key}.html').write_text(html)
    cards.append(f'''<article><a href="{key}.html"><h2><b>{letter}</b> {title} <span>↗</span></h2>
    <div class="screen"><iframe inert aria-hidden="true" tabindex="-1" title="{title}" src="{key}.html"></iframe></div></a>
    <p>{description}</p><a class="open" href="{key}.html">Explore {letter} full size ↗</a></article>''')
(folder/'index.html').write_text('''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Elnova AI · Homepage studies</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f4f3ef;color:#172d32;font:16px Helvetica,Arial,sans-serif;padding:3vw}
header,h2,nav{display:flex;align-items:center}header{justify-content:space-between;flex-wrap:wrap;gap:18px;border-bottom:1px solid #c6cecb;padding-bottom:24px}
small{font:11px monospace;text-transform:uppercase;letter-spacing:.14em}h1{font-weight:450;font-size:clamp(30px,3.3vw,60px);letter-spacing:-.055em;margin:10px 0 0}
main{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2vw;margin:2.6vw 0}
h2{font-size:clamp(16px,1.42vw,28px);font-weight:500;letter-spacing:-.035em;gap:10px;margin:0 0 18px}h2 span{margin-left:auto}b{font:14px monospace;color:#9b4325}
.screen{overflow:hidden;position:relative;box-shadow:0 6px 24px #102a3110;outline:1px solid #102a3117}
iframe{display:block;position:absolute;border:0;transform-origin:0 0;pointer-events:none}
a{color:inherit;text-decoration:none;display:block}a:hover h2,.open:hover{color:#984524}.open,footer a{display:inline-block;font-size:14px;text-decoration:underline;text-underline-offset:5px}
p{max-width:48ch;font-size:clamp(15px,1.05vw,19px);color:#45575b;line-height:1.5;margin:1.5em 0 1em}
nav{border:1px solid #c2cbc7;padding:4px;border-radius:8px}button{cursor:pointer;color:inherit;font:14px Helvetica,Arial;background:none;border:none;border-radius:5px;padding:11px 17px}button[aria-pressed=true]{color:white;background:#172d32}
footer{border-top:1px solid #c6cecb;padding:22px 0}
article{display:flex;flex-direction:column}.open{margin-top:auto}
@media(min-width:721px) and (max-width:1100px){h2{font-size:14px;gap:5px;min-height:36px}body{padding:2vw}p{font-size:14px}}
@media(max-width:720px){main{grid-template-columns:1fr;gap:44px;margin:30px 0}body{padding:5vw}h2{font-size:21px}p{margin-top:18px}}
</style>
<header><div><small>Elnova AI　/　Private design review</small><h1>Three homepage studies</h1></div><nav aria-label="Preview width"><button aria-pressed="true">Desktop</button><button aria-pressed="false">Mobile</button></nav></header><main>'''+''.join(cards)+'''</main><footer><a href="/">View the current homepage ↗</a></footer>
<script>
const buttons=[...document.querySelectorAll('button')]
function resize(){
 const mobile=buttons[1].getAttribute('aria-pressed')==='true'
 for(const frame of document.querySelectorAll('iframe')){
 const width=mobile?390:1280,height=mobile?880:1040
 const box=frame.parentElement
 box.style.maxWidth=mobile?'390px':'none'
 const scale=box.clientWidth/width
 box.style.height=height*scale+'px'
 frame.width=width
 frame.height=height
 frame.style.transform='scale('+scale+')'
 }
}
buttons.forEach(b=>b.onclick=()=>{buttons.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));resize()})
new ResizeObserver(resize).observe(document.querySelector('main'))
resize()
</script></html>''')
