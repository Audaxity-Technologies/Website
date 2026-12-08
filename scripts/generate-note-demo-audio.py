"""Generate the website's fixed sample with the existing Audaxity Kokoro service.

Run with the backend's Python environment:
  <backend>/.venv/Scripts/python scripts/generate-note-demo-audio.py --backend <backend>

Only the public sample script is synthesised. No accounts, private notes, or API
credentials are needed. Existing clips are reused unless --force is passed.
"""
import argparse
import json
import sys
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--backend", type=Path, required=True)
parser.add_argument("--force", action="store_true")
args = parser.parse_args()
sys.path.insert(0, str(args.backend.resolve()))

import soundfile as sf
import numpy as np
from app.services.lecture_voice_service import synthesize

root = Path(__file__).resolve().parents[1]
data = json.loads((root / "src/content/note-demo.json").read_text(encoding="utf-8"))
for language in data["languages"]:
    key = language["id"]
    for clip in [*data["beats"], *data["questions"]]:
        destination = root / "public" / clip["audio"][key].lstrip("/")
        if destination.exists() and not args.force:
            continue
        source, _ = synthesize(clip["speech"][key],
                               language=language["synthesisLanguage"],
                               voice=language["voice"])
        samples, rate = sf.read(source)
        # Keep English and Hindi at a similar listening level without clipping.
        rms = float(np.sqrt(np.mean(samples ** 2)))
        peak = float(np.max(np.abs(samples)))
        if rms > 0 and peak > 0:
            samples = samples * min(0.08 / rms, 0.95 / peak)
        destination.parent.mkdir(parents=True, exist_ok=True)
        sf.write(destination, samples, rate, format="MP3", subtype="MPEG_LAYER_III")
        print(f"{destination.name}: {len(samples) / rate:.1f}s", flush=True)
