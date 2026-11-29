"""Draw a simple cupcake icon and splash. No external art."""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / "android/app/src/main/res"


def cupcake(size: int, padding: float = 0.16) -> Image.Image:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    p = int(size * padding)
    # frosting
    d.ellipse((p, int(size * 0.12), size - p, int(size * 0.62)), fill=(255, 143, 171, 255))
    d.ellipse((int(size * 0.22), int(size * 0.08), int(size * 0.48), int(size * 0.36)), fill=(255, 182, 203, 255))
    d.ellipse((int(size * 0.48), int(size * 0.06), int(size * 0.78), int(size * 0.34)), fill=(255, 214, 230, 255))
    # cake
    d.polygon(
        [
            (int(size * 0.28), int(size * 0.48)),
            (int(size * 0.72), int(size * 0.48)),
            (int(size * 0.62), int(size * 0.78)),
            (int(size * 0.38), int(size * 0.78)),
        ],
        fill=(242, 184, 96, 255),
    )
    # cherry
    d.ellipse((int(size * 0.42), int(size * 0.16), int(size * 0.58), int(size * 0.32)), fill=(229, 57, 110, 255))
    return img


def rounded_icon(size: int) -> Image.Image:
    base = Image.new("RGBA", (size, size), (255, 214, 230, 255))
    d = ImageDraw.Draw(base)
    d.rounded_rectangle((0, 0, size - 1, size - 1), radius=int(size * 0.22), fill=(255, 228, 238, 255))
    cake = cupcake(size, 0.18)
    base.alpha_composite(cake)
    return base


def splash(w: int, h: int) -> Image.Image:
    img = Image.new("RGB", (w, h), (255, 214, 230))
    cake = cupcake(min(w, h) // 2, 0.08)
    img.paste(cake, ((w - cake.width) // 2, (h - cake.height) // 2), cake)
    return img


LAUNCHER = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}
FOREGROUND = {
    "mipmap-mdpi": 108,
    "mipmap-hdpi": 162,
    "mipmap-xhdpi": 216,
    "mipmap-xxhdpi": 324,
    "mipmap-xxxhdpi": 432,
}

for folder, size in LAUNCHER.items():
    icon = rounded_icon(size)
    dest = RES / folder
    dest.mkdir(parents=True, exist_ok=True)
    icon.save(dest / "ic_launcher.png")
    icon.save(dest / "ic_launcher_round.png")

for folder, size in FOREGROUND.items():
    fg = cupcake(size, 0.22)
    (RES / folder).mkdir(parents=True, exist_ok=True)
    fg.save(RES / folder / "ic_launcher_foreground.png")

public = ROOT / "public"
public.mkdir(exist_ok=True)
rounded_icon(192).save(public / "favicon.png")

for name, w, h in [
    ("drawable/splash.png", 480, 800),
    ("drawable-port-mdpi/splash.png", 320, 480),
    ("drawable-port-hdpi/splash.png", 480, 800),
    ("drawable-port-xhdpi/splash.png", 720, 1280),
    ("drawable-port-xxhdpi/splash.png", 960, 1600),
    ("drawable-port-xxxhdpi/splash.png", 1280, 1920),
    ("drawable-land-mdpi/splash.png", 480, 320),
    ("drawable-land-hdpi/splash.png", 800, 480),
    ("drawable-land-xhdpi/splash.png", 1280, 720),
    ("drawable-land-xxhdpi/splash.png", 1600, 960),
    ("drawable-land-xxxhdpi/splash.png", 1920, 1280),
]:
    path = RES / name
    path.parent.mkdir(parents=True, exist_ok=True)
    splash(w, h).save(path)

print("icons ok")
