"""Voice + captions stage.

    python scripts/voice/make_voice.py storyboards/<slug>.storyboard.json

Reads each scene's narration, speaks it, fits every scene's length to its audio,
writes word-by-word captions, and saves a NEW file:

    storyboards/<slug>.voiced.storyboard.json   (render this one)
    storyboards/<slug>.voice-report.md          (words to check)
    renderer/public/assets/<slug>/voice.wav     (+ one clip per scene)

The original storyboard is never modified.

Niche extras (both optional, both from niches/<niche>/):
    pronunciations.json   approved respellings are spoken instead of the written word;
                          captions keep the written word (manage with pronounce.py)
    config.json bookends  a scene with "clip": "intro" / "outro" plays the fixed clip file
                          instead of speaking, with the pause set in the config; an optional
                          bookend video is copied and written to the storyboard's "overlays"
    config.json music     background music (e.g. music/<name>.wav made by scripts/music/make_ambience.py)
                          is copied to the assets and set as audio.music / audio.musicVolume,
                          unless the storyboard already names its own audio.music; a storyboard
                          audio.musicVolume (set on Studio's Preview card) is kept either way

Options:
    --voice af_heart --speed 1.0 --lang en-us   override audio.tts in the storyboard
    (engine "elevenlabs-take": a narration made in one take elsewhere, cut into the scenes; audio.tts.take names
     its .json; speed time-stretches it. scripts/voice/tts.py TakeEngine, docs/prd-elevenlabs.md)
    --align whisper|estimate                     estimate = no Whisper, timings by word length
    --whisper-model base.en                      tiny.en / base.en / small.en / base / small ...
    --list-voices                                print Kokoro voice names and exit
    --measure                                    pipeline v3.1 (owner, 2026-12-16): speak the narration and write
                                                 only storyboards/<slug>.length.json (seconds with the scene pauses,
                                                 words, narrationHash, speed); no voiced storyboard, no assets, no
                                                 Whisper. Studio runs it after the storyboard plan and refuses art
                                                 when the video runs over its cap (docs/prd-retention-v3.1.md).
"""
from __future__ import annotations

import argparse
import copy
import json
import math
import shutil
import os
import sys
from pathlib import Path

# Keep Whisper / Hugging Face downloads inside the project, not the user profile.
# Must be set before faster_whisper (and huggingface_hub) are imported.
os.environ.setdefault("HF_HOME", str(Path(__file__).resolve().parents[2] / ".cache" / "huggingface"))

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
import lexicon  # noqa: E402
from align import MINOR, Word, estimate, normalize, reconcile, script_words, speech_bounds, whisper_heard  # noqa: E402
from tts import get_engine  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "renderer" / "public"

LEAD_IN = 0.12      # silence before each scene's line
TAIL = 0.30         # breathing room after each line
MIN_SCENE = 1.2     # shortest scene, so visuals don't flash past


def load_clip(path: Path) -> tuple[np.ndarray, int]:
    """A fixed intro/outro clip, trimmed to its speech (the config sets the pauses)."""
    if not path.exists():
        raise SystemExit(f"Clip not found: {path.relative_to(ROOT)}")
    audio, sr = sf.read(path, dtype="float32")
    if audio.ndim > 1:
        audio = audio.mean(axis=1)
    s0, s1 = speech_bounds(audio, sr)
    pad = 0.03  # keep soft onsets like a breathy "h"
    return audio[max(0, int((s0 - pad) * sr)) : min(len(audio), int((s1 + pad) * sr))], sr


def video_seconds(path: Path) -> float:
    import av

    with av.open(str(path)) as c:
        if c.duration:
            return float(c.duration / av.time_base)
        return max(float(s.duration * s.time_base) for s in c.streams if s.duration)


def load_whisper(name: str):
    from faster_whisper import WhisperModel

    return WhisperModel(name, device="cpu", compute_type="int8")


def narration_hash(sb: dict) -> str:
    """The spoken text of a storyboard (scenes that are not intro/outro clips), as Studio hashes it (files.mjs)."""
    import hashlib

    text = "\n".join(s.get("narration", "").strip() for s in sb["scenes"] if not s.get("clip"))
    return "sha1:" + hashlib.sha1(text.encode("utf-8")).hexdigest()


def transition_pauses(sb: dict) -> dict:
    """Quick transitions (owner, 2026-12-21; docs/prd-quick-transitions.md): {scene id: seconds} of pause after the
    scene, where a transition plays. Never after the last scene (the loop stays continuous)."""
    last = sb["scenes"][-1]["id"] if sb.get("scenes") else None
    # part L (owner, 2026-12-22): a transition "over" the narration adds no pause; only "pause" ones (the default) do
    return {t["after"]: float(t.get("sec") or 0) for t in sb.get("transitions") or [] if t.get("after") and t["after"] != last and t.get("sec") and t.get("mode") != "over"}


def write_length(sb: dict, slug: str, seconds: float, words: int, cfg: dict, transitions_sec: float = 0.0) -> None:
    """--measure (pipeline v3.1): the spoken length with the scene pauses, before any art spend. seconds is the
    narration alone; transitionsSec the quick transitions' pauses on top (the whole video is their sum)."""
    from datetime import datetime, timezone

    out = ROOT / "storyboards" / f"{slug}.length.json"
    data = {
        "slug": slug,
        "seconds": round(seconds - transitions_sec, 2),
        **({"transitionsSec": round(transitions_sec, 2), "totalSec": round(seconds, 2)} if transitions_sec else {}),
        "words": words,
        "narrationHash": narration_hash(sb),
        "speed": cfg["speed"],
        "voice": cfg["voice"],
        "at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
    }
    out.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    if transitions_sec:
        print(f"Quick transitions add {transitions_sec:.1f}s: {seconds:.1f}s in all")
    seconds -= transitions_sec
    print(f"Measured {seconds:.1f}s ({words} words at {cfg['speed']}x) -> {out.relative_to(ROOT).as_posix()}")


def main() -> None:
    # Windows consoles default to cp1252, which can't print the report's arrows.
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("storyboard", nargs="?")
    ap.add_argument("--engine")
    ap.add_argument("--voice")
    ap.add_argument("--speed", type=float)
    ap.add_argument("--lang")
    ap.add_argument("--align", choices=["whisper", "estimate"])
    ap.add_argument("--whisper-model")
    ap.add_argument("--list-voices", action="store_true")
    ap.add_argument("--measure", action="store_true")
    args = ap.parse_args()
    measure = args.measure
    if measure:
        args.align = "estimate"   # the length only: no Whisper

    if args.list_voices:
        print("\n".join(get_engine(args.engine or "kokoro").voices()))
        return
    if not args.storyboard:
        ap.error("storyboard path required")

    sb_path = Path(args.storyboard).resolve()
    sb = json.loads(sb_path.read_text(encoding="utf-8"))
    slug = sb["meta"]["slug"]
    fps = sb["meta"].get("fps", 30)

    cfg = {"engine": "kokoro", "voice": "af_heart", "speed": 1.0, "lang": "en-us", "align": "whisper"}
    cfg.update((sb.get("audio") or {}).get("tts") or {})
    for key in ("engine", "voice", "speed", "lang", "align"):
        if getattr(args, key) is not None:
            cfg[key] = getattr(args, key)
    english = cfg["lang"].startswith("en")
    cfg.setdefault("whisperModel", "base.en" if english else "base")
    if args.whisper_model:
        cfg["whisperModel"] = args.whisper_model

    print(f"Voice: {cfg['engine']} / {cfg['voice']} @ {cfg['speed']}x ({cfg['lang']})")
    engine = get_engine(cfg["engine"], cfg)

    whisper = None
    align_note = "Whisper word timings, corrected against the script"
    if cfg["align"] == "whisper":
        try:
            snaps = Path(os.environ["HF_HOME"]) / "hub" / f"models--Systran--faster-whisper-{cfg['whisperModel']}" / "snapshots"
            cached = snaps.is_dir() and any(snaps.iterdir())
            print(f"Loading Whisper model {cfg['whisperModel']}" + (" ..." if cached else " (not cached yet: downloading it once) ..."))
            whisper = load_whisper(cfg["whisperModel"])
        except Exception as e:  # missing package, no network, bad model name
            reason = str(e).strip().splitlines()[0][:120] if str(e).strip() else type(e).__name__
            align_note = f"ESTIMATED timings: Whisper unavailable ({reason})"
            print(f"WARNING: {align_note}")
            cfg["align"] = "estimate"
    else:
        align_note = "ESTIMATED timings from word length (Whisper not used)"

    sb_wps = None
    bookends: dict = {}
    music_cfg: dict = {}
    niche = sb["meta"].get("niche")
    niche_cfg = ROOT / "niches" / str(niche or "") / "config.json"
    if niche and niche_cfg.exists():
        ncfg = json.loads(niche_cfg.read_text(encoding="utf-8"))
        sb_wps = ncfg.get("format", {}).get("wordsPerSecond", 3.6)
        # a niche that dropped its intro/outro (owner, 2026-12-12) keeps them as legacyBookends for older storyboards,
        # whose scenes still play clip intro/outro; new storyboards have no such scenes
        bookends = ncfg.get("bookends") or ncfg.get("legacyBookends") or {}
        music_cfg = ncfg.get("music", {})

    # pronunciations are shared by every niche (owner, 2026-12-19): the niche's own entry wins, then any other niche's
    entries = lexicon.load_shared(niche)
    all_text = " ".join(s["narration"] for s in sb["scenes"] if not s.get("clip"))
    pron_used: list[str] = []
    years_used: list[str] = []
    pron_testing = [w for w in lexicon.find(all_text, entries) if entries[w]["status"] == "testing"]
    names_todo = lexicon.unchecked(all_text, entries)
    if names_todo:
        print(f"WARNING: names not checked for pronunciation yet: {', '.join(names_todo)} (run /pronounce)")

    out_dir = PUBLIC / "assets" / slug
    if not measure:
        out_dir.mkdir(parents=True, exist_ok=True)

    clips: list[np.ndarray] = []
    captions: list[dict] = []
    overlays: list[dict] = []
    report_rows: list[str] = []
    total_notes = 0
    total_minor = 0
    spoken_words = 0
    spoken_secs = 0.0
    sr_all = None
    cursor = 0.0
    voiced = copy.deepcopy(sb)
    pauses = transition_pauses(sb)
    pauses_total = 0.0

    for scene, vscene in zip(sb["scenes"], voiced["scenes"]):
        text = scene["narration"].strip()
        kind = scene.get("clip")
        lead_s, tail_s, min_s = LEAD_IN, TAIL, MIN_SCENE
        used: list[str] = []
        year_words: list[str] = []
        pending_overlay = None
        show_captions = not kind or bookends.get(kind, {}).get("captions", True)
        if kind:
            b = bookends.get(kind)
            if not b:
                raise SystemExit(f'Scene {scene["id"]} plays the {kind} clip, but niches/{niche}/config.json has no bookends.{kind}.')
            audio, sr = load_clip(ROOT / b["file"])
            min_s = 0.0
            if kind == "intro":   # pause after = this tail + the next scene's lead-in
                tail_s = max(0.0, b.get("pauseAfterSec", 0.5) - LEAD_IN)
            else:                 # pause before = the previous scene's real trailing silence + this lead-in
                prev_silence = TAIL
                if clips:
                    _, p_end = speech_bounds(clips[-1], sr)
                    prev_silence = len(clips[-1]) / sr - p_end
                lead_s = max(0.0, b.get("pauseBeforeSec", 0.5) - prev_silence)
            if b.get("video"):
                src = ROOT / b["video"]
                if not src.exists():
                    raise SystemExit(f"{kind} video not found: {b['video']}")
                if not measure:
                    shutil.copyfile(src, out_dir / f"{kind}.mp4")
                vsec = video_seconds(src)
                # Intro video starts with the scene and runs on under the hook, unless the niche cuts it at
                # the end of the intro scene (bookends.intro.videoEndsWithScene; then it fades out there).
                # Outro video starts with the sign-off voice; the scene lasts at least as long as it.
                v_start = 0.0 if kind == "intro" else lead_s
                if kind == "outro":
                    min_s = lead_s + vsec
                pending_overlay = {
                    "src": f"assets/{slug}/{kind}.mp4",
                    "startOffset": v_start,
                    "durationSec": round(vsec, 4),
                    "volume": b.get("videoVolume", 1),
                    "holdLastFrame": kind == "outro",
                }
                if kind == "intro" and b.get("videoEndsWithScene"):
                    pending_overlay["endWithScene"] = True
        elif text:
            # years are read as years ("fifteen thirty-eight", "the eleven sixties"; owner, 2026-12-11); the
            # captions keep the digits, and the years are trusted when Whisper hears them in words
            say, years = lexicon.say_years(text)
            years_used += [y for y in years if y not in years_used]
            if getattr(engine, "plain_text", False):   # a finished take (elevenlabs-take): cut, not spoken again
                audio, sr = engine.synthesize(say, cfg["voice"], cfg["speed"], cfg["lang"])
                # the take is cut in the middle of its own pauses (owner, 2026-12-22: the added air made a felt pause
                # between scenes): no lead-in or tail of our own, except before the first line and after the last
                if getattr(engine, "contiguous", False):
                    lead_s = LEAD_IN if scene is sb["scenes"][0] else 0.0
                    tail_s = TAIL if scene is sb["scenes"][-1] else 0.0
            elif hasattr(engine, "phonemize"):   # respellings become exact phonemes (one stress per word)
                ph, used = lexicon.apply_phonemes(say, entries, lambda t: engine.phonemize(t, cfg["lang"]))
                if ph:
                    audio, sr = engine.synthesize(ph, cfg["voice"], cfg["speed"], cfg["lang"], phonemes=True)
                else:
                    audio, sr = engine.synthesize(say, cfg["voice"], cfg["speed"], cfg["lang"])
            else:                              # other engines: plain respelled text
                spoken, used = lexicon.apply(say, entries)
                audio, sr = engine.synthesize(spoken, cfg["voice"], cfg["speed"], cfg["lang"])
            pron_used += [w for w in used if w not in pron_used]
            year_words = years + [t for y in years for t in y.replace("–", " ").replace("-", " ").split()]
        else:
            audio, sr = np.zeros(0, dtype=np.float32), getattr(engine, "sr", 24000)
        if sr_all is None:
            sr_all = sr
        elif sr != sr_all:
            raise SystemExit("Audio has mixed sample rates (TTS vs intro/outro clip); remake the clip with this voice.")

        speech_len = len(audio) / sr
        frames = max(math.ceil((lead_s + speech_len + tail_s) * fps), math.ceil(min_s * fps))
        # a quick transition after this scene: its pause, in whole frames, after the line (no words, no captions)
        pause_frames = round(pauses.get(scene["id"], 0.0) * fps)
        frames += pause_frames
        pauses_total += pause_frames / fps
        scene_sec = frames / fps
        clip = np.zeros(round(scene_sec * sr), dtype=np.float32)
        lead = round(lead_s * sr)
        clip[lead : lead + len(audio)] = audio[: len(clip) - lead]
        clip_path = out_dir / f"scene-{scene['id']}.wav"
        if not measure:
            sf.write(clip_path, clip, sr)

        words = script_words(text)
        notes: list[str] = []
        if words:
            s0, s1 = speech_bounds(clip, sr)
            spoken_words += len(words)
            spoken_secs += max(s1 - s0, 0.01)
            if whisper is not None:
                heard = whisper_heard(whisper, str(clip_path), cfg["lang"])
                trusted = frozenset(n for w in used + year_words for n in (normalize(w), normalize(w) + "s"))
                notes = reconcile(words, heard, s0, s1, trusted)
            else:
                estimate(words, s0, s1)
        if show_captions:
            for w in words:
                captions.append({"text": w.text, "start": round(cursor + w.start, 3), "end": round(cursor + w.end, 3)})
        if pending_overlay:
            if pending_overlay.pop("endWithScene", False):
                pending_overlay["durationSec"] = round(min(pending_overlay["durationSec"], scene_sec - pending_overlay["startOffset"]), 4)
                pending_overlay["fadeOutSec"] = 0.3
            start = round(cursor + pending_overlay.pop("startOffset"), 4)
            overlays.append({"src": pending_overlay["src"], "startSec": start, **{k: v for k, v in pending_overlay.items() if k != "src"}})

        old = scene["durationSec"]
        vscene["durationSec"] = round(scene_sec, 4)
        extra = [f"{kind} clip"] if kind else []
        if pause_frames:
            extra.append(f"+{pause_frames / fps:.2f}s quick transition after it")
        if pending_overlay:
            extra.append(f'{kind} video {pending_overlay["durationSec"]:.2f}s')
        if not show_captions:
            extra.append("no captions")
        extra += [f'said as "{entries[w]["say"]}"' for w in used]
        review = "; ".join(notes) if notes else "ok"
        report_rows.append(
            f"| {scene['id']} | {old:g}s → {scene_sec:.2f}s | {len(words)} | "
            + review
            + (f" ({', '.join(extra)})" if extra else "")
            + " |"
        )
        total_minor += sum(n.startswith(MINOR) for n in notes)
        total_notes += sum(not n.startswith(MINOR) for n in notes)
        clips.append(clip)
        cursor += scene_sec

    if measure:
        write_length(sb, slug, cursor, spoken_words, cfg, pauses_total)
        return

    voice = np.concatenate(clips) if clips else np.zeros(1, dtype=np.float32)
    peak = float(np.abs(voice).max()) or 1.0
    voice = voice * (0.89 / peak)  # about -1 dBFS
    sf.write(out_dir / "voice.wav", voice, sr_all)

    voiced.setdefault("audio", {})
    voiced["audio"]["voice"] = f"assets/{slug}/voice.wav"
    voiced["audio"]["tts"] = {k: cfg[k] for k in ("engine", "voice", "voiceName", "model", "take", "speed", "lang", "align", "whisperModel") if k in cfg}
    voiced["captions"] = captions
    music_note = "none"
    own_music = (sb.get("audio") or {}).get("music")
    if own_music:
        music_note = f"{own_music} (set in the storyboard)"
    elif music_cfg.get("file"):
        src = ROOT / music_cfg["file"]
        if not src.exists():
            raise SystemExit(f"Music file not found: {music_cfg['file']} (niches/{niche}/config.json music.file)")
        dest = out_dir / f"music{src.suffix}"
        shutil.copyfile(src, dest)
        voiced["audio"]["music"] = f"assets/{slug}/{dest.name}"
        # a level set on Studio's Preview card is kept in the storyboard; else the niche's
        own_level = (sb.get("audio") or {}).get("musicVolume")
        voiced["audio"]["musicVolume"] = own_level if own_level is not None else music_cfg.get("volume", 0.08)
        music_note = f"{music_cfg['file']} at {voiced['audio']['musicVolume']:g} ({'level set at the preview' if own_level is not None else 'niche default'})"
    if overlays:
        voiced["overlays"] = overlays
    else:
        voiced.pop("overlays", None)

    stem = sb_path.name.replace(".voiced.storyboard.json", "").replace(".storyboard.json", "")
    out_sb = sb_path.with_name(f"{stem}.voiced.storyboard.json")
    out_sb.write_text(json.dumps(voiced, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    report = [
        f"# Voice report: {slug}",
        "",
        f"- Voice: {cfg['engine']} / {cfg['voice']} @ {cfg['speed']}x ({cfg['lang']})",
        f"- Captions: {align_note}",
        f"- Total length: {cursor:.1f}s across {len(sb['scenes'])} scenes"
        + (f" (narration {cursor - pauses_total:.1f}s + quick transitions {pauses_total:.1f}s)" if pauses_total else ""),
        f"- Speaking rate: {spoken_words / spoken_secs:.2f} words/sec"
        + (f" (niche config says {sb_wps}; update format.wordsPerSecond for closer estimates)" if sb_wps and abs(sb_wps - spoken_words / spoken_secs) > 0.25 else "") if spoken_secs else "- Speaking rate: n/a",
        f"- Words to check: {total_notes}"
        + (f" (plus {total_minor} minor: a small difference in an ordinary word, almost always Whisper mishearing)" if total_minor else "")
        if whisper is not None else "- Words to check: not checked (no Whisper). Listen to the whole voice before publishing.",
        "- Pronunciations: "
        + ("; ".join(f'{w} → "{entries[w]["say"]}"' + (f' (from {entries[w]["from"]})' if entries[w].get("from") else "") for w in pron_used) + f" (approved; niches/{niche}/pronunciations.json, then the other niches')" if pron_used else "none used"),
        *[f'- NOT USED, still testing: {w} → "{entries[w]["say"]}". Pick it with /pronounce {w}' for w in pron_testing],
        "- Years read as years: " + ("; ".join(f'{y} → "{lexicon.say_years(y)[0]}"' for y in years_used) if years_used else "none"),
        f"- Names not checked for pronunciation: {', '.join(names_todo)} (run /pronounce)" if names_todo else "- Names: all checked",
        f"- Music: {music_note}",
        "",
        "| Scene | Length | Words | Review |",
        "|---|---|---|---|",
        *report_rows,
        "",
        "Captions always show the script's words. A review note means the voice may have",
        "mispronounced that word, or Whisper misheard it. Listen to that scene before publishing.",
        "To fix a name, test a respelling with scripts/voice/pronounce.py; the script stays as written.",
    ]
    out_report = sb_path.with_name(f"{stem}.voice-report.md")
    out_report.write_text("\n".join(report) + "\n", encoding="utf-8")

    print("\n".join(report[2 : report.index("", 2)]))
    for row in report_rows:
        print("  " + row)
    print(f"\nWrote {out_sb.relative_to(ROOT)}")
    print(f"Wrote {out_report.relative_to(ROOT)}")
    print(f"Wrote renderer/public/assets/{slug}/voice.wav")
    print(f"\nNext: cd renderer && npm run render -- ../storyboards/{out_sb.name}")


if __name__ == "__main__":
    main()
