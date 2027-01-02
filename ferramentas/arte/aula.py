# Peças do "Aprenda a jogar": cor + tinta + recorte, no mesmo processo do logotipo.
from cenas import *
DEST='/home/claude/a-vila-dorme/img/aula'; PELE='#c98a5a'; AZUL='#7fb2d9'
def peca(w,h,cor,t,base): return w,h,cor,t,base
D={}
def celular():
    b='M44 14H196Q226 14 226 44V376Q226 406 196 406H44Q14 406 14 376V44Q14 14 44 14Z'; s='M36 58H204V350H36Z'
    return 240,420,p(s,CREME),p(b+s.replace('M36 58H204V350H36Z','M36 58V350H204V58Z'),K)+p(s,'none',K,6)+line('M96 36H144',W,7)+c(120,379,13,W)+cut(24,90,24,320,3.5)+cut(216,120,216,300,3),p(b,K,K,6)
def mao():
    dedo='M132 92L300 70Q330 68 330 90Q330 110 302 112L214 122Q246 126 244 146Q242 160 222 160Q236 168 230 182Q224 192 206 190Q214 200 204 208Q196 214 178 212L128 206Q104 200 92 180L90 112Q104 92 132 92Z'
    manga='M10 92L92 78L108 212L16 222Q4 160 10 92Z'
    return 344,236,p(dedo+'M118 104Q140 60 176 70Q186 84 160 104Z',PELE)+p(manga,VERM),p(dedo,'none',K,9)+p(manga,'none',K,9)+line('M214 122L168 128M222 160L176 160M206 190L170 188',K,6)+line('M306 80Q318 82 316 96',K,4)+hatch(manga,(10,78,108,222),84,16,4,K,(30,60),10)+line('M92 78L108 212',K,12)+p('M118 104Q140 60 176 70Q186 84 160 104Z',W)+p('M118 104Q140 60 176 70Q186 84 160 104','none',K,8),p(dedo,K,K,9)+p(manga,K,K,9)+p('M118 104Q140 60 176 70Q186 84 160 104Z',K,K,8)
def chinelo():
    a='M30 120Q20 60 64 40Q112 24 128 84Q140 150 118 196Q96 226 64 208Q36 186 30 120Z'
    um=lambda t:(g(p(a,VERM),t),g(p(a,'none',K,9)+line('M78 78Q44 96 40 140M78 78Q112 96 118 140',K,13)+c(78,76,9,K)+hatch(a,(30,150,128,216),10,15,3.6,K,(20,44),10),t),g(p(a,K,K,9),t))
    x=um('translate(0 6)'); y=um('translate(150 30) rotate(24 80 120)')
    return 320,270,x[0]+y[0],x[1]+y[1],x[2]+y[2]
def manta():
    m='M14 60Q90 20 170 44T336 34Q352 90 330 150Q250 130 180 158T24 156Q4 110 14 60Z'
    cor=p(m,CREME)+clip(m,''.join(p(f'M{x} 0h26v200h-26z',q) for x,q in [(30,VERM),(86,VERDE),(142,LUA),(198,VERM),(254,VERDE),(306,LUA)]))
    return 350,190,cor,p(m,'none',K,9)+hatch(m,(0,20,350,170),88,28,3.6,K,(30,80),14)+''.join(line(f'M{24+i*24} {158-(i%3)*2}v20',K,5) for i in range(13)),p(m,K,K,9)+''.join(line(f'M{24+i*24} {158-(i%3)*2}v20',K,5) for i in range(13))
def lua():
    m,r=220,196
    return 440,440,c(m,m,r,LUA),moon_face(m,m,r,W,K)+c(m,m,r,'none',K,11)+hatch(f'M{m-r} {m}A{r} {r} 0 0 0 {m+r} {m}A{r*1.05} {r*.8} 0 0 1 {m-r} {m}Z',(m-r,m,m+r,m+r),20,18,3.4,K,(26,60),16),c(m,m,r+6,K)
def sol():
    m,r=260,140
    return 520,520,c(m,m,r*1.66,'#f2803a')+c(m,m,r,'#ffe08a'),sol_face(m,m,r),c(m,m,r*1.66,K)+g('',''). __str__()+sol_face(m,m,r).replace('fill="none"','fill="#000"')
def lobo():
    s=lobo_uivo(60,16,1.0); return 300,300,f'<rect width="300" height="300" fill="#5a3f9a"/>',s,s.replace('#fff','#000')
def alma():
    a='M60 318Q40 300 46 250V150Q48 24 150 22Q252 24 254 150V250Q262 300 240 318Q222 286 200 306Q182 330 160 304Q140 284 120 308Q96 332 60 318Z'
    br='M48 180Q10 176 8 214Q30 206 50 222ZM252 180Q290 176 292 214Q270 206 250 222Z'
    f=c(114,132,19,K,ry=27)+c(186,132,19,K,ry=27)+c(120,124,6,W)+c(192,124,6,W)+c(150,188,15,K,ry=21)
    return 300,340,p(a+br,CREME),p(br,'none',K,9)+p(a,'none',K,10)+f+hatch('M50 220H250V320H50Z',(50,220,250,320),86,22,4,K,(30,70),16),p(a+br,K,K,10)
def trouxa():
    b='M70 96Q20 120 24 176Q30 236 104 238Q180 236 182 172Q182 120 132 96Q100 110 70 96Z'; n='M100 100Q56 84 44 44Q84 50 102 84Q118 44 160 40Q150 84 100 100Z'
    return 330,260,p(b,VERM)+p(n,VERM)+''.join(c(x,y,9,CREME) for x,y in [(60,150),(100,140),(142,154),(76,194),(122,196),(150,206)]),line('M84 88L312 222',K,17)+p(b,'none',K,9)+p(n,'none',K,9)+line('M80 112Q70 140 74 160M124 112Q138 136 134 158',K,5)+hatch(b,(24,180,182,238),12,13,3.4,K,(18,40),9),line('M84 88L312 222',K,17)+p(b+n,K,K,9)
def redemoinho():
    o='';e=[]
    for i in range(7):
        y=44+i*36; r=150-i*19; e.append((y,r)); o+=p(f'M{170-r} {y}Q{170-r*.9} {y+26} {170} {y+24}T{170+r} {y-4}Q{170+r*.7} {y-24} {170+10} {y-18}','none',K,10-i*.6)
    for x,y in [(30,120),(312,100),(286,196),(64,226)]: o+=g(p('M0 0Q12 -22 30 -14Q22 8 0 0Z',K),f'translate({x} {y}) rotate({x})')
    return 340,320,'',o,o
def casa():
    w='M40 330V150H300V330Z'; t='M10 168L170 24L330 168Z'
    return 340,344,p(w,VERDE)+p(t,VERM)+p('M128 330V214H212V330Z','#3a1d12')+p('M58 190h46v50h-46zM236 190h46v50h-46z',LUA),p(w,'none',K,10)+p(t,'none',K,10)+hatch(t,(10,24,330,168),0,17,4.4,K,(30,60),12)+p('M128 330V214H212V330','none',K,9)+p('M58 190h46v50h-46zM236 190h46v50h-46z','none',K,8)+line('M81 190v50M259 190v50M58 215h46M236 215h46',K,5)+c(196,276,6,LUA)+hatch(w,(40,150,300,330),90,40,3.4,K,(20,50),40)+line('M20 332H320',K,12),p(w+t,K,K,10)+line('M20 332H320',K,12)
def balao():
    b='M30 24H290Q312 24 312 46V150Q312 172 290 172H130L62 224L78 172H30Q8 172 8 150V46Q8 24 30 24Z'
    return 320,236,p(b,CREME),p(b,'none',K,9),p(b,K,K,9)
def vila(dia):
    w,h=1000,250; random.seed(44); cor=t=b='' ; x=-20
    if dia:
        m=f'M-10 130Q220 40 460 96T1010 112V260H-10Z'; cor=p(m,VERDE); t=p('M-10 130Q220 40 460 96T1010 112','none',K,8)+hatch(m,(0,40,w,h),10,22,3.6,K,(30,90),30); b=p(m,K,K,8)
    while x<w:
        ww=random.uniform(80,120); hh=random.uniform(64,104); y=226+random.uniform(0,10); cc=[VERM,LUA,CREME,'#f28fb0'][int(x)%4]
        fora=p(f'M{x} {y}V{y-hh}L{x+ww/2} {y-hh-ww*.45}L{x+ww} {y-hh}V{y}Z',cc if dia else K)
        b+=p(f'M{x} {y}V{y-hh}L{x+ww/2} {y-hh-ww*.45}L{x+ww} {y-hh}V{y}Z',K,K,8)
        jan=p(f'M{x+ww*.12} {y-hh*.72}h{ww*.2}v{hh*.28}h-{ww*.2}zM{x+ww*.68} {y-hh*.72}h{ww*.2}v{hh*.28}h-{ww*.2}z',LUA if not dia else K); po=p(f'M{x+ww*.4} {y}V{y-hh*.5}H{x+ww*.62}V{y}Z',LUA if not dia else K)
        if dia: cor+=fora; t+=p(f'M{x} {y}V{y-hh}L{x+ww/2} {y-hh-ww*.45}L{x+ww} {y-hh}V{y}Z','none',K,7)+hatch(f'M{x} {y-hh}L{x+ww/2} {y-hh-ww*.45}L{x+ww} {y-hh}Z',(x,y-hh-ww*.5,x+ww,y-hh),70,9,3,K,(20,40),5)+jan+po
        else: cor+=jan+po; t+=p(f'M{x} {y}V{y-hh}L{x+ww/2} {y-hh-ww*.45}L{x+ww} {y-hh}V{y}Z',K)+p(f'M{x-ww*.08} {y-hh+4}L{x+ww/2} {y-hh-ww*.5}L{x+ww*1.08} {y-hh+4}','none',K,9)+jan.replace(LUA,W)+po.replace(LUA,W)
        x+=ww*random.uniform(1.1,1.6)
    ch=p('M-10 222H1010V260H-10Z',K); return w,h,cor,t+ch,b+ch
def rasg():  # rasgo de medo em volta de quem leva susto
    o=rays(200,200,140,196,26,7,K,.16); return 400,400,'',o,o
PE=dict(celular=celular(),mao=mao(),chinelo=chinelo(),manta=manta(),lua=lua(),sol=sol(),lobo=lobo(),alma=alma(),trouxa=trouxa(),redemoinho=redemoinho(),casa=casa(),balao=balao(),noite=vila(False),dia=vila(True),susto=rasg())
TAM=dict(celular=(240,420),lua=(340,340),sol=(400,400),noite=(1000,250),dia=(1000,250))
if __name__=='__main__':
    os.makedirs(DEST,exist_ok=True); R={}
    for n,(w,h,co,t,b) in PE.items(): R[n+'|c']=(w,h,f'<rect width="{w}" height="{h}" fill="#180e12"/>'+co); R[n+'|t']=(w,h,t); R[n+'|b']=(w,h,b)
    r=raster(R,2); tot=0
    for i,(n,(w,h,co,t,b)) in enumerate(PE.items()):
        s=3000+i*50; im=compor(r[n+'|c'],r[n+'|t'],s,off=(4,3),grain=.22); base=warp(r[n+'|b'].convert('L').convert('RGB'),s+20)[...,0]
        ink=carve(r[n+'|t'],seed=s,grain=.06); m=np.clip(np.maximum(1-base/255,ink),0,1)
        im=im.convert('RGBA'); im.putalpha(Image.fromarray((m*255).astype('uint8'))); f=f'{DEST}/{n}.webp'; im.resize(TAM.get(n,(w,h)),Image.LANCZOS).save(f,'WEBP',quality=76,method=6,alpha_quality=70); tot+=os.path.getsize(f)
    print(tot//1024,'KB'); sh=Image.new('RGB',(1500,1000),'#8a6fc0'); x=y=0
    for n in PE:
        q=Image.open(f'{DEST}/{n}.webp'); q.thumbnail((290,290)); 
        if x+q.width>1500: x=0;y+=310
        sh.paste(q,(x,y),q); x+=q.width+12
    sh.save('/tmp/v/pecas.png')
