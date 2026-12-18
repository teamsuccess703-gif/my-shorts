"""Génère voice_fr.mp3 avec ElevenLabs (avec les temps de chaque caractère), puis
alignment_fr.json, words_fr.json ({w, a, b} en secondes) et words_fr.ts (images à 30 i/s).
Usage : python gen_voice.py <voice_id> [vitesse]   (clé : ELEVENLABS_API_KEY dans le .env du dossier parent)
"""
import base64, json, os, re, sys, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
VOICE = sys.argv[1]
SPEED = float(sys.argv[2]) if len(sys.argv) > 2 else 1.1
FPS = 30


def api_key():
    if os.environ.get("ELEVENLABS_API_KEY"):
        return os.environ["ELEVENLABS_API_KEY"]
    d = HERE
    for _ in range(6):
        p = os.path.join(d, ".env")
        if os.path.exists(p):
            for line in open(p, encoding="utf-8"):
                if line.strip().startswith("ELEVENLABS_API_KEY="):
                    return line.split("=", 1)[1].strip().strip('"').strip("'")
        d = os.path.dirname(d)
    sys.exit("ELEVENLABS_API_KEY introuvable")


text = " ".join(l.strip() for l in open(os.path.join(HERE, "voice_fr.txt"), encoding="utf-8") if l.strip())
body = json.dumps({
    "text": text,
    "model_id": "eleven_multilingual_v2",
    "language_code": "fr",
    "voice_settings": {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True, "speed": SPEED},
}).encode()
req = urllib.request.Request(
    f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
    data=body, headers={"xi-api-key": api_key(), "Content-Type": "application/json"})
try:
    res = json.load(urllib.request.urlopen(req, timeout=300))
except urllib.error.HTTPError as e:
    sys.exit(f"ElevenLabs HTTP {e.code}: {e.read()[:400].decode(errors='replace')}")

open(os.path.join(HERE, "voice_fr.mp3"), "wb").write(base64.b64decode(res["audio_base64"]))
al = res["alignment"]
json.dump(al, open(os.path.join(HERE, "alignment_fr.json"), "w", encoding="utf-8"), ensure_ascii=False)

# caractères -> mots (un mot = suite sans espace ; la ponctuation seule est ignorée)
words, cur = [], None
for ch, a, b in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
    if ch.isspace():
        if cur: words.append(cur); cur = None
        continue
    if cur is None: cur = {"w": "", "a": a, "b": b}
    cur["w"] += ch; cur["b"] = b
if cur: words.append(cur)
out = []
for w in words:
    t = re.sub(r"^[«»\"“”(:;,.!?…\s]+|[«»\"“”):;,.!?…\s]+$", "", w["w"])
    if t: out.append({"w": t, "a": round(w["a"], 3), "b": round(w["b"], 3)})
json.dump(out, open(os.path.join(HERE, "words_fr.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)

lines = ["// GENERATED from words_fr.json (ElevenLabs timings) by gen_voice.py — do not edit by hand.",
         "// One entry per spoken word, in frames at 30 fps: the clock of every beat, mouth and caption.",
         "export const WORDS_FR: { t: string; f0: number; f1: number }[] = ["]
for w in out:
    lines.append(f'  {{ t: {json.dumps(w["w"], ensure_ascii=False)}, f0: {round(w["a"] * FPS)}, f1: {round(w["b"] * FPS)} }},')
lines.append("];")
open(os.path.join(HERE, "words_fr.ts"), "w", encoding="utf-8").write("\n".join(lines) + "\n")

dur = al["character_end_times_seconds"][-1]
print(f"OK voice_fr.mp3 · {dur:.1f} s · {len(out)} mots · {len(out) / dur:.2f} mots/s · vitesse {SPEED}")
