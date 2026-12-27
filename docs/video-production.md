# Video production pipeline

The explainer film (`site/assets/video/skydrop-explainer.mp4`, 3:23, 1080p30) is generated entirely from code.

```mermaid
flowchart LR
  A[script.json<br/>narration per scene] --> B[tts.py<br/>Kokoro TTS, one sentence at a time]
  B --> C[build/audio/*.wav]
  B --> D[timing.json<br/>scene + sentence timestamps]
  D --> E[render.py<br/>cairo: Jarvis + scene visuals + subtitles]
  C --> E
  E --> F[build/scenes/*.mp4<br/>one H.264 file per scene]
  F --> G[ffmpeg concat -c copy]
  C --> H[mix: narration + synth pad<br/>loudnorm −16 LUFS]
  G --> I[skydrop-explainer.mp4]
  H --> I
  D --> J[.srt / .vtt subtitles]
```

## Steps

```bash
cd tools/video
pip install kokoro-onnx soundfile numpy opencv-python cairocffi
mkdir -p models   # put kokoro-v1.0.onnx and voices-v1.0.bin here
                  # (github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0)
python3 tts.py                # → build/audio/*.wav + timing.json
python3 render.py still hack 25 test.jpg   # preview any frame
python3 render.py all         # → build/scenes/*.mp4
```

Then concatenate the scenes (`ffmpeg -f concat -i list.txt -c copy`), mux the mixed audio with `-c:v copy`, and add `-movflags +faststart` for instant web playback. The file is tagged with its creator (`-metadata artist=tyr2604 -metadata title=…`), so the credit survives when the film is shared on its own.

## Design choices

| Choice | Reason |
|---|---|
| One TTS call per sentence | Exact subtitle timing without forced alignment |
| Visual beats keyed to sentence starts | Animations land on the word they illustrate |
| Mouth driven by the RMS envelope | Convincing lip-sync for a robot without phoneme models |
| One encoded file per scene | A scene can be re-rendered alone; final assembly is a lossless concat |
| Burned-in subtitles + `.srt`/`.vtt` | Readable everywhere (social, muted autoplay), and still available as text |

The **Jarvis** avatar (silver robot, orange visor, navy pinstripe suit) is drawn procedurally in `draw_jarvis()`. It does not say its name in the film: it simply opens with "Hi!".
