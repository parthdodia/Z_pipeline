# v2: every cut sits on the 120 bpm grid (0.5 s) of music-war-drums-take1.mp3
K='clip-scene-'
S=[(K+'1-hook-face',0,2.0,2.0,'HE KNOWS ONLY/THE WAY IN',None,0),
('transition-breach',0,1.0,1.0,'THE CHAKRAVYUHA',None,.05),
(K+'3-vow',1.5,3.0,1.5,'',None,.03),
('shot-04-breach-v2',1.15,1.65,.5,'',None,0),        # the closed wall, half a second before the drop
('shot-04-breach',1.0,2.5,1.5,'',None,.05),          # the burst, on the drop at 5.0
('shot-04-breach-v2',3.9,4.9,1.0,'ABHIMANYU',None,.05),
('transition-breach',1.3,2.8,1.5,'',None,.05),
(K+'4-breach',2.0,4.5,2.5,'JAYADRATHA/SEALS THE PATH',None,.1),
(K+'5-bow',0,1.0,1.0,'KARNA',(0,.08,.55),.05),
(K+'5-bow',3.3,4.3,1.0,'',None,.12),
('shot-09-leap',.45,1.95,1.5,'',None,.04),
('shot-09-leap',2.9,4.0,1.0,'',None,.04),
('shot-10-wheel',.45,1.17,1.0,'',None,0),       # 1.2-1.9 s skipped: the wheel floats free of his hands
('shot-10-wheel',1.92,3.3,1.0,'',None,0),
('shot-10-wheel',3.3,4.8,1.5,'',None,.08),
(K+'6-mace',0,1.0,1.0,'',None,.1),
(None,0,0,.5,'',None,0),
(K+'6-mace',5.2,6.5,3.0,'HE NEVER CAME OUT',None,0)]
F='music-war-drums-take1.mp3'
# music: file, from, at, length, gain dB, fade in, fade out. Drop at 5.0, near-silence at 16.0, return at 18.0
M=[(F,5.0,0,16.0,3,.02,.02),(F,26.0,16.0,4.5,3,.02,.03),(F,32.0,21.0,3.0,3,0,.8)]
A=[('wind',0,5,-34,.3,.4),('heartbeat',0,2.0,-25,.1,.1),('bow-draw',.35,None,-22,0,.05),('bow-draw-2',1.2,None,-22,0,.05),
('whoosh-heavy',2.0,None,-23,0,.1),('battle-cry',3.1,None,-17,0,.1),
('sub-drop',5.0,None,-16,0,.3),('siege-impact',5.05,None,-16,0,.3),('chariot-crash',5.1,None,-18,0,.3),('arrow-release-2',7.2,None,-19,0,.1),('cavalry',5.0,4.0,-24,.02,.3),('battle',5.0,11.0,-28,.05,.3),
('impact-hit',9.0,None,-15,0,.3),('boom',9.0,None,-17,0,.4),
('arrow-release',11.55,None,-19,0,.1),('wood-crack',12.5,None,-15,0,.05),('arrow-hit',12.5,None,-18,0,.05),
('sword-draw',13.5,None,-19,0,.1),('whoosh-heavy-2',14.2,None,-18,0,.1),('arrow-volley',13.9,None,-21,0,.3),('shield-block',15.0,None,-17,0,.1),
('breathing',16.0,1.9,-24,.1,.2),('sub-drop',18.0,None,-16,0,.3),('battle-cry-2',18.05,None,-15,0,.2),('lion-roar',18.05,1.4,-23,0,.3),
('whoosh-heavy',19.6,.85,-20,.1,.02),('conch',21.3,2.6,-21,.05,.6),('wind',21.0,3.0,-32,.2,.3)]
