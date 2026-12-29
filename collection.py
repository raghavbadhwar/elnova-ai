"""Line drawings for the three service families and site footer."""
from math import sin,cos,pi

def drawings(root):
    for index,colour in enumerate(['#284ac7','#087463','#6345a4']):
        paths=[]
        for i in range(48):
            u=i/47
            if index==0:
                # A travelling sound wave.
                points=[]
                for j in range(101):
                    t=j/100
                    x=460*t-20
                    y=96+sin(3*pi*t+.8+u*3.5)*sin(pi*t)**2*75+(u-.5)*12
                    points.append(f'{x:.1f},{y:.1f}')
                d='M'+' '.join(points)
            elif index==1:
                # Two braided loops.
                points=[]
                for j in range(121):
                    t=j*pi/60
                    x=210+(149+30*u)*cos(t)+12*sin(u*pi)
                    y=96+(47+22*u)*sin(2*t)+(u-.5)*54*cos(t)
                    points.append(f'{x:.1f},{y:.1f}')
                d='M'+' '.join(points)+'Z'
            else:
                # A stack of rotated, rounded glass plates.
                a=1.2*u-.6
                dots=[]
                for j in range(85):
                    t=j*pi/42
                    x=105*cos(t)/(abs(cos(t))**.58+.00001)
                    y=105*sin(t)/(abs(sin(t))**.58+.00001)
                    dots.append(f'{210+x*cos(a)-y*sin(a):.1f},{96+.32*(x*sin(a)+y*cos(a))+82*(u-.5):.1f}')
                d='M'+' '.join(dots)+'Z'
            paths.append(f'<path d="{d}" opacity="{.48+.45*sin(pi*u):.2f}"/>')
        art=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 192" fill="none" stroke="{colour}" stroke-width=".95">{"".join(paths)}</svg>'
        (root/f'family-{index}.svg').write_text(art)
    paths=[]
    for i in range(38):
        u=i/37
        paths.append(f'<path d="M-50 {50+65*u:.1f} C280 {150-135*u:.1f} 420 {15+179*u:.1f} 770 {74+24*u:.1f} S1250 {-84+295*u:.1f} 1650 {95-68*u:.1f}"/>')
    (root/'tide.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 145" preserveAspectRatio="none" fill="none" stroke="#425abc" stroke-width=".85">'+''.join(paths)+'</svg>')
