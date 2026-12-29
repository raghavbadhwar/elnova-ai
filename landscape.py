"""Original panoramic relief illustration. Optional offline renderer."""
import numpy as np
from PIL import Image, ImageDraw
import random
random.seed(7)
rng=np.random.default_rng(73)
W,H=3200,1600
x=np.linspace(0,1,W)
y=np.linspace(0,1,H)[:,None]
def noise(n,m):
    return np.asarray(Image.fromarray(rng.normal(size=(m,n)).astype('f')).resize((W,H),Image.Resampling.BICUBIC))
def col(s):return np.array(list(bytes.fromhex(s)))
def mix(a,b,t):return col(a)+(col(b)-col(a))*np.clip(t,0,1)[...,None]
sky=mix('cfdef5','fff9eb',y*1.45+.25-.29*x)
cloud=noise(10,80)+noise(25,160)*.5+noise(50,320)*.2
sky+=np.maximum(cloud-.7,0)[...,None]*4
sun=((x-.761)**2+((y-.324)/2)**2)<.064**2
sky[sun]=mix('ff9063','ffd399',np.broadcast_to((y-.22)*4,sun.shape)[sun])
def ridge(pts,light,dark,rough,depth):
    # Sweep a succession of craggy contours toward the viewer
    base=np.interp(x,*zip(*pts))
    def profile(n):
        return np.interp(x,np.linspace(0,1,n),rng.normal(size=n))
    base+=rough*sum(profile(12*2**k)*.53**k for k in range(9))
    old=base*H
    t=np.arange(W)
    roll=profile(13)*.65
    for i in range(depth):
        idx=np.clip(t+(i*(.38+roll*.38)).astype(int),0,W-1)
        line=base[idx]*H+i*1.65
        if i%3==0:
            r=profile(420)
        line+=r*1.6
        slope=np.gradient(line)
        v=np.clip(.48+.22*slope+.24*roll+.24*i/depth,0,1)
        shade=mix(light,dark,v)
        start=np.maximum(0,np.minimum(old,line).astype(int))
        end=np.minimum(H,line.astype(int)+3)
        for j in range(0,min(24,max(end-start))):
            ok=start+j<end
            sky[start[ok]+j,t[ok]]=shade[ok]
        old=line
    for k,h in enumerate(old):
        if h<H:sky[int(h):,k]=col(dark)
ridge([(0,.9),(.38,.86),(.54,.61),(.59,.59),(.66,.43),(.685,.47),(.74,.39),(.79,.48),(.93,.27),(1,.34)],'f8f6ed','acc5e5',.017,175)
ridge([(0,.87),(.36,.94),(.51,.71),(.57,.68),(.64,.56),(.68,.6),(.71,.55),(.76,.49),(.79,.51),(.86,.36),(.885,.4),(.925,.32),(1,.47)],'dce8fa','648fcf',.018,218)
ridge([(0,.81),(.22,.92),(.44,.86),(.58,.77),(.68,.69),(.77,.57),(.82,.61),(.93,.49),(1,.4)],'84b1ef','346ac3',.013,170)
ridge([(0,.84),(.2,.99),(.49,.94),(.65,.81),(.72,.8),(.88,.65),(1,.58)],'437bcb','1949a0',.01,120)
def forest(pts,c,size):
    h=np.interp(x,*zip(*pts))*H
    h+=sum(np.interp(x,np.linspace(0,1,n),rng.normal(size=n))*270/n for n in [25,61,130,360])
    for k,a in enumerate(h):
        sky[int(a):,k]=col(c)
        if random.random()<.4:
            z=int(random.uniform(.1,1)*size)
            for j in range(z):
                w=int(j*random.uniform(.05,.19))
                if 0<int(a)-z+j<H:sky[int(a)-z+j,max(0,k-w):k+w+1]=col(c)
forest([(0,.86),(.12,.91),(.23,.98),(.46,1.02),(.67,.9),(.8,.81),(1,.69)],'133d89',27)
forest([(0,.92),(.3,1.08),(.63,1.02),(.83,.9),(1,.78)],'102f68',63)
forest([(0,1.09),(.75,1.06),(.88,.97),(1,.87)],'0a214c',132)
sky+=rng.normal(size=(H,W,1))*4.8
im=Image.fromarray(np.uint8(sky.clip(0,255)))
d=ImageDraw.Draw(im)
for a,b,s in [(583,359,9),(625,329,14),(652,345,8),(600,392,6),(683,290,6),(640,376,5)]:
    u,v=a*3.2,b*1.6
    d.polygon([(u-s*1.7,v-s*.45),(u-s*.7,v-s*.44),(u,v),(u+s*.5,v-s*.55),(u+s*1.6,v-s*.8),(u+s*.6,v-s*.35),(u,v+s*.35),(u-s*.8,v-s*.25)],fill='#142849')
im.save('site/range.webp',quality=89)
im.resize((1600,800),Image.Resampling.LANCZOS).save('site/range-small.webp',quality=86)
