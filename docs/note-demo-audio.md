# Interactive note demo

`src/content/note-demo.json` is the source for the bilingual lecture captions,
sample answers and audio paths. The website ships 18 MP3 clips (about 2 MB in
total), generated with the existing Audaxity backend's Kokoro service:

- English: `af_heart`, a female American English voice.
- Hindi: `hf_alpha`, a female Hindi voice.

The website does not expose the backend's authenticated lecture endpoints or
need a running local backend. Each audio file is loaded only when played. The
player advances and highlights the note using audio events, rather than a timer.
Changing language or tabs stops the current audio. Route changes stop playback.

Regenerate after changing the script, using the backend's Python environment:

```powershell
M:/Audaxity_backend/academic-ai-backend/.venv/Scripts/python.exe scripts/generate-note-demo-audio.py --backend M:/Audaxity_backend/academic-ai-backend --force
```

The script reuses `app.services.lecture_voice_service.synthesize` and its cache;
no private notes or credentials are copied to the website. MP3 encoding uses the
backend's existing SoundFile installation. Clip levels are normalised for
consistent listening between languages. Kokoro-82M's model and voices are
Apache-2.0 licensed: https://huggingface.co/hexgrad/Kokoro-82M.

The public Ask preview recognises four sample question topics and simple
follow-ups. It uses browser speech recognition where available, plus an always
available typed input and example buttons. It never presents these fixed sample
answers as live access to a student's course. Questions outside the sample show
a clear prompt instead of an unrelated answer. Full course conversations remain
part of the authenticated Minutes product.
