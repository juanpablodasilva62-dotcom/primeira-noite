# Gera as texturas finais (JPG/PNG) a partir de fotos livres e de fibra desenhada fio a fio
import numpy as np, cv2, cairocffi as cairo, math, os
from scipy.ndimage import map_coordinates
rng=np.random.default_rng(5); EZ='/tmp/busca/_dgreenheck_ez-tree/package/src/'; OUT='/home/claude/primeira-noite/arte/'; os.makedirs(OUT,exist_ok=True)
N=1024
def ru(sx,sy=None,oit=5,p=.55,n=N,seed=0):   # ruído que emenda (sx, sy = quantas células)
    sy=sy or sx; r=np.random.default_rng(seed); a=np.zeros((n,n),np.float32); amp=1; tot=0
    for o in range(oit):
        x,y=min(sx*2**o,n),min(sy*2**o,n); g=r.random((y,x)).astype(np.float32); g=np.pad(g,((2,3),(2,3)),mode='wrap')
        yy,xx=np.mgrid[0:n,0:n].astype(np.float32); a+=amp*cv2.remap(g,xx*x/n+2,yy*y/n+2,cv2.INTER_CUBIC); tot+=amp; amp*=p
    a=a/tot; return (a-a.min())/(a.max()-a.min())
def normal(h,f):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*f; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*f; z=np.ones_like(h); l=np.sqrt(gx*gx+gy*gy+1)
    return np.stack([(-gx/l*.5+.5),(gy/l*.5+.5),(z/l*.5+.5)],-1)*255
def rampa(v,cores):
    c=np.array(cores,np.float32); v=np.clip(v,0,1)*(len(c)-1); i=np.minimum(v.astype(int),len(c)-2); f=(v-i)[...,None]; return c[i]*(1-f)+c[i+1]*f
def grava(n,rgb,q=82,t=None):
    im=np.clip(rgb,0,255).astype(np.uint8)
    if t: im=cv2.resize(im,(t,t),interpolation=cv2.INTER_AREA)
    cv2.imwrite(OUT+n+'.jpg',im[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,q])
le=lambda f: cv2.imread(EZ+f,cv2.IMREAD_UNCHANGED)
lum=lambda a:(a[...,:3]@np.array([.3,.59,.11],np.float32))
# --- terra: grão da foto, cor de terra vermelha
d=le('app/public/dirt_color.jpg')[...,::-1].astype(np.float32); d=cv2.resize(d,(N,N),interpolation=cv2.INTER_AREA); L=lum(d); L=(L-L.mean())/L.std()
man=ru(4,oit=6,seed=1); fino=ru(90,oit=3,seed=2)
v=.5+.13*L+.42*(man-.5)+.22*(fino-.5); terra=rampa(v,[(84,48,32),(134,82,54),(170,110,74),(196,136,96),(218,168,126)]); grava('terra',terra)
nt=cv2.resize(le('app/public/dirt_normal.jpg')[...,::-1],(N,N),interpolation=cv2.INTER_AREA).astype(np.float32); m2=normal(ru(10,oit=5,seed=3),9); nn=(nt-128)+(m2-128); nn[...,2]=np.minimum(nt[...,2],m2[...,2])-128; grava('terra_n',nn+128)
# --- folhas de verdade recortadas
def ramo(f): a=le('lib/assets/leaves/'+f).astype(np.float32); return a[...,[2,1,0,3]]
ash,asp=ramo('ash_color.png'),ramo('aspen_color.png')
def carimba(dst,src,cx,cy,esc,ang,mult,wrap=False):
    n=dst.shape[0]; h,w=src.shape[:2]; M=cv2.getRotationMatrix2D((w/2,h/2),ang,esc); M[0,2]+=cx-w/2; M[1,2]+=cy-h/2
    for ox in ((-n,0,n) if wrap else (0,)):
        for oy in ((-n,0,n) if wrap else (0,)):
            R=esc*max(h,w)*.75
            if cx+ox<-R or cx+ox>n+R or cy+oy<-R or cy+oy>n+R: continue
            m=M.copy(); m[0,2]+=ox; m[1,2]+=oy; s=cv2.warpAffine(src,m,(n,n),flags=cv2.INTER_AREA); a=s[...,3:]/255
            dst[...,:3]=dst[...,:3]*(1-a)+s[...,:3]*np.array(mult,np.float32)*a; dst[...,3:]=np.maximum(dst[...,3:],s[...,3:])
def sangra(c): # leva a cor da folha pra baixo da transparência (sem borda escura)
    a=c[...,3:]/255; rgb=c[...,:3]*a; k=a.copy(); acc=rgb.copy()
    for s in (3,9,31,101): 
        b=cv2.GaussianBlur(rgb,(0,0),s); bk=cv2.GaussianBlur(a[...,0],(0,0),s)[...,None]; acc=np.where(k>.02,acc,b/np.maximum(bk,1e-4)); k=np.maximum(k,(bk>.004)*1.)
    c[...,:3]=np.where(a>.02,c[...,:3],acc); return c
def cacho(nome,src,mults,n,seed,esc=(.5,.72),raio=.27):
    r=np.random.default_rng(seed); c=np.zeros((N,N,4),np.float32); s=cv2.resize(src,(N,N),interpolation=cv2.INTER_AREA)
    for i in range(n):
        a=i*2.4+r.uniform(-.3,.3); q=raio*N*math.sqrt((i+.5)/n)*(1.15-.5*i/n); k=.42+.62*i/n
        carimba(c,s,N/2+math.cos(a)*q,N/2+math.sin(a)*q,r.uniform(*esc),-math.degrees(a)-90+r.uniform(-25,25),[m*k*r.uniform(.88,1.1) for m in mults[i%len(mults)]])
    c=sangra(c); im=cv2.resize(np.clip(c,0,255).astype(np.uint8),(512,512),interpolation=cv2.INTER_AREA); cv2.imwrite(OUT+nome+'.png',im[...,[2,1,0,3]]); return c
cacho('folha_a',ash,[(.78,.86,.7),(.9,.95,.72),(.66,.8,.62)],16,11)
verde=asp.copy(); verde[...,0],verde[...,1],verde[...,2]=asp[...,0]*.36+asp[...,1]*.05,asp[...,1]*.72,asp[...,2]*.55+asp[...,1]*.12
cacho('folha_b',verde,[(1,1,1),(1.15,1.05,.9),(.8,.95,.95)],17,12,(.44,.62))
cacho('folha_ipe',asp,[(1.06,1.0,.55),(1.12,1.08,.7),(.98,.86,.4)],20,13,(.44,.62))
# --- chão da mata: terra escura, grama rala e folha caída
g=le('app/public/grass.jpg')[...,::-1].astype(np.float32); g=cv2.resize(g,(N,N),interpolation=cv2.INTER_AREA)
base=terra*np.array([.42,.5,.52]); mk=np.clip((ru(7,oit=7,p=.62,seed=21)-.25)*1.7,0,.85)[...,None]; ch=base*(1-mk)+(g*np.array([1.02,.98,.8]))*mk
c=np.dstack([ch,np.full((N,N),255,np.float32)]).astype(np.float32); alt=np.zeros((N,N,4),np.float32)
fol=[s for s in (cv2.resize(ash,(384,384),interpolation=cv2.INTER_AREA),cv2.resize(asp,(384,384),interpolation=cv2.INTER_AREA))]
for i in range(330):
    s=fol[i%2]; m=[(1.0,.66,.5),(.9,.56,.42),(1.1,.72,.5),(.8,.62,.46)][i%4] if i%2 else (1.25,.62,.5); k=rng.uniform(.3,.62); x,y=rng.random(2)*N; e=rng.uniform(.13,.26); a=rng.uniform(0,360)
    carimba(c,s,x+3,y+3,e,a,(.12,.09,.07),True); carimba(c,s,x,y,e,a,[q*k for q in m],True)
grava('mata',c[...,:3]); hm=cv2.GaussianBlur(lum(c)/255,(0,0),1); grava('mata_n',normal(hm+.4*ru(12,oit=5,seed=22),7),78)
# --- madeira: veio, racha, nó
def madeira(seed,cores,freq=26,racha=.75):
    w=ru(3,2,4,seed=seed); fib=ru(freq*2,3,6,.62,seed=seed+1); lin=ru(200,4,3,.6,seed=seed+2); x=np.mgrid[0:N,0:N][1]/N
    an=.5+.5*np.sin((x*freq+w*5+.5*fib)*2*np.pi); v=.32*an+.42*fib+.3*lin; r=ru(70,2,4,.6,seed=seed+3); f=np.clip((r-racha)*9,0,1); v=v-(v.mean()-.5); return rampa(v,cores)*(1-.75*f[...,None]),cv2.GaussianBlur(v*.6-f*.8,(0,0),.7)
m,h=madeira(31,[(46,34,25),(88,66,48),(126,98,72),(162,132,100)]); grava('madeira',m); grava('madeira_n',normal(h,4.5),80)
m,h=madeira(41,[(66,50,36),(116,90,64),(156,125,90),(190,158,118)],14,.82)
for i in range(6):
    a,b=i*N//6,(i+1)*N//6; k=rng.uniform(.75,1.12); m[:,a:b]=np.roll(m[:,a:b],int(rng.integers(N)),0)*k; m[:,a:a+4]*=.18; h[:,a:a+4]-=.9; y=int(rng.integers(N)); m[y:y+4,a:b]*=.2; h[y:y+4,a:b]-=.8
    for yy in (y-16,y+20):
        for xx in (a+22,b-22): cv2.circle(m,(xx,yy%N),4,(30,20,14),-1)
grava('tabua',m); grava('tabua_n',normal(h,4.5),80)
# --- fio a fio: palha
def fios(w,h,n,passo,cor0,comp,larg,seed,tort=.12):
    r=np.random.default_rng(seed); s=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h); k=cairo.Context(s); H=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h); q=cairo.Context(H); k.set_source_rgb(.09,.06,.035); k.paint(); q.set_source_rgb(0,0,0); q.paint()
    for c in (k,q): c.set_line_cap(cairo.LINE_CAP_ROUND)
    linhas=h//passo
    for lin in range(-2,linhas+1):
        y0=lin*passo
        for i in range(n):
            t=i/n; x=r.random()*w; y=y0-passo*.6*(1-t)*r.random()-6*r.random(); L=comp*r.uniform(.75,1.12); a=r.normal(0,tort); lw=r.uniform(*larg); v=(.35+.65*t)*r.uniform(.62,1.15); c=cor0[int(r.integers(len(cor0)))]
            for ox in (-w,0,w):
                if not -40<x+ox<w+40: continue
                for oy in (0,h):
                    X,Y=x+ox,y+oy; ex,ey=X+math.sin(a)*L,Y+math.cos(a)*L
                    g=cairo.LinearGradient(X,Y,ex,ey); g.add_color_stop_rgb(0,*[u*v*.35 for u in c]); g.add_color_stop_rgb(.35,*[u*v*.85 for u in c]); g.add_color_stop_rgb(1,*[min(1,u*v*1.12) for u in c])
                    k.set_source(g); k.set_line_width(lw); k.move_to(X,Y); k.curve_to(X+r.normal(0,3),Y+L*.35,ex+r.normal(0,3),Y+L*.7,ex,ey); k.stroke()
                    g=cairo.LinearGradient(X,Y,ex,ey); g.add_color_stop_rgb(0,t*.3,0,0); g.add_color_stop_rgb(1,.35+t*.65,0,0); q.set_source(g); q.set_line_width(lw); q.move_to(X,Y); q.line_to(ex,ey); q.stroke()
    f=lambda S:np.frombuffer(S.get_data(),np.uint8).reshape(h,w,4)[...,:3][...,::-1].astype(np.float32).copy(); return f(s),f(H)[...,0]/255
P=[(.78,.62,.40),(.66,.50,.31),(.86,.72,.50),(.55,.42,.28),(.72,.60,.44),(.60,.52,.42)]
c,h=fios(N,N,1500,128,P,170,(1.1,2.6),51); mo=ru(4,oit=5,seed=52)[...,None]; grava('palha',c*(.74+.5*mo)*np.array([1,.96,.9])); grava('palha_n',normal(cv2.GaussianBlur(h,(0,0),.8),3.2),80)
# franja do beiral e capim, com transparência
def lamina(w,h,n,seed,cores,topo,larg,inv=False,tort=.2):
    r=np.random.default_rng(seed); s=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h); k=cairo.Context(s)
    for i in range(n):
        t=i/n; x=r.random()*w; L=h*r.uniform(*topo); a=r.normal(0,tort); lw=r.uniform(*larg); c=cores[int(r.integers(len(cores)))]; v=(.4+.6*t)*r.uniform(.8,1.12)
        for ox in ((-w,0,w) if inv else (0,)):
            y0,sg=(0,1) if inv else (h,-1); X=x+ox if inv else w/2+(x-w/2)*.5; ex=X+math.sin(a)*L+(0 if inv else (X-w/2)*1.1); ey=y0+sg*L*math.cos(a)*.98; mx,my=(X+ex)/2-(ex-X)*.22,y0+sg*L*.55
            g=cairo.LinearGradient(X,y0,ex,ey); g.add_color_stop_rgb(0,*[u*v*.45 for u in c]); g.add_color_stop_rgb(1,*[min(1,u*v*1.15) for u in c]); k.set_source(g)
            k.move_to(X-lw/2,y0); k.curve_to(mx-lw/2,my,mx-lw/2,my,ex,ey); k.curve_to(mx+lw/2,my,mx+lw/2,my,X+lw/2,y0); k.close_path(); k.fill()
    a=np.frombuffer(s.get_data(),np.uint8).reshape(h,w,4).astype(np.float32).copy(); al=a[...,3:]; rgb=a[...,:3][...,::-1]/np.maximum(al/255,1e-3); return np.dstack([np.clip(rgb,0,255),al])
def png(n,c): c=sangra(c); cv2.imwrite(OUT+n+'.png',np.clip(c,0,255).astype(np.uint8)[...,[2,1,0,3]])
png('franja',lamina(1024,256,1500,61,P,(.45,.98),(2,4.5),True,.1))
VG=[(.30,.42,.16),(.40,.50,.20),(.24,.36,.15),(.55,.55,.27),(.62,.55,.33)]
png('capim',lamina(512,256,120,62,VG,(.4,.97),(5,10),False,.16))
# folha de palmeira/samambaia
def fronde():
    w,h=256,1024; s=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h); k=cairo.Context(s); r=np.random.default_rng(63)
    for i in range(96):
        y=h-20-i*(h-50)/96; t=1-y/h; L=122*math.sin(math.pi*min(1,.16+t*.86))**.6+4
        for sg in (-1,1):
            a=.55+.35*t+r.normal(0,.05); ex,ey=w/2+sg*L,y-L*math.tan(a)*.42; v=r.uniform(.7,1.1); g=cairo.LinearGradient(w/2,y,ex,ey); g.add_color_stop_rgb(0,.10*v,.17*v,.07*v); g.add_color_stop_rgb(1,.33*v,.45*v,.17*v); k.set_source(g)
            k.move_to(w/2,y+5); k.curve_to(w/2+sg*L*.5,y-L*.05,ex-sg*8,ey+7,ex,ey+r.normal(6,5)); k.curve_to(ex-sg*12,ey-3,w/2+sg*L*.45,y-L*.22,w/2,y-5); k.close_path(); k.fill()
    k.set_source_rgb(.42,.40,.2); k.move_to(w/2-4,h); k.line_to(w/2-1,8); k.line_to(w/2+1,8); k.line_to(w/2+4,h); k.fill()
    a=np.frombuffer(s.get_data(),np.uint8).reshape(h,w,4).astype(np.float32).copy(); return np.dstack([np.clip(a[...,:3][...,::-1]/np.maximum(a[...,3:]/255,1e-3),0,255),a[...,3:]])
png('fronde',fronde())
# folha larga (taioba, bananeira): nervura e brilho
def larga():
    w,h=512,1024; y,x=np.mgrid[0:h,0:w].astype(np.float32); u=(x-w/2)/(w/2); t=1-y/h; prof=np.where(t<.1,0,np.clip(np.sin(np.pi*np.clip((t-.1)/.9,0,1)**.62),0,1))**.8*.93+.012*(t<.13)*2.4; on=.025*np.sin(t*70+u*2)*(t>.14)
    a=np.clip((prof+on-np.abs(u))*60,0,1); s=np.abs(u)/np.maximum(prof,.02); f=(t-.42*np.abs(u)*.9)*15; ner=np.exp(-((f-np.round(f))*11)**2)*(s>.02); cen=np.exp(-(u*42)**2); gr=ru(24,oit=5,seed=64)[:,:512]; gr=cv2.resize(gr,(w,h))
    v=.42+.2*gr+.16*np.sin((f)*2*np.pi)*(1-s)*.8-.12*s; rgb=rampa(v,[(18,40,16),(36,70,26),(64,104,38),(104,140,58)]); rgb=rgb*(1-.45*ner[...,None])+np.array([128,150,78])*.45*ner[...,None]; rgb=rgb*(1-cen[...,None])+np.array([150,164,96])*cen[...,None]
    return np.dstack([rgb,a*255]).astype(np.float32)
c=larga(); png('folha_larga',cv2.resize(c,(256,512),interpolation=cv2.INTER_AREA))
# --- parede de barro com faixa pintada e gasta
gr=ru(8,oit=7,p=.6,seed=71); gf=ru(140,oit=3,seed=72); mg=ru(3,oit=5,seed=73)
wall=rampa(.5+.5*(gr-.5)+.22*(gf-.5)+.35*(mg-.5),[(150,116,82),(184,148,108),(208,176,136),(224,198,162)])
pint=np.zeros((N,N),np.uint8); y1,y2=int(N*.07),int(N*.36); cv2.rectangle(pint,(0,y1),(N,y2),255,-1); cv2.rectangle(pint,(0,int(N*.86)),(N,int(N*.965)),255,-1)
S=N//8; branco=np.zeros((N,N),np.uint8)
for i in range(-1,9):
    for e,l in ((0,15),(44,8)): cv2.polylines(branco,[np.array([(i*S,y2-46-e),(i*S+S//2,y1+66-e+22),((i+1)*S,y2-46-e)],np.int32)],False,255,l,cv2.LINE_AA)
    cv2.fillPoly(branco,[np.array([(i*S+S//2-24,y2-26),(i*S+S//2+24,y2-26),(i*S+S//2,y2-78)],np.int32)],255,cv2.LINE_AA)
    for k in range(2): x=i*S+S//4+k*S//2; cv2.fillPoly(branco,[np.array([(x-30,int(N*.945)),(x+30,int(N*.945)),(x,int(N*.88))],np.int32)],255,cv2.LINE_AA)
for y in (y1+12,y2-10): cv2.line(branco,(0,y),(N,y),255,5)
gasta=np.clip((ru(20,oit=6,p=.62,seed=74)-.2)*6,0,1); P1=(cv2.GaussianBlur(pint,(0,0),1.2)/255*gasta)[...,None]; P2=(cv2.GaussianBlur(branco,(0,0),1)/255*np.clip(gasta*1.05-.05,0,1)*(.72+.28*gf))[...,None]
w2=wall*(1-P1*.9)+(np.array([132,58,34])*(.72+.5*gr[...,None]))*P1*.9; w2=w2*(1-P2*.85)+(np.array([228,204,164])*(.8+.3*gf[...,None]))*P2*.85
ra=ru(9,oit=6,p=.6,seed=75); tr=np.exp(-((ra-.5)*130)**2)*np.clip((mg-.5)*5,0,1); w2*=(1-.16*tr[...,None]); grava('parede',w2); grava('parede_n',normal(cv2.GaussianBlur(gr*.8+gf*.12-tr*.25+P1[...,0]*.02,(0,0),.7),6),80)
# --- trançado de fibra
def trama():
    n=512; y,x=np.mgrid[0:n,0:n].astype(np.float32); q=32; i,k=(x//q).astype(int),(y//q).astype(int); par=(i+k)%2==0; fx,fy=(x%q)/q,(y%q)/q
    s=np.where(par,fy,fx); l=np.where(par,fx,fy); alt=np.sqrt(np.clip(1-((s-.5)*2.1)**2,0,1))*(.55+.45*np.sin(l*np.pi)); fi=np.where(par,ru(6,160,4,n=n,seed=81),ru(160,6,4,n=n,seed=82)); tom=np.random.default_rng(83).random((16,16))[k,i]
    return rampa(.18+.3*alt+.4*fi+.22*(tom-.5),[(40,24,13),(104,68,38),(158,114,68),(196,156,104)])*(.25+.75*np.clip(alt*1.6,0,1))[...,None],alt*.8+fi*.18
c,h=trama(); grava('trama',c); grava('trama_n',normal(h,3.5),80)
# --- cerâmica preta gravada; barro; pedra; corda; pele
def ceram():
    n=1024; g=ru(40,oit=5,seed=91,n=n); b=rampa(.25+.5*g,[(18,15,14),(34,29,26),(54,46,40)]); m=np.zeros((n,n),np.uint8)
    for y0,y1_ in ((330,560),(700,760)):
        cv2.rectangle(m,(0,y0),(n,y0+7),255,-1); cv2.rectangle(m,(0,y1_),(n,y1_+7),255,-1); p=128 if y0==330 else 64
        for i in range(-1,n//p+1):
            cv2.polylines(m,[np.array([(i*p,y1_-14),(i*p+p//2,y0+20),((i+1)*p,y1_-14)],np.int32)],False,255,7,cv2.LINE_AA)
            if p==128: cv2.polylines(m,[np.array([(i*p+64,y1_-22),(i*p+90,y1_-66),(i*p+64,y1_-110),(i*p+38,y1_-66)],np.int32)],True,255,6,cv2.LINE_AA)
    f=cv2.GaussianBlur(m,(0,0),1.2)/255; gs=np.clip((ru(30,oit=5,seed=92,n=n)-.3)*5,0,1); return b*(1-f[...,None]*.9)+np.array([176,112,62])*(f*(.4+.6*gs))[...,None]*.9,g*.12-f*.6
c,h=ceram(); grava('ceramica',c); grava('ceramica_n',normal(cv2.GaussianBlur(h,(0,0),1),4),80)
g=ru(6,oit=7,p=.62,seed=95); gf=ru(120,oit=3,seed=96); ta=ru(2,60,4,seed=97); grava('barro',rampa(.35*g+.25*gf+.4*ta,[(92,46,28),(138,74,45),(168,98,62),(192,128,88)]),80,512)
a=ru(6,oit=7,p=.62,seed=101); b=1-np.abs(ru(7,oit=6,p=.58,seed=102)*2-1); mus=np.clip((ru(5,oit=6,seed=103)-.58)*6,0,1)[...,None]; r=rampa(.55*a+.45*gf*.6+.2*b,[(52,49,45),(96,91,84),(136,130,120),(172,166,152)]); grava('pedra',r*(1-mus*.6)+np.array([74,86,46])*mus*.6,82,512); grava('pedra_n',normal(cv2.resize(a+.25*gf,(512,512)).astype(np.float32),7),80)
n=256; y,x=np.mgrid[0:n,0:n].astype(np.float32); f=((x+y*2)/32)%1; h=np.sqrt(np.clip(1-((f-.5)*2)**2,0,1)); fi=ru(60,oit=4,n=n,seed=111); grava('corda',rampa(.55*h+.45*fi,[(70,50,32),(150,120,84),(206,180,138)])); grava('corda_n',normal(h+fi*.3,4))
p=ru(90,oit=4,p=.7,n=512,seed=121); q=ru(6,oit=5,n=512,seed=122); grava('pele',rampa(.5+.35*(p-.5)+.5*(q-.5),[(104,62,42),(134,84,58),(156,102,72)])); grava('pele_n',normal(p,1.6))
for f,o,t in (('Bark002','casca_a',(1.0,.93,.86)),('Bark015','casca_b',(1.1,1.0,.95))):
    c=cv2.imread(f'/tmp/busca/{f}_Color.jpg')[...,::-1].astype(np.float32); grava(o,(c*.6+lum(c)[...,None]*.4)*np.array(t),80); grava(o+'_n',cv2.imread(f'/tmp/busca/{f}_NormalGL.jpg')[...,::-1].astype(np.float32),78)
g=ru(5,oit=7,p=.6,seed=131); f=ru(3,90,4,seed=132); mi=rampa(.45*g+.4*f+.15*gf,[(150,84,26),(206,136,52),(236,180,92),(250,216,150)]); v=np.exp(-((ru(6,oit=5,seed=133)-.5)*70)**2)[...,None]; grava('mica',mi,82,512)

# rede de algodão, piso de pedra encaixada
n=512; y,x=np.mgrid[0:n,0:n].astype(np.float32); co=np.array([(206,188,152),(142,58,38),(206,188,152),(176,122,52),(44,58,72),(206,188,152),(142,58,38),(40,30,26)],np.float32)
fx=co[(y//32).astype(int)%8]; te=(.72+.28*np.abs(np.sin(x*np.pi/4)))*(.75+.25*np.abs(np.sin(y*np.pi/3+(x//4)%2*1.57)))*(.8+.35*ru(60,oit=4,n=n,seed=141)); grava('rede',fx*te[...,None])
n=1024; y,x=np.mgrid[0:n,0:n].astype(np.float32)-n/2; R_=np.hypot(x,y)/n*2; A=np.arctan2(y,x)/(2*np.pi)%1; ped=cv2.imread(OUT+'pedra.jpg')[...,::-1].astype(np.float32); ped=np.tile(ped,(2,2,1)); an=np.clip((R_*6.2).astype(int),0,7); fr=R_*6.2-an; q=np.array([6,11,17,23,29,35,41,47])[an]; u=A*q+an*.37; id_=(u.astype(int)%q)+an*60; fu=u%1
bd=np.minimum(np.minimum(fu,1-fu)*2*np.pi*np.maximum(R_,.05)/q*n/2,np.minimum(fr,1-fr)/6.2*n/2)+ (ru(40,oit=5,seed=142)-.5)*7; ju=np.clip((bd-4)/4,0,1); to=np.random.default_rng(7).uniform(.7,1.15,600)[id_]; cr=np.where((an==3)[...,None],np.array([1.15,.6,.45]),np.array([1.12,1.02,.86])); pi=ped*to[...,None]*cr; pi=pi*ju[...,None]+np.array([62,42,30])*(1-ju[...,None]); grava('piso',pi,82); grava('piso_n',normal(cv2.GaussianBlur(ju*.9+lum(ped)/600,(0,0),1.2),3),80)
