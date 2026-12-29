"""Small, self-contained editorial prints for the Elnova field notes."""
from math import sin, pi
from pathlib import Path

palettes = [
    ('d8e6e4','164d5a','df693e'), ('f4e4ce','a04024','ffc079'),
    ('d5e1cf','174f4c','ec753f'), ('123944','9cccc5','ff9561'),
    ('e9e7d7','1b586e','e7784b'), ('c9dfe3','19576a','fff8e1'),
    ('f1dfcf','913c24','ee733c')
]

def print_art(i):
    paper,ink,sun=palettes[i-21]
    def circle(x,y,r):
        return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#{sun}" stroke="none"/>'
    def line(d):
        return f'<path d="{d}"/>'
    def rays(x,y,r):
        return ''.join(f'<circle cx="{x}" cy="{y}" r="{r+k*7}"/>' for k in range(22))
    if i==21:
        art=circle(445,104,61)
        for j in range(38):
            y=305-4*j
            art+=line(f'M-10 {y} H140 C300 {y} 282 {50+j*2} 282 -20')
            art+=line(f'M150 {y} C315 {y} 305 {355-j*4} 505 {355-j*4} H620')
    elif i==22:
        art=circle(316,150,109)
        for j in range(32):
            art+=line(f'M-5 {400-j*5}h120v-48h120v-48h120v-48h120v-48h140')
    elif i==23:
        art=rays(175,175,55)+rays(425,225,55)+circle(300,200,46)
    elif i==24:
        art=circle(300,200,66)
        for j in range(29):
            art+=line(f'M{-100+j*8} 200 Q300 {-230+j*11} {700-j*8} 200 Q300 {630-j*11} {-100+j*8} 200Z')
    elif i==25:
        art=circle(420,130,92)
        for j in range(18):
            art+=line(f'M{72+j*6} {145+j*10} l210 -98 218 73 -210 98Z')
    elif i==26:
        art=circle(325,149,94)
        for j in range(44):
            art+=line('M'+' '.join(f'{x},{230+4*j+sin(x/75+j/22)*65-x*.2:.1f}' for x in range(-5,615,6)))
    else:
        art=rays(265,188,27)+circle(265,188,54)
        for j in range(15):
            art+=line(f'M{370+j*4} {310-j*3}l128 128')
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400">
    <rect width="600" height="400" fill="#{paper}"/>
    <g fill="none" stroke="#{ink}" stroke-width="1.65">{art}</g></svg>'''

def build_prints(out: Path):
    for i in range(21,28):
        (out/f'print-{i}.svg').write_text(print_art(i))

