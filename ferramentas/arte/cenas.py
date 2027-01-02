from lib import *
import cv2, sys
OUT='/home/claude/piloto-src/out'
TINTA=(24,14,18)
def warp(im,seed,amp=3):
    a=np.asarray(im,dtype='float32'); h,w=a.shape[:2]
    dx=(noise(h,w,16,seed=seed)-.5)*2*amp+(noise(h,w,5,seed=seed+1)-.5)*amp; dy=(noise(h,w,16,seed=seed+2)-.5)*2*amp+(noise(h,w,5,seed=seed+3)-.5)*amp
    yy,xx=np.mgrid[0:h,0:w].astype('float32')
    return cv2.remap(a,xx+dx,yy+dy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def compor(cor,tinta,seed,off=(5,4),grain=.3):
    ink=carve(tinta,seed=seed,grain=grain)[...,None]
    a=warp(cor,seed+20); a=np.roll(a,(off[1],off[0]),axis=(0,1)); a[:off[1]+2]=a[off[1]+2]; a[:,:off[0]+2]=a[:,off[0]+2:off[0]+3]
    h,w=a.shape[:2]; a=a*(1-.10*(noise(h,w,2.4,60,seed+30)[...,None]>.72))
    return Image.fromarray(np.clip(a*(1-ink)+np.array(TINTA)*ink,0,255).astype('uint8'))

def lobo_uivo(x,y,s,f=K,st=W,vira=False,halo=16):
    d=('M30 250Q14 226 26 196Q-2 214 -26 206Q-48 198 -46 172Q-30 186 -10 178Q14 168 34 148Q50 108 82 84L92 72Q74 66 62 50Q88 46 108 50'
       'Q118 38 136 30L176 0Q188 -4 190 8L186 16L154 52L188 38Q196 40 192 48L168 72Q154 84 148 96L160 116L148 118L156 138L143 138L148 158'
       'Q146 196 148 232Q166 236 168 250H122L118 196Q112 206 106 210Q100 226 104 234Q120 238 122 250Z')
    o=p(d,st,st,halo) if halo else ''
    o+=p(d,f)
    o+=''.join(cut(a,b,a2,b2,3.4,1.5,st) for a,b,a2,b2 in [(100,92,88,116),(114,98,102,128),(128,104,118,138),(138,122,131,150),(74,120,60,146),(86,132,72,160),(60,158,50,184),(74,168,62,194),(90,170,80,196),(50,200,46,224),(66,206,62,230)])
    o+=line('M126 50Q134 50 139 44',st,3.6)
    return g(o,f'translate({x} {y}) scale({-s if vira else s} {s})')
def igreja(x,y,s,f=K,k=W):
    o=p('M0 0V-150L50 -200L100 -150V0Z',f)+p('M36 0V-52Q50 -74 64 -52V0Z',k)+p('M40 -118Q50 -134 60 -118V-96H40Z',k)
    o+=p('M-34 0V-104H4V0Z',f)+p('M-24 -82h16v24h-16z',k)+line('M50 -196V-240M36 -224H64',f,8)+c(50,-158,9,k)
    return g(o,f'translate({x} {y}) scale({s})')
def bandeiras(x0,y0,x1,y1,n,sag,cores,h=46,only=None):
    o='';W2=(x1-x0)/n
    pt=lambda t:(x0+(x1-x0)*t, y0+(y1-y0)*t+math.sin(math.pi*t)*sag)
    for i in range(n):
        ax,ay=pt((i+.1)/n); bx,by=pt((i+.9)/n)
        d=f'M{ax:.0f} {ay:.0f}L{bx:.0f} {by:.0f}L{bx:.0f} {by+h:.0f}L{(ax+bx)/2:.0f} {(ay+by)/2+h*.68:.0f}L{ax:.0f} {ay+h:.0f}Z'
        o+= p(d,cores[i%len(cores)]) if only=='cor' else p(d,W,K,5)
    if only!='cor':
        pts=[pt(i/24) for i in range(25)]; o+=p(P(pts,False),'none',K,6)
    return o
def ceu_estrelas(w,h,n,seed,f):
    random.seed(seed); return ''.join(star(random.uniform(10,w-10),random.uniform(10,h),random.choice([5,7,9,14]),f,4,.25) for _ in range(n))
def vila(w,y,s,seed,f=K,k=W):
    random.seed(seed); o='';x=-20
    while x<w:
        ww=random.uniform(70,110)*s; hh=random.uniform(60,100)*s
        o+=house(x,y+random.uniform(0,14)*s,ww,hh,f,k); x+=ww*random.uniform(1.15,1.9)
    return o

NOITE='#2a1a55'; ROXO='#3b2673'; LUA='#ffd24a'; VERM='#e2503c'; CREME='#f6e6c4'; SOL='#f6b73c'; VERDE='#2f9c86'
CB=[VERM,'#ffd24a',VERDE,'#f28fb0',CREME]

def noite_v(w=900,h=1300,verm=False):
    bg,b2,lua=(NOITE,ROXO,LUA) if not verm else ('#4a1220','#7a1f24','#ff7a4d')
    mx,my,mr=w*.615,h*.365,w*.262
    cor=f'<rect width="{w}" height="{h}" fill="{bg}"/>'+c(mx,my,mr*1.75,b2)+c(mx,my,mr*1.38,b2 if not verm else '#96281f')+ceu_estrelas(w,h*.5,46,3,CREME)+c(mx,my,mr,lua)
    cor+=bandeiras(-30,60,w+30,40,15,90,CB,54,'cor')
    cor+=vila(w,h*.80,1.25,9,K,lua)+igreja(w*.62,h*.80,1.35,K,lua)
    t=''
    t+=rays(mx,my,mr*1.12,mr*1.95,58,6,K,.16)+moon_face(mx,my,mr,W,K)+c(mx,my,mr,'none',K,9)
    t+=hatch(f'M{mx-mr} {my}A{mr} {mr} 0 0 0 {mx+mr} {my}A{mr*1.05} {mr*.8} 0 0 1 {mx-mr} {my}Z',(mx-mr,my-10,mx+mr,my+mr),20,20,3.4,K,(26,60),18)
    t+=bandeiras(-30,60,w+30,40,15,90,CB,54)
    m=f'M-10 {h*.70}Q{w*.12} {h*.585} {w*.30} {h*.60}Q{w*.46} {h*.63} {w*.60} {h*.72}T{w+10} {h*.70}V{h+10}H-10Z'
    t+=lobo_uivo(w*.155,h*.452,w/900*.86)+p(m,K)+hatch(m,(0,h*.6,w,h*.8),14,26,4,W,(40,110),34)
    t+=vila(w,h*.80,1.25,9)+igreja(w*.62,h*.80,1.35)
    t+=mandacaru(w*.90,h*.86,h*.20)+mandacaru(w*.05,h*.86,h*.15)
    t+=p(f'M-10 {h*.80}Q{w*.3} {h*.785} {w*.6} {h*.80}T{w+10} {h*.795}V{h+10}H-10Z',K)
    t+=hatch(f'M0 {h*.82}H{w}V{h}H0Z',(0,h*.8,w,h),2,30,3.6,W,(50,150),70)
    return w,h,cor,t
def noite_h(w=1600,h=900,verm=False):
    bg,b2,lua=(NOITE,ROXO,LUA) if not verm else ('#4a1220','#7a1f24','#ff7a4d')
    mx,my,mr=w*.683,h*.40,h*.24
    cor=f'<rect width="{w}" height="{h}" fill="{bg}"/>'+c(mx,my,mr*1.8,b2)+ceu_estrelas(w,h*.55,60,5,CREME)+c(mx,my,mr,lua)+bandeiras(-30,36,w+30,30,26,70,CB,50,'cor')
    cor+=vila(w,h*.86,1.3,21,K,lua)+igreja(w*.44,h*.86,1.4,K,lua)
    t=rays(mx,my,mr*1.12,mr*2,60,6,K,.16)+moon_face(mx,my,mr,W,K)+c(mx,my,mr,'none',K,9)+bandeiras(-30,36,w+30,30,26,70,CB,50)
    m=f'M-10 {h*.80}Q{w*.2} {h*.70} {w*.42} {h*.76}Q{w*.60} {h*.80} {w*.86} {h*.665}Q{w*.94} {h*.645} {w+10} {h*.70}V{h+10}H-10Z'
    t+=lobo_uivo(w*.942,h*.433,.84,vira=True)+p(m,K)+hatch(m,(0,h*.6,w,h),12,28,4,W,(40,110),40)
    t+=vila(w,h*.86,1.3,21)+igreja(w*.44,h*.86,1.4)+mandacaru(w*.625,h*.92,h*.20)+mandacaru(w*.03,h*.92,h*.24)
    t+=p(f'M-10 {h*.86}Q{w*.3} {h*.85} {w*.6} {h*.865}T{w+10} {h*.86}V{h+10}H-10Z',K)+hatch(f'M0 {h*.88}H{w}V{h}H0Z',(0,h*.87,w,h),2,24,3.4,W,(50,150),70)
    return w,h,cor,t
def faixa_noite(w=1000,h=420):
    mx,my,mr=w*.80,h*.42,h*.30
    cor=f'<rect width="{w}" height="{h}" fill="{NOITE}"/>'+c(mx,my,mr*1.9,ROXO)+ceu_estrelas(w,h*.6,40,8,CREME)+c(mx,my,mr,LUA)+vila(w,h*.94,1.0,33,K,LUA)
    t=rays(mx,my,mr*1.12,mr*1.9,44,5,K,.16)+moon_face(mx,my,mr,W,K)+c(mx,my,mr,'none',K,7)
    m=f'M-10 {h*.80}Q{w*.22} {h*.60} {w*.46} {h*.72}T{w+10} {h*.78}V{h+10}H-10Z'
    t+=p(m,K)+hatch(m,(0,h*.6,w,h),10,22,3.4,W,(30,90),34)+lobo_uivo(w*.24,h*.215,.85,halo=0)+vila(w,h*.94,1.0,33)+mandacaru(w*.95,h*1.0,h*.42)+p(f'M-10 {h*.93}H{w+10}V{h+10}H-10Z',K)
    return w,h,cor,t
def sol_face(x,y,r):
    o=''
    for i in range(16):
        a=i*22.5; o+=g(p(f'M{-r*.17} {-r*1.08}Q{r*.02} {-r*1.5} {(-1)**i*r*.08} {-r*(1.72 if i%2==0 else 1.44)}Q{r*.2} {-r*1.4} {r*.17} {-r*1.08}Z',K if i%2 else 'none',K,6),f'translate({x} {y}) rotate({a})')
    return o+moon_face(x,y,r,W,K)+c(x,y,r,'none',K,8)
def faixa_dia(w=1000,h=420):
    mx,my,mr=w*.78,h*.44,h*.24
    cor=f'<rect width="{w}" height="{h}" fill="{SOL}"/>'+c(mx,my,mr*2.3,'#ffcf6b')+c(mx,my,mr*1.7,'#f2803a')+c(mx,my,mr,'#ffe08a')+p(f'M-10 {h*.80}Q{w*.22} {h*.60} {w*.46} {h*.72}T{w+10} {h*.78}V{h+10}H-10Z',VERDE)+vila(w,h*.94,1.0,44,VERM,CREME)+bandeiras(-20,20,w*.62,14,12,46,CB,40,'cor')
    t=sol_face(mx,my,mr)+p(f'M-10 {h*.80}Q{w*.22} {h*.60} {w*.46} {h*.72}T{w+10} {h*.78}','none',K,8)+hatch(f'M-10 {h*.82}Q{w*.22} {h*.62} {w*.46} {h*.74}T{w+10} {h*.80}V{h+10}H-10Z',(0,h*.6,w,h),10,22,3.6,K,(30,90),30)
    random.seed(44); x=-20; v=''
    while x<w:
        ww=random.uniform(70,110); hh=random.uniform(60,100); y=h*.94+random.uniform(0,14)
        v+=p(f'M{x} {y}V{y-hh}L{x+ww/2} {y-hh-ww*.45}L{x+ww} {y-hh}V{y}Z','none',K,7)+hatch(f'M{x} {y-hh}L{x+ww/2} {y-hh-ww*.45}L{x+ww} {y-hh}Z',(x,y-hh-ww*.5,x+ww,y-hh),70,9,3,K,(20,40),5)+p(f'M{x+ww*.4} {y}V{y-hh*.5}H{x+ww*.62}V{y}Z',K)+p(f'M{x+ww*.12} {y-hh*.72}h{ww*.18}v{hh*.26}h-{ww*.18}z',K)+p(f'M{x+ww*.72} {y-hh*.72}h{ww*.18}v{hh*.26}h-{ww*.18}z',K); x+=ww*random.uniform(1.15,1.9)
    t+=v+mandacaru(w*.955,h*1.0,h*.40)+p(f'M-10 {h*.94}H{w+10}V{h+10}H-10Z',K)+bandeiras(-20,20,w*.62,14,12,46,CB,40)
    for q,r,s in [(.40,.34,1),(.47,.26,.7),(.33,.24,.6)]: t+=g(line('M-34 4Q-16 -20 0 4Q16 -20 34 4',K,8),f'translate({w*q} {h*r}) scale({s})')
    return w,h,cor,t
def faixa_praca(w=1000,h=420):
    cor=f'<rect width="{w}" height="{h}" fill="#b5342c"/>'+p(f'M{w*.5-60} 0H{w*.5+60}L{w*.5+290} {h}H{w*.5-290}Z','#f7cf6a')+bandeiras(-20,16,w+20,16,19,40,CB,40,'cor')
    t=rays(w*.5,h*.1,150,900,70,6,K,.2,0,180)+p(f'M{w*.5-54} 0H{w*.5+54}L{w*.5+280} {h}H{w*.5-280}Z',W)+bandeiras(-20,16,w+20,16,19,40,CB,40)
    t+=p(f'M{w*.5-86} {h}l12 -92h148l12 92z',W,K,9)+hatch(f'M{w*.5-86} {h}l12 -92h148l12 92z',(w*.4,h-92,w*.6,h),2,16,4,K,(40,90),16)
    random.seed(4); x=-10
    while x<w+20:
        if abs(x-w*.5)<150: x+=60; continue
        r=random.uniform(26,34); y=h-random.uniform(40,84); q=random.choice([0,1,2])
        t+=p(f'M{x-r*1.9} {h+10}Q{x-r*1.8} {y+r} {x} {y+r*.8}Q{x+r*1.8} {y+r} {x+r*1.9} {h+10}Z',K,W,5)+c(x,y,r,K,W,5)
        if q==0: t+=p(f'M{x-r*2} {y-r*.3}Q{x} {y-r*.9} {x+r*2} {y-r*.3}Q{x} {y} {x-r*2} {y-r*.3}Z',K,W,4)+p(f'M{x-r} {y-r*.5}Q{x-r} {y-r*1.7} {x} {y-r*1.7}T{x+r} {y-r*.5}Z',K,W,4)
        elif q==1: t+=c(x,y-r*1.1,r*.42,K,W,4)
        x+=random.uniform(58,86)
    return w,h,cor,t

# ---------- logotipo ----------
def logo():
    U='M40 70L74 8L104 66H112V210Q112 262 150 262T188 210V66H196L226 8L260 70V214Q260 336 150 336T40 214Z'
    I='M290 66H368V330H290Z'
    V='M392 66H472L512 236L552 66H630L556 330H468Z'
    mx,my,mr=754,198,138
    cor=''.join(p(d,CREME) for d in (U,I,V))+c(mx,my,mr,LUA)
    t=''.join(p(d,K,K,30) for d in (U,I,V))+c(mx,my,mr+14,K)+''.join(p(d,W,K,13) for d in (U,I,V))
    t+=p('M62 62L76 34L92 62ZM208 62L224 34L240 62Z',K)
    t+=hatch(U,(40,240,260,336),18,17,3.6,K,(20,46),12)+hatch(I,(290,250,368,330),18,17,3.6,K,(20,46),12)+hatch(V,(392,250,630,330),18,17,3.6,K,(20,46),12)
    t+=moon_face(mx,my,mr,W,K)+c(mx,my,mr,'none',K,13)+hatch(f'M{mx-mr} {my}A{mr} {mr} 0 0 0 {mx+mr} {my}A{mr*1.05} {mr*.78} 0 0 1 {mx-mr} {my}Z',(mx-mr,my,mx+mr,my+mr),20,14,3,K,(20,44),12)
    base=''.join(p(d,K,K,30) for d in (U,I,V))+c(mx,my,mr+14,K)
    return 920,360,cor,t,base

# ---------- símbolos dos jogadores ----------
def ic():
    I={}
    I['sol']=sol_face(120,120,48).replace('stroke-width="6"','stroke-width="4"')
    I['lua']=p('M150 30A94 94 0 1 0 200 176A78 78 0 0 1 150 30Z',K)+star(186,82,22,K,5,.45)+star(206,130,10,K)+cut(86,84,64,150,5,-8)+cut(104,60,80,176,5,-16)
    I['cacto']=mandacaru(120,206,176)+p('M50 206H190V222H50Z',K)+c(120,30,11,K)
    I['galo']=p('M60 210Q30 170 44 130Q20 120 24 90Q52 96 60 120Q80 90 116 104Q128 60 150 52Q142 36 154 28Q160 38 168 30Q172 42 182 40Q184 56 176 64L202 78L178 86Q180 120 176 140Q168 186 124 192L128 214H112L106 194L98 214H84L88 188Q70 186 60 210Z',K)+c(164,66,5,W)+hatch('M70 130Q110 110 150 130Q150 176 110 180Q76 172 70 130Z',(66,110,156,184),24,13,4,W,(24,44),8)
    I['peixe']=p('M24 120Q80 56 154 100L212 62Q200 120 212 178L154 140Q80 184 24 120Z',K)+c(64,112,9,W)+c(65,112,4,K)+line('M92 86Q110 120 92 154',W,6)+''.join(line(f'M{114+i*17} {100+i*4}Q{124+i*17} 120 {114+i*17} {140-i*4}',W,4.5) for i in range(3))
    I['estrela']=star(120,124,104,K,5,.46)+star(120,124,44,W,5,.46)
    I['sanfona']=p('M26 60H74V186H26ZM166 60H214V186H166Z',K)+p('M74 76L86 64L98 76L110 64L122 76L134 64L146 76L158 64L166 74V172L158 184L146 172L134 184L122 172L110 184L98 172L86 184L74 172Z',W,K,6)+''.join(line(f'M{86+i*12} 70V178',K,4) for i in range(7))+''.join(p(f'M36 {72+i*22}h28v12h-28z',W) for i in range(5))+''.join(c(180+(i%2)*20,78+(i//2)*22,6,W) for i in range(10))
    I['chapeu']=p('M14 150Q36 60 120 52Q204 60 226 150Q236 172 210 166Q120 128 30 166Q4 172 14 150Z',K)+line('M44 142Q120 108 196 142',W,6)+''.join(star(x,y,15,W,6,.45) for x,y in [(78,96),(120,86),(162,96)])+p('M96 176Q120 164 144 176L136 206H104Z',K)
    I['coracao']=p('M120 208C20 130 14 78 46 50C78 26 108 46 120 78C132 46 162 26 194 50C226 78 220 130 120 208Z',K)+cut(60,76,50,122,6,-6)+cut(80,70,66,146,5,-8)+line('M94 108H146M94 128H146',W,5)
    I['flor']=''.join(g(p('M0 0Q-34 -40 0 -80Q34 -40 0 0Z',K,W,5)+cut(0,-20,0,-64,3),f'translate(120 100) rotate({i*60})') for i in range(6))+c(120,100,17,W,K,6)+line('M120 176V222',K,9)+p('M120 212Q150 180 184 190Q160 218 120 212Z',K)
    I['boi']=p('M70 92Q24 84 20 38Q44 66 84 68H156Q196 66 220 38Q216 84 170 92Q176 150 150 196Q120 226 90 196Q64 150 70 92Z',K)+c(98,118,8,W)+c(142,118,8,W)+star(120,92,17,W,5,.45)+p('M96 180Q120 162 144 180Q140 204 120 206T96 180Z',W)+c(110,186,4,K)+c(130,186,4,K)+p('M66 98L30 112L64 122ZM174 98L210 112L176 122Z',K)
    I['jangada']=p('M130 24Q56 90 50 160H138Z',K)+hatch('M130 24Q56 90 50 160H138Z',(50,24,138,160),100,16,4,W,(30,60),10)+line('M140 18V176',K,8)+p('M24 172H216L196 200H44Z',K)+p('M8 214q20 -14 38 0t38 0t38 0t38 0t38 0t34 0','none',K,7)
    I['caju']=p('M120 62C176 54 200 100 184 146C170 184 140 196 116 190C76 180 56 140 66 102C74 74 96 64 120 62Z',K)+p('M104 190Q96 226 126 230Q156 226 142 186Z',K,W,5)+p('M116 66Q92 30 52 34Q72 70 116 66ZM122 62Q140 22 186 26Q170 62 122 62Z',K,W,3)+cut(94,88,82,150,6,-7)+cut(114,82,100,170,5,-9)
    I['pipa']=p('M128 14L204 92L112 176L56 84Z',K)+line('M128 14L112 176M56 84L204 92',W,5)+p('M112 176Q150 190 122 206T132 232','none',K,6)+p('M122 196l22 -8l-4 20z',K)
    I['viola']=g(p('M-10 -104H10V-14H-10Z',K)+p('M-16 -122H16V-98H-16Z',K)+p('M0 -20C34 -22 40 4 30 22C54 40 50 92 0 94C-50 92 -54 40 -30 22C-40 4 -34 -22 0 -20Z',K)+c(0,26,15,W)+p('M-20 62h40v9h-40z',W)+''.join(line(f'M{-5+i*5} -96V64',W,1.6) for i in range(3)),'translate(120 126) rotate(28)')
    I['pote']=p('M86 34H154V52Q204 78 198 132Q188 196 146 212H94Q52 196 42 132Q36 78 86 52Z',K)+p('M50 104L70 124L90 104L110 124L130 104L150 124L170 104L190 124','none',W,7)+line('M52 146Q120 164 188 146',W,6)+line('M90 52H150',W,5)
    return I

if __name__=='__main__':
    os.makedirs(OUT+'/cenas',exist_ok=True); os.makedirs(OUT+'/simbolos',exist_ok=True)
    cs={'noite-v':noite_v(),'noite-h':noite_h(),'noite-verm':noite_v(verm=True),'faixa-noite':faixa_noite(),'faixa-dia':faixa_dia(),'faixa-praca':faixa_praca()}
    r=raster({**{n+'|c':(v[0],v[1],v[2]) for n,v in cs.items()},**{n+'|t':(v[0],v[1],v[3]) for n,v in cs.items()}},1.5)
    for i,(n,v) in enumerate(cs.items()):
        im=compor(r[n+'|c'],r[n+'|t'],100+i*50); im=im.resize((v[0],v[1]),Image.LANCZOS); im.save(f'{OUT}/cenas/{n}.webp','WEBP',quality=74,method=6)
    w,h,cor,t,base=logo(); r=raster({'c':(w,h,cor),'t':(w,h,t),'b':(w,h,base)},2)
    im=compor(r['c'],r['t'],700,off=(4,3),grain=.22); m=1-np.asarray(warp(r['b'].convert('L').convert('RGB'),720))[...,0]/255
    im=im.convert('RGBA'); im.putalpha(Image.fromarray((np.clip(m,0,1)*255).astype('uint8'))); im.resize((w,h),Image.LANCZOS).save(OUT+'/cenas/logo.webp','WEBP',quality=84,method=6)
    I=ic(); r=raster({k:(240,240,v) for k,v in I.items()},2)
    for i,k in enumerate(I): save_ink(carve(r[k],seed=900+i*9,warp=2.2,blur=1.3,grain=.2),f'{OUT}/simbolos/{k}.webp',(200,200))
    # moldura de tinta (9 fatias)
    mold='<rect x="12" y="12" width="276" height="276" fill="none" stroke="#000" stroke-width="13"/>'
    r=raster({'m':(300,300,mold)},2); save_ink(carve(r['m'],seed=1200,warp=4.5,blur=1.4,grain=.1),OUT+'/cenas/moldura.webp',(300,300),q=80)
    # papel
    h=w=320; a=(noise(h,w,2,2,5)*.5+noise(h,w,2,30,6)*.3+noise(h,w,30,2,7)*.2); a=np.clip((a-.60)*3,0,1)*.5
    im=Image.new('RGBA',(w,h),(70,40,20,0)); im.putalpha(Image.fromarray((a*255).astype('uint8'))); im.save(OUT+'/cenas/papel.webp','WEBP',quality=50,alpha_quality=50)
    # contato
    sh=Image.new('RGB',(1560,1500),'#ddd'); x=0
    for n in ['noite-v','noite-verm']: q=Image.open(f'{OUT}/cenas/{n}.webp').resize((360,520)); sh.paste(q,(x,0)); x+=370
    sh.paste(Image.open(OUT+'/cenas/noite-h.webp').resize((810,456)),(740,0))
    for i,n in enumerate(['faixa-noite','faixa-dia','faixa-praca']): sh.paste(Image.open(f'{OUT}/cenas/{n}.webp').resize((510,214)),(i*520,540))
    L=Image.open(OUT+'/cenas/logo.webp'); b=Image.new('RGB',L.size,'#3b2673'); b.paste(L,(0,0),L); sh.paste(b.resize((690,270)),(0,770))
    for i,k in enumerate(I):
        q=Image.open(f'{OUT}/simbolos/{k}.webp').resize((100,100)); b=Image.new('RGB',(100,100),['#f0b83c','#e2553f','#58b09c','#f28fb0','#f6e6c4'][i%5]); b.paste(q,(0,0),q); sh.paste(b,(710+(i%8)*105,780+(i//8)*105))
    sh.crop((0,0,1560,1050)).save(OUT+'/contato2.png')
    print({f:os.path.getsize(OUT+'/cenas/'+f)//1024 for f in os.listdir(OUT+'/cenas')})
