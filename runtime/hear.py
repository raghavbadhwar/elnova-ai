"""Transcribe one in-memory, 16kHz mono practice clip, using existing local weights."""
from pathlib import Path
import sys, numpy as np, torch, whisper
clip=np.frombuffer(sys.stdin.buffer.read(),dtype='<i2').astype('float32')/32768
if len(clip)<4000 or np.abs(clip).max()<.015:
    sys.exit(0)
torch.set_num_threads(3)
model=whisper.load_model(str(Path.home()/'.cache/whisper/base.pt'),device='cpu')
out=model.transcribe(clip,language='en',fp16=False,temperature=0,verbose=None)
print(out['text'].strip()[:500])
