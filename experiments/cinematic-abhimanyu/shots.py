# clip, in, out, length on screen, text ('/' = new line), crop (x0, y0, share of width), punch-in on the cut
K='clip-scene-'
S=[(K+'1-hook-face',0,2.0,2.0,'HE KNOWS ONLY/THE WAY IN',None,0),
('transition-breach',0,1.2,1.2,'THE CHAKRAVYUHA',None,.06),
(K+'3-vow',1.2,3.0,1.8,'',None,0),
('shot-04-breach',0.75,2.45,1.7,'',None,0),
('shot-04-breach',3.65,4.95,1.3,'ABHIMANYU',None,.08),
('transition-breach',1.8,2.8,1.0,'',None,.05),
(K+'4-breach',1.9,4.7,2.8,'JAYADRATHA/SEALS THE PATH',None,.1),
(K+'5-bow',0,1.4,1.4,'KARNA',(0,.08,.55),.05),
(K+'5-bow',3.2,4.4,1.2,'',None,.12),
('transition-bow',0.9,1.9,1.0,'',None,.1),
('shot-10-wheel',0.45,1.17,.72,'',None,0),   # 1.2-1.9 s skipped: the wheel floats free of his hands
('shot-10-wheel',1.92,5.0,3.08,'',None,.04),
(K+'6-mace',0,1.2,1.2,'',None,.1),
(None,0,0,.5,'',None,0),
(K+'6-mace',5.2,6.5,2.6,'HE NEVER CAME OUT',None,0)]
# sound, start, length (None = whole), loudness dB, fade in, fade out
A=[('wind',0,5,-32,.3,.4),('heartbeat',0,2.0,-22,.1,.1),('bow-draw',.35,None,-20,0,.05),('bow-draw-2',1.2,None,-20,0,.05),
('drum-hit',2.0,None,-15,0,.3),('war-drums',2.0,2.75,-19,.05,.05),('whoosh-heavy',2.0,None,-20,0,.1),('battle-cry',3.3,None,-15,0,.1),('riser',4.35,None,-18,0,0),
('sub-drop',5.0,None,-13,0,.3),('siege-impact',5.35,None,-14,0,.3),('chariot-crash',5.4,None,-15,0,.3),('war-drums-2',5.0,6.8,-15,0,.3),('cavalry',5.0,4.2,-20,.02,.3),('battle',5.0,10.4,-24,.05,.3),
('impact-hit',9.0,None,-12,0,.3),('boom',9.0,None,-14,0,.4),('tension-drone',9.0,6.4,-24,.2,.3),
('arrow-release',11.85,None,-18,0,.1),('drum-hit-2',11.8,None,-15,0,.3),('wood-crack',13.2,None,-15,0,.05),('drum-hit-3',13.2,None,-14,0,.3),
('arrow-volley',14.4,None,-18,0,.3),('drum-hit',14.4,.3,-15,0,.1),('drum-hit-2',14.65,.3,-14,0,.1),('drum-hit-3',14.9,.3,-13,0,.1),('drum-hit-4',15.15,.3,-12,0,.1),
('silence-ringing',15.4,None,-24,0,.4),('breathing',15.4,2.3,-23,.1,.3),('reverse-swell',16.6,None,-17,0,0),('sub-drop',17.6,None,-14,0,.3),('lion-roar',17.7,1.5,-20,0,.3),('battle-cry-2',17.7,None,-14,0,.2),('war-drums-3',17.6,2.8,-14,0,.02),
('drum-hit',19.2,None,-13,0,.8),('whoosh-heavy-2',19.5,.9,-18,.1,.02),('conch',20.95,2.5,-18,.05,.6),('wind',20.9,2.6,-30,.2,.2)]
