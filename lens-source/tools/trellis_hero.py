"""Image -> 3D for Leaf Scout's one hero plant via the public trellis-community/TRELLIS Space (MIT).
(TRELLIS.2 asks for a 360 s GPU slot, above the free ZeroGPU limit.).
Usage: python trellis_hero.py <concept.png> <out.glb>
The HF token is read from the HF CLI cache and never printed."""
import shutil, sys, time
from pathlib import Path
from gradio_client import Client, handle_file

src, out = Path(sys.argv[1]), Path(sys.argv[2])
token = (Path.home() / ".cache/huggingface/token").read_text().strip()

def attempt(label, fn, tries=4):
    for i in range(tries):
        try:
            return fn()
        except Exception as e:  # spaces sleep and wake; retry politely
            msg = str(e)
            print(f"[{label}] attempt {i+1} failed: {msg[:200]}", flush=True)
            if "quota" in msg.lower():
                sys.exit("QUOTA: stop and fall back")
            time.sleep(30 * (i + 1))
    sys.exit(f"{label} failed")

space = attempt("connect", lambda: Client("trellis-community/TRELLIS", token=token, verbose=False, httpx_kwargs={"timeout": 900}))
attempt("session", lambda: space.predict(api_name="/start_session"))
pre = attempt("preprocess", lambda: space.predict(image=handle_file(str(src)), api_name="/preprocess_image"))
pre_path = pre if isinstance(pre, str) else pre["path"]
res = attempt("generate", lambda: space.predict(image=handle_file(pre_path), multiimages=[], seed=0,
    ss_guidance_strength=7.5, ss_sampling_steps=12, slat_guidance_strength=3.0, slat_sampling_steps=12,
    multiimage_algo="stochastic", mesh_simplify=0.95, texture_size=1024, api_name="/generate_and_extract_glb"), tries=1)
glb = next((p for p in (res if isinstance(res, (list, tuple)) else [res]) if isinstance(p, str) and p.endswith(".glb")), None)
if glb is None:
    sys.exit(f"no glb in result: {res}")
shutil.copy(glb, out)
print("saved", out)
