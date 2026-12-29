"""Rough cut of the wordless Abhimanyu reel: existing clips + 2 new shots, sounds from our own library only.
   python make_cut.py <out.mp4>    (never overwrites)"""
import sys, os, numpy as np, av, soundfile as sf
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import resample_poly
from PIL import Image, ImageDraw, ImageFont, ImageFilter
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.normpath(os.path.join(H,'..','..'))
C=os.path.join(R,'art','videos','abhimanyu-chakravyuha','clips'); SFX=os.path.join(R,'renderer','public','sfx')
OUT=sys.argv[1]; assert not os.path.exists(OUT),'exists: '+OUT
W,HT,FPS,SR=1080,1920,24,48000
N1,N2='shot-04-breach','shot-10-wheel'
# clip, in, out, length, text, crop (x0,y0,width share), punch-in
import importlib; L=importlib.import_module(sys.argv[2] if len(sys.argv)>2 else 'shots'); S,A,M=L.S,L.A,getattr(L,'M',[])   # M: music pieces (file, from s, at s, length, gain dB, fade in, fade out)
FONT=os.environ['CUT_FONT']
def font(z):
    f=ImageFont.truetype(FONT,z); f.set_variation_by_axes([900]); return f
def path(n): return os.path.join(H,n+'.mp4') if n.startswith('shot-') else os.path.join(C,n+'.mp4')
def segment(s):
    n,a,b,d,txt,crop,punch=s; k=round(d*FPS)
    if n is None: return [np.zeros((HT,W,3),np.uint8)]*k
    F=[]
    for f in av.open(path(n)).decode(video=0):
        if f.time>b+.06: break
        if f.time>=a-.06: F.append((f.time,f.to_image()))
    lab=None
    if txt:
        lab=Image.new('RGBA',(W,HT)); g=ImageDraw.Draw(lab); y=300
        for i,l in enumerate(txt.split('/')):
            ft=font(118 if i==0 or s[0]=='clip-scene-1-hook-face' else 72)
            while g.textlength(l,font=ft)>W-130: ft=font(ft.size-2)
            g.text((W/2,y),l,font=ft,anchor='mm',fill=(245,230,200,255),stroke_width=0); y+=ft.size+16
        sh_=Image.new('RGBA',(W,HT)); sh_.putalpha(lab.getchannel('A').filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(9)).point(lambda q:min(255,int(q*1.5)))); lab=Image.alpha_composite(sh_,lab)
    o=[]
    for i in range(k):
        t=a+(b-a)*i/k; im=min(F,key=lambda x:abs(x[0]-t))[1]; w,h=im.size
        x0,y0,sh=crop or (0,0,1); z=1+punch*max(0,1-i/6)+.03*i/k
        bw=min(w*sh,h*sh*W/HT)/z; bh=bw*HT/W; cx=(x0+sh/2)*w; cy=(y0+sh/2)*h
        jit=punch*60*max(0,1-i/9); cx+=jit*np.sin(i*2.4); cy+=jit*np.cos(i*3.1)
        l=min(max(cx-bw/2,0),w-bw); tp=min(max(cy-bh/2,0),h-bh)
        im=im.convert('RGB').resize((W,HT),Image.BICUBIC,box=(l,tp,l+bw,tp+bh))
        if lab: im.paste(lab,(0,0),lab)
        o.append(np.asarray(im))
    return o
def snd(name):
    x,r=sf.read(os.path.join(SFX,name+'.wav'),always_2d=True); x=np.repeat(x,2,1) if x.shape[1]==1 else x[:,:2]
    return x if r==SR else resample_poly(x,SR,r,axis=0)
with ThreadPoolExecutor(6) as p: segs=list(p.map(segment,S))
total=sum(len(s) for s in segs); mix=np.zeros((int(total/FPS*SR)+1,2))
for name,at,dur,db,fi,fo in A:
    x=snd(name); n=int(dur*SR) if dur else len(x); x=np.tile(x,(n//len(x)+1,1))[:n].copy()
    rms=np.sqrt((x**2).mean())+1e-9; x*=10**((db-20*np.log10(rms))/20)
    for ln,e in((fi,0),(fo,1)):
        m=min(int(ln*SR),n)
        if m: r=np.linspace(0,1,m)[:,None]; x[:m]*=1 if e else r; 
        if m and e: x[-m:]*=r[::-1]
    i=int(at*SR); x=x[:max(0,len(mix)-i)]; mix[i:i+len(x)]+=x
for fn,src,at,dur,db,fi,fo in M:
    c=av.open(os.path.join(H,fn)); rs=av.AudioResampler('fltp','stereo',SR)
    x=np.concatenate([g.to_ndarray() for f in c.decode(audio=0) for g in rs.resample(f)],1).T
    x=x[int(src*SR):int((src+dur)*SR)].copy()*10**(db/20); n=len(x)
    a_,b_=int(fi*SR),int(fo*SR)
    if a_: x[:a_]*=np.linspace(0,1,a_)[:,None]
    if b_: x[-b_:]*=np.linspace(1,0,b_)[:,None]
    i=int(at*SR); x=x[:max(0,len(mix)-i)]; mix[i:i+len(x)]+=x
mix=np.tanh(mix*1.1)*.89; wav=OUT[:-4]+'-sound.wav'; sf.write(wav,mix,SR)
o=av.open(OUT,'w',options={'movflags':'+faststart'})
v=o.add_stream('libx264',rate=FPS,options={'crf':'18','preset':'veryfast'}); v.width,v.height,v.pix_fmt=W,HT,'yuv420p'
au=o.add_stream('aac',rate=SR,layout='stereo'); au.bit_rate=192000
for s in segs:
    for f in s: o.mux(v.encode(av.VideoFrame.from_ndarray(f,format='rgb24')))
o.mux(v.encode())
for i in range(0,len(mix),1024):
    fr=av.AudioFrame.from_ndarray(np.ascontiguousarray(mix[i:i+1024].T.astype(np.float32)),format='fltp',layout='stereo'); fr.sample_rate=SR; fr.pts=i; o.mux(au.encode(fr))
o.mux(au.encode()); o.close(); print(round(total/FPS,2),'s, peak',round(float(abs(mix).max()),2))
