"""Elnova's drawing plates. Cubic curves, ruled paper and registration marks."""
from math import sin,cos,pi
from pathlib import Path
ink='#0e414b'
blue='#257586'
copper='#db663a'
def plate(n):
    a=['''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 620" fill="none">
<defs>
<linearGradient id="sea" x2="1" y2=".48"><stop stop-color="#87b8b4"/><stop offset=".29" stop-color="#196677"/><stop offset=".6" stop-color="#072f43"/><stop offset=".82" stop-color="#257789"/><stop offset="1" stop-color="#88bbb6"/></linearGradient>
<linearGradient id="rust" x2=".8" y2="1"><stop stop-color="#ff9762"/><stop offset="1" stop-color="#cf4e26"/></linearGradient>
<pattern id="dots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".85" fill="#1a4b51"/></pattern>
</defs>''']
    def line(path,color=ink,w=1,extra=''):
        a.append(f'<path d="{path}" stroke="{color}" stroke-width="{w}" {extra}/>')
    def dot(x,y,r,color=copper):
        a.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{color}"/>')
    def ring(x,y,r,dash='2 5'):
        a.append(f'<circle cx="{x}" cy="{y}" r="{r}" stroke="{ink}" stroke-width=".8" stroke-dasharray="{dash}"/>')
    a.append('<g opacity=".46">')
    ring(392,308,265)
    ring(392,308,215,'1 4')
    line('M24 308H730M392 12V602M127 76V550M657 76V550M84 116H699M84 500H699',ink,.6,'stroke-dasharray="3 5"')
    for x,y in [(127,116),(392,43),(657,116),(127,500),(392,573),(657,500),(127,308),(657,308)]:
        line(f'M{x-6} {y}h12m-6 -6v12')
    a.append('</g>')
    if n==1:
        dot(510,158,91,'url(#rust)')
        dot(238,413,126,'url(#dots)')
        for j in range(67):
            t=j/66
            line(f'M{25+48*t:.1f} {404+136*t:.1f} C{208+t*160:.1f} {531-84*t:.1f} {126+150*t:.1f} {74-65*t:.1f} 366 {89+184*t:.1f} S{386+217*t:.1f} {648-82*t:.1f} {686+40*t:.1f} {381-149*t:.1f}','url(#sea)',1.08)
        for j in range(47):
            t=j/46
            line(f'M{27+14*t:.1f} {321+75*t:.1f} C{189-106*t:.1f} {64+135*t:.1f} {267+56*t:.1f} {567-115*t:.1f} 452 {525-178*t:.1f} S519 {171+t*240:.1f} 742 {132+63*t:.1f}','url(#sea)',.94)
        line('M30 450C265 526 214 40 392 117S464 587 730 344',copper,2)
        dot(127,428,6);dot(392,117,6)
    elif n==2:
        dot(374,309,216,'url(#dots)')
        for k in range(3):
            a.append(f'<g transform="translate({k*95-63} {k*66-54})">')
            for j in range(43):
                d=j*3
                line(f'M{214+d} 195l130 -72 188 103v202l-130 72 -188 -103Z',[blue,ink,'#5d988d'][k],1.65)
            a.append('</g>')
        dot(512,226,58,'url(#rust)')
    elif n==3:
        dot(399,309,110,'url(#rust)')
        for j in range(145):
            angle=j*2*pi/145
            a.append(f'<ellipse cx="392" cy="{220+37*sin(angle*3):.1f}" rx="{150+43*cos(angle*3):.1f}" ry="175" transform="rotate({j*360/145:.2f} 392 308)" stroke="url(#sea)" stroke-width="1.1"/>')
    elif n in (12,33,19):
        for k in range({12:3,33:4,19:2}[n]):
            a.append(f'<g transform="translate({135+k*58} {206-k*43}) skewY(-14)">')
            line('M0 0H315V365H0Z',ink,1,'fill="#f8f8f2"')
            for j in range(42):
                line(f'M24 {35+j*7}h{(140 if j%7==0 else 259) if n!=19 else 90+j*4}',blue,2 if j%7==0 else .7)
            a.append('</g>')
        dot(340,272,98,'url(#rust)')
        ring(340,272,113)
        for j in range(8):line(f'M277 {242+j*9}h{76 if j%3==0 else 126}','white',2)
    elif n==14:
        # Two cycles meet at the point where ownership changes hands.
        for j in range(52):
            for x,colour in [(275,blue),(510,ink)]:
                a.append(f'<circle cx="{x}" cy="308" r="{64+2.4*j:.1f}" stroke="{colour}" stroke-width="1.12"/>')
        dot(392,308,48,'url(#rust)')
        ring(392,308,65)
    elif n==17:
        for k in range(4):
            x=146+120*k
            y=325-72*k
            line(f'M{x} {y}h155v185H{x}Z',blue,1.4,'fill="#f8f8f3"')
            for j in range(20):
                line(f'M{x+18} {y+26+7*j}h{74 if j%5==0 else 112}',ink,2 if j%5==0 else .8)
            dot(x+125,y+150,18)
        line('M274 550L670 312',ink,1,'stroke-dasharray="4 4"')
    elif n==20:
        dot(230,355,137,'url(#dots)')
        for j in range(60):
            r=62+j*2.4
            a.append(f'<circle cx="335" cy="257" r="{r:.1f}" stroke="url(#sea)" stroke-width="1.2"/>')
        for j in range(26):
            line(f'M{433+j*3} {436-j*2}l152 132',ink,1.35)
        dot(335,257,54,'url(#rust)')
    elif n in (10,11,15):
        for k in range(3):
            y=130+175*k if n!=11 else 265
            for j in range(38):
                z=j*2
                end=268+z if n==10 else (530-y+z if n==15 else 130+175*k+z)
                line(f'M62 {y+z} H142 C{305+j*2} {y+z} {197+j*2} {265+z} 363 {265+z} S{515-j} {end} 640 {end} h54', [blue,'#699c95',ink][k],1.1)
            dot(62,y+37,9)
        dot(393,303,41,'url(#rust)')
    elif n==13:
        for j in range(45):
            d=j*3
            line(f'M108 {156+d}l225 -108 225 108 -225 108Z',ink,1.15)
            line(f'M215 {338+d}l225 -108 225 108 -225 108Z',blue,1.15)
        dot(390,284,51,'url(#rust)')
    elif n==16:
        for j in range(95):
            x=108+6*j
            y=int(225+80*sin(j*.12+n)+60*cos(j*.055)-j)
            line(f'M{x} {y}V{470+int(46*sin(j*.12))}',blue if j%12 else ink,3)
        dot(493,209,92,'url(#rust)')
        line('M95 429L290 234L390 334L660 64',ink,2)
    else:
        dot(392,308,220,'url(#dots)')
        for j in range(96):
            r=j*1.54
            x=392+65*sin(j/32+n)
            a.append(f'<ellipse cx="{x:.1f}" cy="308" rx="{95+r:.1f}" ry="{44+r:.1f}" transform="rotate({j+n*20} 392 308)" stroke="url(#sea)" stroke-width="1.45"/>')
        dot(392,308,40,'url(#rust)')
    return ''.join(a)+'</svg>'
def build_plates(out):
    for n in [1,2,3,4,9,33,*range(10,21)]:
        (out/f'plate-{n}.svg').write_text(plate(n))
if __name__=='__main__':
    build_plates(Path('site'))
