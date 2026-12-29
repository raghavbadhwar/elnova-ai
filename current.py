"""Original engraving plates. The same bundle of lines splits, turns or rejoins at a handoff."""
from math import sin, cos, pi
from pathlib import Path

def paths(points, count=58, colour='#171816', weight=1.05):
    # Interpolate matching cubic curves, varying the spacing at the edges of the ribbon.
    start,end=points
    strokes=[]
    for i in range(count):
        t=i/(count-1)
        u=t-.058*sin(2*pi*t)
        pts=[round(a*(1-u)+b*u,1) for a,b in zip(start,end)]
        xy=' '.join(f'{v:g}' for v in pts[2:])
        strokes.append(f'<path d="M{pts[0]:g} {pts[1]:g}C{xy}"/>')
    return f'<g fill="none" stroke="{colour}" stroke-width="{weight}">'+''.join(strokes)+'</g>'

def save(name,box,art):
    Path('site/'+name+'.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}">{art}</svg>')

def plates():
    # All the strands share a single origin. The exit continues beyond the page.
    a=[95,532, 177,529,234,515,290,391, 359,213,355,54,497,57, 640,60,655,254,532,324, 390,406,150,222,206,151, 254,91,367,243,505,239, 644,235,689,111,830,104]
    b=[95,532, 253,532,348,556,428,393, 488,275,413,149,519,129, 604,113,704,243,605,353, 488,483,188,451,151,302, 120,180,251,141,441,327, 569,453,748,467,830,248]
    save('current','0 0 780 595',paths((a,b),41,weight=1.02)+'<circle cx="95" cy="532" r="6" fill="#171816"/>' )
    save('current-small','0 0 780 595',paths((a,b),19,weight=1.65)+'<circle cx="95" cy="532" r="9" fill="#171816"/>')
    for i in range(11):
        # Small editorial imprints built from distinct pairs of curves.
        def curve(t):
            pts=[]
            for j in range(7):
                x=j*54
                theta=(i+2)*pi/13
                phase=theta*j*.64 + t*(1.1+.33*(i%5))
                pts.extend([x,94+sin(phase)*63+cos(theta*j+t)*18])
            return pts
        save(f'imprint-{i}','0 0 324 190',paths((curve(0),curve(1)),27,weight=.95))
    for n in range(4):
        lines=''
        for i in range(21):
            d=i*2.4
            y=d+17
            curves=[f'M0 {y}H30 C74 {y} 45 {92-d} 94 {92-d}H132',
                f'M0 {y}C76 {y} 74 {109-y} 130 {109-y}',
                f'M0 {y}H{30+d}q22 0 22 22v{68-d}',
                f'M0 {y}Q{70-d} {y} {70-d} 48T140 {84-d}']
            lines+=f'<path d="{curves[n]}"/>'
        save(f'knot-{n}','0 0 130 100',f'<g stroke="#161615" fill="none" stroke-width="1.2">{lines}</g>')
