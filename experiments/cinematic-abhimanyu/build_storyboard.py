"""Draws storyboard.html from the shot list below (frames come from the existing clips; nothing is generated)."""
import base64, io, os
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(H,'..','..')
C=os.path.join(R,'art','videos','abhimanyu-chakravyuha','clips')
def grab(name,times):
    p=os.path.join(C,name+'.mp4')
    try:
        import av
        F=[(f.time,f) for f in av.open(p).decode(video=0)]
        pick=lambda t:min(F,key=lambda x:abs(x[0]-t))[1].to_image()
    except ImportError:
        import cv2
        c=cv2.VideoCapture(p); fps=c.get(5); n=int(c.get(7))
        def pick(t):
            c.set(1,min(n-1,int(t*fps))); return Image.fromarray(c.read()[1][:,:,::-1])
    o=[]
    for t in times:
        b=io.BytesIO(); pick(t).convert('RGB').resize((270,480)).save(b,'JPEG',quality=84)
        o.append('data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode())
    return o
# length, clip, in, out, title, picture, on-screen text, sound, source
S=[
(2.0,'clip-scene-1-hook-face',0,2.0,'The eyes','Bow drawn, eyes locked on the formation. Slow push in.','HE KNOWS ONLY THE WAY IN','Near silence. Bowstring creaks, one heartbeat.','7.33.4'),
(1.2,'transition-breach',0,1.2,'The formation','Fast sweep over ring after ring of warriors.','THE CHAKRAVYUHA','War drums start.','7.33.2-3'),
(1.8,'clip-scene-3-vow',1.2,3.0,'The cry','He raises his bow and roars.','','Battle cry. Drums build, then a half-beat of silence.','7.33.7'),
(3.0,None,'breach',0,'He breaks in','Low camera, head on. His chariot bursts through the shield line toward us, dust and shields flying aside, Abhimanyu shooting at full gallop.','ABHIMANYU','THE DROP. Full drums and brass, chariot crash, hooves.','7.34.3-4'),
(1.0,'transition-breach',1.8,2.8,'Deeper in','Racing between the ranks at ground level.','','Hooves and wheels on the beat.','7.34.4-5'),
(2.8,'clip-scene-4-breach',1.9,4.7,'The path closes','From above: Jayadratha drives into the gap and seals it.','JAYADRATHA / SEALS THE PATH','One huge low hit. Drums turn darker.','7.41.4'),
(1.4,'clip-scene-5-bow',0,1.4,'Karna','Karna on his chariot, arrows crossing the sky.','KARNA','Arrow release, string snap.','7.46.7'),
(1.2,'clip-scene-5-bow',3.2,4.4,'Bow broken','Abhimanyu stands with half a bow in each hand.','','Wood crack. Music thins.','7.46.7-8'),
(1.0,'transition-bow',0.9,1.9,'Arrow storm','Arrows slam into the ground.','','Volley hits, four quick beats.','7.46.8'),
(3.8,None,'wheel',0,'The wheel','Ringed by war chariots, he heaves a chariot wheel above his head and charges. Slow motion, camera rising with the wheel.','','Music cuts out. Breath, ringing, then his roar and a full choir.','7.46.9'),
(1.2,'clip-scene-6-mace',0,1.2,'The mace','Wheel in splinters, the mace raised over him. We cut before it falls.','','Rising swell, cut dead.','7.47.1-3'),
(0.5,None,'black',0,'Black','Nothing.','','Silence.',''),
(2.6,'clip-scene-6-mace',5.2,6.5,'Sunset','The rings, still closed, at sunset. Played at half speed.','HE NEVER CAME OUT','One conch. Loops back to his eyes.','7.47.4-5'),
]
ART={
'breach':'''<svg viewBox="0 0 270 480"><rect width="270" height="480" fill="#d9c7a2"/><g stroke="#6b5637" stroke-width="2" fill="none"><path d="M0 190H270M0 205H95M175 205H270"/><path d="M135 240L20 480M135 240L250 480M135 240L70 480M135 240L200 480" opacity=".35"/></g><g fill="#7d6847"><circle cx="20" cy="225" r="20"/><circle cx="58" cy="215" r="17"/><circle cx="212" cy="215" r="17"/><circle cx="250" cy="225" r="20"/><circle cx="35" cy="140" r="13"/><circle cx="238" cy="130" r="14"/><circle cx="75" cy="105" r="9"/><circle cx="200" cy="90" r="9"/></g><g fill="none" stroke="#3a2c1a" stroke-width="5" stroke-linecap="round"><circle cx="78" cy="335" r="42"/><circle cx="192" cy="335" r="42"/><path d="M85 290H185V335H85zM135 290V215M135 235L95 225M135 235L170 245"/><path d="M90 185Q70 225 90 268"/><path d="M90 225H160"/></g><circle cx="135" cy="198" r="16" fill="#9c2f22"/><path d="M108 350l-18 95M162 350l18 95" stroke="#3a2c1a" stroke-width="16" stroke-linecap="round"/><path d="M30 440q105-50 210 0" stroke="#fff" stroke-width="16" fill="none" opacity=".5"/></svg>''',
'wheel':'''<svg viewBox="0 0 270 480"><rect width="270" height="480" fill="#d3a77a"/><ellipse cx="135" cy="365" rx="128" ry="42" fill="none" stroke="#6b4a30" stroke-width="3" stroke-dasharray="7 6"/><g fill="#6b4a30"><rect x="6" y="292" width="34" height="38"/><rect x="50" y="272" width="26" height="30"/><rect x="194" y="272" width="26" height="30"/><rect x="230" y="292" width="34" height="38"/></g><g fill="none" stroke="#33241a" stroke-width="6" stroke-linecap="round"><circle cx="135" cy="112" r="68"/><circle cx="135" cy="112" r="11"/><path d="M135 44V180M67 112H203M87 64L183 160M183 64L87 160" stroke-width="4"/><path d="M135 255V345M135 270L88 165M135 270L182 165M135 345L98 430M135 345L176 425"/></g><circle cx="135" cy="232" r="19" fill="#9c2f22"/><path d="M245 420V210M236 225l9-17 9 17" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/></svg>''',
'black':'<svg viewBox="0 0 270 480"><rect width="270" height="480" fill="#000"/></svg>'}
t=0; cards=[]; bar=[]; tot=sum(s[0] for s in S)
for i,(d,clip,a,b,title,pic,txt,snd,src) in enumerate(S,1):
    new=clip is None and a!='black'
    if clip: ims=''.join(f'<img src="{u}" alt="">' for u in grab(clip,[a+.05,b-.05])); tag=f'Have it: {clip}, {a:g}-{b:g}s'
    else: ims=ART[a]; tag='NEW SHOT, sketch only' if new else 'Free'
    over=f'<div class="txt">{txt.replace(" / ","<br>")}</div>' if txt else ''
    cards.append(f'<article class="{"new" if new else ""}"><header><b>{i}</b><h2>{title}</h2><time>{t:.1f}-{t+d:.1f}s</time></header><div class="pic {"one" if not clip else ""}">{ims}{over}</div><p>{pic}</p><p class="snd"><b>Sound</b> {snd}</p><footer>{tag}{"<br>Text: "+src if src else ""}</footer></article>')
    bar.append(f'<i class="{"new" if new else ""}" style="flex:{d}">{i}</i>'); t+=d
html=f'''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Abhimanyu cinematic reel storyboard</title><style>
*{{box-sizing:border-box;margin:0}}body{{background:#f4f2ee;color:#1f1d1a;font:15px/1.45 "Segoe UI",sans-serif;padding:28px;max-width:1500px;margin:auto}}h1{{font-size:26px}}.sub{{margin:4px 0 16px;color:#57524a}}
.bar{{display:flex;gap:2px;margin-bottom:22px}}.bar i{{background:#c9c3b7;font:600 12px "Segoe UI";padding:5px 0;text-align:center;min-width:0}}.bar .new{{background:#a8321f;color:#fff}}
main{{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px}}article{{background:#fff;border:1px solid #d8d3c8;padding:12px;display:flex;flex-direction:column;gap:8px}}article.new{{border:2px solid #a8321f}}
header{{display:flex;gap:8px;align-items:baseline}}h2{{font-size:16px;flex:1}}time{{color:#57524a;font-variant-numeric:tabular-nums}}.pic{{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:3px;background:#000}}.pic.one{{grid-template-columns:1fr;justify-items:center}}.pic.one svg{{width:50%;display:block}}.pic img{{width:100%;display:block}}
.txt{{position:absolute;left:0;right:0;top:12%;text-align:center;color:#fff;font:700 15px Georgia,serif;letter-spacing:.04em;text-shadow:0 0 5px #000,0 1px 3px #000;padding:0 6px}}.snd{{color:#3d3932}}footer{{margin-top:auto;font-size:12.5px;color:#57524a}}.new footer{{color:#a8321f;font-weight:600}}@media print{{article{{break-inside:avoid}}}}
</style><h1>Abhimanyu: the way in</h1><p class="sub">Cinematic reel, no narration. {tot:.1f} seconds, {len(S)} shots. Red marks the 2 shots that don't exist yet. Each existing shot shows its first and last frame.</p><div class="bar">{''.join(bar)}</div><main>{''.join(cards)}</main></html>'''
open(os.path.join(H,'storyboard.html'),'w',encoding='utf8').write(html); print(round(tot,1),len(S))
