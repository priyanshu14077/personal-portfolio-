"""Sculpts the story's guide from distance fields. Run from app/:
uv run --no-project --with numpy --with scikit-image --with fast-simplification python scripts/sculpt-person.py public/story/person.bin > src/components/story/person.json
"""
import json, sys, numpy as np
from skimage.measure import marching_cubes
import fast_simplification as fs
V=lambda *a:np.array(a,float)
ln=lambda p:np.sqrt((p*p).sum(-1))
def ell(p,c,r):
    r=V(*r); q=(p-V(*c)); k0=ln(q/r); k1=ln(q/(r*r)); return k0*(k0-1)/np.maximum(k1,1e-9)
def cap(p,a,b,ra,rb=None):
    rb=ra if rb is None else rb; a,b=V(*a),V(*b); ba=b-a
    h=np.clip(((p-a)@ba)/(ba@ba),0,1); return ln(p-a-h[...,None]*ba)-(ra+(rb-ra)*h)
def box(p,c,h,r):
    q=np.abs(p-V(*c))-V(*h)+r; return ln(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
def tor(p,c,R,r,sy=1,sz=1):
    q=(p-V(*c))/V(1,1,sz); a=np.sqrt(q[...,0]**2+q[...,2]**2)-R; return np.sqrt(a*a+(q[...,1]/sy)**2)-r
def su(k,*d):
    o=d[0]
    for x in d[1:]:
        h=np.clip(.5+.5*(x-o)/k,0,1); o=x*(1-h)+o*h-k*h*(1-h)
    return o
def ss(k,a,b): return -su(k,-a,b)
sx=lambda p:np.concatenate([np.abs(p[...,:1]),p[...,1:]],-1)

# Head: origin at the base of the neck; crown near 0.30. Faces +z.
EYE=(.0315,.170,.0655)
def face(p):
    s=sx(p)
    d=su(.04,ell(p,(0,.198,-.012),(.083,.097,.098)),ell(p,(0,.142,.016),(.071,.084,.077)),ell(p,(0,.088,.045),(.038,.028,.034)))
    d=su(.03,d,ell(s,(.036,.114,.026),(.036,.036,.048)))            # full cheeks and jaw
    d=su(.022,d,ell(s,(.044,.146,.052),(.024,.02,.021)))
    d=su(.014,d,cap(s,(.014,.192,.078),(.046,.191,.062),.0085))     # brow ridge
    d=ss(.014,d,ell(s,(.0315,.170,.093),(.0185,.0115,.0125)))       # sockets
    lid=np.maximum(ln(s-V(*EYE))-.0186,-(ell(s,(.0315,.1695,.084),(.0165,.0085,.03))))
    d=su(.0035,d,lid)
    d=su(.01,d,cap(p,(0,.18,.082),(0,.147,.0985),.006,.0092))       # nose
    d=su(.007,d,ell(s,(.0105,.142,.092),(.0072,.006,.008)))
    d=su(.007,d,ell(p,(0,.1165,.0835),(.0225,.0048,.008)),ell(p,(0,.1072,.0825),(.0185,.0062,.0085))) # lips
    return su(.006,d,cap(s,(.027,.1175,.074),(.028,.118,.074),.007))
def head(p):
    s=sx(p)
    ear=ss(.006,ell(s,(.084,.158,-.012),(.0105,.028,.0175)),ell(s,(.094,.16,-.008),(.006,.018,.01)))
    d=su(.008,face(p),ear)
    return su(.03,d,cap(p,(0,-.04,-.022),(0,.1,-.012),.046,.044))
def hair(p):
    s=sx(p); x,y,z=p[...,0],p[...,1],p[...,2]
    d=ell(p,(0,.214,-.017),(.0905,.099,.1035))
    d=su(.035,d,ell(p,(.02,.286,.022),(.062,.026,.066)),ell(p,(-.034,.276,.044),(.044,.026,.042)))
    sweep=x*55+z*26+np.sin(y*40)*.8                                   # strands combed to one side
    d=d+.0019*np.sin(sweep*2.1)+.0011*np.sin(sweep*4.7+1)
    d=ss(.014,d,ell(p,(.004,.136,.09),(.0765,.107,.08)))             # face opening
    d=ss(.012,d,box(s,(.1,.128,.03),(.05,.05,.034),.01))
    d=ss(.012,d,box(p,(0,.05,0),(.2,.055,.2),.01))
    return np.maximum(d,-(head(p)+.003))
def flat(s,a,b,ra,rb):                                               # a capsule seen from the front
    q=s.copy(); q[...,2]=0; return cap(q,(*a,0),(*b,0),ra,rb)
def brows(p):
    s=sx(p); d=su(.004,flat(s,(.0165,.1935),(.034,.1975),.0032,.0033),flat(s,(.034,.1975),(.051,.191),.0033,.0012))
    return np.maximum(np.maximum(head(p)-.0024+.0007*np.sin(s[...,0]*900+s[...,1]*500),d),-(p[...,2]-.03))
def lips(p):
    s=sx(p); d=np.minimum(su(.003,flat(s,(.004,.1172),(.0225,.1158),.0034,.0008)),flat(s,(0,.1078),(.018,.1128),.0042,.001))
    return np.maximum(np.maximum(face(p)-.0011,d),-(p[...,2]-.03))
def mouth(p):
    s=sx(p); d=np.minimum(flat(s,(0,.1124),(.017,.1135),.0009,.0009),flat(s,(.017,.1135),(.0262,.1168),.0009,.0007))
    return np.maximum(np.maximum(face(p)-.0014,d),-(p[...,2]-.03))
def strings(p):
    return np.maximum(np.maximum(torso(p)-.0045,flat(sx(p),(.03,.405),(.034,.27),.0042,.0042)),-p[...,2])
def tint(p):
    s=sx(p); c=np.ones(p.shape); m=lambda d,w:np.clip(1-d/w,0,1)[:,None]
    lips=np.minimum(ell(p,(0,.1165,.0855),(.0235,.0055,.012)),ell(p,(0,.1068,.0845),(.0195,.0068,.012)))
    c=c*(1-m(ell(s,(.048,.14,.06),(.014,.012,.02)),.02)*(1-V(1,.9,.88)))
    c=c*(1-m(np.abs(p[:,2]-.095),.012)*m(np.abs(p[:,1]-.146),.012)*(1-V(1,.9,.88)))
    beard=np.clip((.128-p[:,1])/.03,0,1)*np.clip((p[:,1]-.055)/.02,0,1)*np.clip((p[:,2]+.02)/.03,0,1)
    return np.clip(c*(1-beard[:,None]*(1-V(.86,.87,.9))*(1-m(np.maximum(lips,0),.004))),0,1)
# Torso: origin at the waist.
def torso(p):
    s=sx(p); y=p[...,1]
    d=su(.07,ell(p,(0,.29,0),(.165,.19,.112)),ell(p,(0,.05,.004),(.15,.19,.112)),cap(s,(0,.395,-.008),(.145,.372,-.008),.06,.055))
    d=su(.03,d,ell(p,(0,.0,.002),(.154,.13,.116)))
    d=su(.014,d,su(.01,np.maximum(ell(p,(0,-.045,.002),(.158,.5,.12)),np.abs(y+.05)-.02)-.004))  # ribbed hem
    d=su(.022,d,tor(p,(0,.455,-.028),.068,.026,1.15,.95),ell(p,(0,.405,-.105),(.088,.075,.04)))  # hood
    d=su(.016,d,box(p,(0,.06,.1),(.082,.046,.008),.008))            # pocket
    folds=.0035*np.sin(y*75+9*np.abs(p[...,0]))*np.exp(-((y-.12)/.1)**2)
    return ss(.012,d+folds,cap(p,(0,.42,-.012),(0,.6,-.005),.05,.06))
def hips(p):
    s=sx(p); return su(.05,ell(p,(0,-.05,0),(.134,.085,.094)),cap(s,(.075,-.06,0),(.082,-.13,0),.082))
def arm(p):
    y=p[...,1]; d=su(.03,ell(p,(-.014,-.004,0),(.056,.056,.06)),cap(p,(0,-.02,0),(0,-.27,0),.053,.0455)); return d+.0022*np.sin(y*85+p[...,2]*25)*np.exp(-((y+.23)/.07)**2)
def fore(p):
    y=p[...,1]; d=cap(p,(0,0,0),(0,-.215,.0),.0465,.037); d=su(.012,d,tor(p,(0,-.222,0),.026,.0125,1.7,1)); return d+.0022*np.sin(y*80)*np.exp(-((y+.03)/.05)**2)
def hand(p):
    d=su(.016,cap(p,(0,.03,0),(0,-.02,0),.022),box(p,(0,-.048,.002),(.0135,.034,.034),.013))
    for i,(z,l) in enumerate([(.026,.05),(.009,.058),(-.008,.054),(-.024,.042)]):
        d=su(.006,d,su(.004,cap(p,(0,-.076,z),(-.006,-.076-l*.55,z),.0088,.008),cap(p,(-.006,-.076-l*.55,z),(-.022,-.076-l,z),.008,.0068)))
    return su(.012,d,su(.005,cap(p,(-.002,-.03,.028),(-.012,-.062,.05),.011,.009),cap(p,(-.012,-.062,.05),(-.018,-.086,.052),.009,.0075)))
def thigh(p):
    y=p[...,1]; return su(.02,cap(p,(0,0,0),(0,-.41,0),.084,.059),ell(p,(0,-.04,-.022),(.075,.09,.08)))+.002*np.sin(y*70+p[...,0]*40)*np.exp(-((y+.38)/.06)**2)
def shin(p):
    y=p[...,1]; d=su(.03,cap(p,(0,0,0),(0,-.385,0),.059,.047),ell(p,(0,-.12,-.018),(.052,.1,.052))); return su(.008,d,tor(p,(0,-.388,0),.038,.012,1.5,1))+.003*np.sin(y*95)*np.exp(-((y+.34)/.05)**2)
def shoe(p):
    d=su(.03,ell(p,(0,-.03,.01),(.046,.05,.066)),ell(p,(0,-.052,.105),(.046,.034,.075)),cap(p,(0,.03,-.012),(0,-.02,-.012),.044))
    d=ss(.008,d,cap(p,(0,.03,-.012),(0,.12,-.012),.036)); 
    for z in(.035,.057,.079): d=su(.004,d,cap(sx(p),(0,-.004-(z-.035)*.42,z),(.02,-.012-(z-.035)*.45,z),.004))
    return np.maximum(d,-(p[...,1]+.076))
def sole(p):
    return np.maximum(su(.03,ell(p,(0,-.075,.0),(.05,.03,.07)),ell(p,(0,-.075,.105),(.051,.03,.082))),np.abs(p[...,1]+.081)-.0135)-.003
S=.0042; B=.0068
parts={ # name: field, bounds, cell, vertices kept
 'head':(head,(-.115,-.09,-.13),(.115,.32,.125),.0022,.16),'hair':(hair,(-.115,.06,-.14),(.115,.345,.125),.0026,.13),'brows':(brows,(-.06,.18,.04),(.06,.205,.105),.0014,.12),'lips':(lips,(-.03,.1,.05),(.03,.123,.105),.0011,.15),'mouth':(mouth,(-.03,.109,.05),(.03,.12,.105),.0008,.1),'strings':(strings,(-.045,.255,.05),(.045,.42,.15),.0026,.12),
 'torso':(torso,(-.24,-.1,-.17),(.24,.52,.15),B,.17),'hips':(hips,(-.19,-.24,-.13),(.19,.06,.13),B,.13),
 'arm':(arm,(-.09,-.34,-.09),(.09,.08,.09),B,.25),'fore':(fore,(-.07,-.26,-.07),(.07,.06,.07),.006,.28),'hand':(hand,(-.05,-.15,-.05),(.04,.06,.075),.0036,.25),
 'thigh':(thigh,(-.11,-.49,-.12),(.11,.1,.11),B,.17),'shin':(shin,(-.08,-.42,-.09),(.08,.08,.08),.0062,.2),'shoe':(shoe,(-.07,-.1,-.08),(.07,.07,.2),S,.25),'sole':(sole,(-.07,-.11,-.09),(.07,-.05,.21),S,.22)}
out=bytearray(); meta={}
for n,(f,lo,hi,c,keep) in parts.items():
    lo,hi=V(*lo),V(*hi); ax=[np.arange(a,b+c,c) for a,b in zip(lo,hi)]
    g=np.stack(np.meshgrid(*ax,indexing='ij'),-1); v,t,_,_=marching_cubes(f(g),0,spacing=(c,)*3); v=v+lo
    v,t=fs.simplify(v.astype(np.float32),t.astype(np.int32),1-keep); v=v.astype(float)
    e=c*.6; N=np.stack([f(v+e*np.eye(3)[i])-f(v-e*np.eye(3)[i]) for i in range(3)],-1); N/=np.maximum(ln(N)[:,None],1e-9)
    fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    if (fn*N[t[:,0]]).sum()<0: t=t[:,::-1]
    m={'v':len(v),'i':t.size,'o':len(out)}
    out+=(np.round(v*50000).astype('<i2')).tobytes()+(np.round(N*127).astype('i1')).tobytes(); out+=b'\0'*(-len(out)%4)
    if n=='head': m['c']=len(out); out+=np.round(tint(v)*255).astype('u1').tobytes(); out+=b'\0'*(-len(out)%4)
    m['t']=len(out); out+=t.astype('<u2').tobytes(); out+=b'\0'*(-len(out)%4); meta[n]=m; assert np.abs(v*50000).max()<32767
open(sys.argv[1],'wb').write(out); print(json.dumps(meta)); print(len(out)/1000,'KB',sum(m['v'] for m in meta.values()),'verts',file=sys.stderr)
