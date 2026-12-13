"""Generate the local event banner illustrations:  python scripts/generate_event_art.py

Writes two variants per category to public/events/. The images are original vector art
(no downloads, nothing that can break), so the app looks the same offline.
"""
import math
import random
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "public" / "events"
W, H = 1200, 675

# (background top, background bottom, accent 1, accent 2) for variant 1 and 2
PALETTES = {
    "music": [("#2a0f5c", "#0b0a24", "#ff7a1a", "#ffd23f"), ("#4a0d4f", "#120824", "#ff4d8d", "#ffb347")],
    "technology": [("#0d2a6b", "#070b24", "#22d3ee", "#a78bfa"), ("#1b1464", "#080a24", "#38bdf8", "#f472b6")],
    "sports": [("#0b4a3a", "#06120f", "#ffd23f", "#34d399"), ("#14407a", "#07101f", "#ff7a1a", "#fde047")],
    "business": [("#2b1d6e", "#0a0a22", "#ffb020", "#c4b5fd"), ("#1e2a6e", "#090b20", "#fb923c", "#93c5fd")],
    "theatre": [("#6b0f2a", "#1a0610", "#ffc857", "#ff7a59"), ("#4c0f5e", "#150620", "#ffd166", "#ef476f")],
    "workshops": [("#3a1d7a", "#0d0a25", "#ff9f1c", "#2ec4b6"), ("#12426b", "#07101f", "#ffbf69", "#cbf3f0")],
    "entertainment": [("#5a0f6e", "#150724", "#ffd23f", "#ff5d8f"), ("#7a1747", "#1c0713", "#ffb703", "#8338ec")],
    "default": [("#2a1b6e", "#0a0a22", "#ffb020", "#a78bfa"), ("#1e1b5e", "#0a0a22", "#fb923c", "#818cf8")],
}


def frame(body, pal, seed):
    top, bottom, a1, a2 = pal
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" preserveAspectRatio="xMidYMid slice" role="img" aria-hidden="true">
<defs>
<linearGradient id="bg{seed}" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient>
<linearGradient id="ac{seed}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{a1}"/><stop offset="1" stop-color="{a2}"/></linearGradient>
<radialGradient id="glow{seed}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="{a1}" stop-opacity="0.75"/><stop offset="1" stop-color="{a1}" stop-opacity="0"/></radialGradient>
<filter id="blur{seed}"><feGaussianBlur stdDeviation="14"/></filter>
</defs>
<rect width="{W}" height="{H}" fill="url(#bg{seed})"/>
{body}
<rect width="{W}" height="{H}" fill="url(#bg{seed})" opacity="0.12"/>
</svg>
"""


def stars(rng, n, a2):
    return "".join(
        f'<circle cx="{rng.randint(0, W)}" cy="{rng.randint(0, H)}" r="{rng.choice([1, 1.5, 2])}" fill="{a2}" opacity="{rng.uniform(.2, .7):.2f}"/>'
        for _ in range(n)
    )


def music(v, s, pal, rng):
    cx = 600 + (140 if v else -140)
    beams = "".join(
        f'<polygon points="{cx},-20 {cx + (i - 3) * 260 - 60},{H + 20} {cx + (i - 3) * 260 + 60},{H + 20}" fill="url(#ac{s})" opacity="{0.10 + 0.03 * (i % 3)}"/>'
        for i in range(7)
    )
    bars = "".join(
        f'<rect x="{40 + i * 24}" y="{H - 40 - h}" width="14" height="{h}" rx="7" fill="url(#ac{s})" opacity="{0.35 + 0.5 * h / 260:.2f}"/>'
        for i, h in enumerate(int(40 + 220 * abs(math.sin(i * 0.5 + v))) for i in range(48))
    )
    sun = f'<circle cx="{cx}" cy="330" r="190" fill="url(#glow{s})"/><circle cx="{cx}" cy="330" r="120" fill="url(#ac{s})" opacity="0.95"/>'
    rings = "".join(f'<circle cx="{cx}" cy="330" r="{r}" fill="none" stroke="{pal[3]}" stroke-opacity="0.25" stroke-width="2"/>' for r in (160, 210, 270))
    return stars(rng, 60, pal[3]) + beams + sun + rings + bars


def technology(v, s, pal, rng):
    grid = "".join(f'<path d="M0 {y}H{W}" stroke="{pal[2]}" stroke-opacity="0.08"/>' for y in range(0, H, 45))
    grid += "".join(f'<path d="M{x} 0V{H}" stroke="{pal[2]}" stroke-opacity="0.08"/>' for x in range(0, W, 45))
    nodes, lines = [], []
    pts = [(rng.randrange(1, 26) * 45, rng.randrange(1, 14) * 45) for _ in range(26)]
    for (x, y), (x2, y2) in zip(pts, pts[1:]):
        lines.append(f'<path d="M{x} {y}H{x2}V{y2}" fill="none" stroke="url(#ac{s})" stroke-width="2.5" opacity="0.55"/>')
    for x, y in pts:
        nodes.append(f'<circle cx="{x}" cy="{y}" r="6" fill="{pal[3]}"/><circle cx="{x}" cy="{y}" r="14" fill="none" stroke="{pal[2]}" opacity="0.4"/>')
    cx = 800 if v else 420
    chip = (
        f'<circle cx="{cx}" cy="340" r="230" fill="url(#glow{s})" opacity="0.7"/>'
        f'<rect x="{cx - 120}" y="220" width="240" height="240" rx="28" fill="#0b1030" stroke="url(#ac{s})" stroke-width="5"/>'
        f'<rect x="{cx - 70}" y="270" width="140" height="140" rx="14" fill="url(#ac{s})" opacity="0.9"/>'
        + "".join(f'<rect x="{cx - 100 + i * 40}" y="196" width="12" height="24" fill="{pal[3]}"/><rect x="{cx - 100 + i * 40}" y="460" width="12" height="24" fill="{pal[3]}"/>' for i in range(6))
        + "".join(f'<rect x="{cx - 144}" y="{246 + i * 40}" width="24" height="12" fill="{pal[3]}"/><rect x="{cx + 120}" y="{246 + i * 40}" width="24" height="12" fill="{pal[3]}"/>' for i in range(5))
    )
    return grid + "".join(lines) + "".join(nodes) + chip


def sports(v, s, pal, rng):
    arcs = "".join(
        f'<ellipse cx="600" cy="{H + 80}" rx="{r * 1.9}" ry="{r}" fill="none" stroke="url(#ac{s})" stroke-width="3" opacity="{0.55 - i * 0.07:.2f}"/>'
        for i, r in enumerate(range(160, 600, 70))
    )
    lights = "".join(
        f'<circle cx="{x}" cy="{y}" r="9" fill="{pal[3]}"/><circle cx="{x}" cy="{y}" r="60" fill="url(#glow{s})" opacity="0.5"/>'
        for x, y in [(120, 90), (230, 70), (970, 70), (1080, 90)]
    )
    bx = 760 if v else 450
    ball = (
        f'<circle cx="{bx}" cy="300" r="190" fill="url(#glow{s})"/>'
        f'<circle cx="{bx}" cy="300" r="110" fill="url(#ac{s})"/>'
        f'<path d="M{bx - 105} 270Q{bx} 220 {bx + 105} 270M{bx - 105} 330Q{bx} 380 {bx + 105} 330" fill="none" stroke="#0b0a24" stroke-width="7" stroke-linecap="round"/>'
        + "".join(f'<path d="M{bx - 90 + i * 30} {250 + abs(i - 3) * 6}l0 12M{bx - 90 + i * 30} {338 - abs(i - 3) * 6}l0 12" stroke="#0b0a24" stroke-width="5"/>' for i in range(7))
    )
    pitch = f'<path d="M0 {H - 70}H{W}" stroke="{pal[3]}" stroke-opacity="0.35" stroke-width="3"/>'
    return stars(rng, 30, pal[3]) + arcs + lights + ball + pitch


def business(v, s, pal, rng):
    bars = []
    x = 60
    for i in range(18):
        h = int(120 + 60 * math.sin(i * 0.8 + v) + i * 11 + rng.randint(0, 50))
        bars.append(f'<rect x="{x}" y="{H - h}" width="46" height="{h}" fill="url(#ac{s})" opacity="{0.22 + 0.02 * i:.2f}"/>')
        for wy in range(H - h + 18, H - 10, 34):
            bars.append(f'<rect x="{x + 10}" y="{wy}" width="8" height="12" fill="{pal[3]}" opacity="0.45"/><rect x="{x + 28}" y="{wy}" width="8" height="12" fill="{pal[3]}" opacity="0.45"/>')
        x += 64
    line = f'<polyline points="{" ".join(f"{70 + i * 64},{470 - i * 20 - int(30 * math.sin(i + v))}" for i in range(18))}" fill="none" stroke="{pal[2]}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
    dot = f'<circle cx="{70 + 17 * 64}" cy="{470 - 17 * 20 - int(30 * math.sin(17 + v))}" r="14" fill="{pal[3]}"/>'
    glow = f'<circle cx="{900 if v else 300}" cy="180" r="260" fill="url(#glow{s})" opacity="0.55"/>'
    return stars(rng, 50, pal[3]) + glow + "".join(bars) + line + dot


def theatre(v, s, pal, rng):
    folds = lambda x0, flip: "".join(
        f'<path d="M{x0 + flip * i * 60} 0Q{x0 + flip * (i * 60 + 28)} {H / 2} {x0 + flip * i * 60} {H}" stroke="#000" stroke-opacity="0.28" stroke-width="22" fill="none"/>'
        for i in range(6)
    )
    cl = f'<path d="M0 0H330Q250 330 330 {H}H0Z" fill="url(#ac{s})" opacity="0.85"/>' + folds(30, 1)
    cr = f'<path d="M{W} 0H{W - 330}Q{W - 250} 330 {W - 330} {H}H{W}Z" fill="url(#ac{s})" opacity="0.85"/>' + folds(W - 30, -1)
    cone = f'<polygon points="{600 + (80 if v else 0)},-10 {330},{H} {870},{H}" fill="{pal[3]}" opacity="0.16"/>'
    stage = f'<ellipse cx="600" cy="{H - 40}" rx="300" ry="38" fill="{pal[3]}" opacity="0.5"/>'
    mask = (
        f'<g transform="translate(600 300)"><path d="M-95 -110C-95 -150 95 -150 95 -110C95 20 40 110 0 110C-40 110 -95 20 -95 -110Z" fill="url(#ac{s})"/>'
        f'<path d="M-60 -45q22 -22 44 0M16 -45q22 -22 44 0" stroke="#150620" stroke-width="9" fill="none" stroke-linecap="round"/>'
        f'<path d="M-45 30Q0 {70 if not v else -10} 45 30" stroke="#150620" stroke-width="9" fill="none" stroke-linecap="round"/></g>'
    )
    return stars(rng, 40, pal[3]) + cone + stage + mask + cl + cr


def workshops(v, s, pal, rng):
    cx, cy = (780 if v else 420), 330
    blades = "".join(
        f'<path d="M0 -40L150 -150A160 160 0 0 1 150 -40Z" transform="translate({cx} {cy}) rotate({i * 60 + 20 * v})" fill="url(#ac{s})" opacity="{0.55 + 0.07 * i:.2f}" stroke="#0d0a25" stroke-width="3"/>'
        for i in range(6)
    )
    rings = "".join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{pal[3]}" stroke-opacity="0.3" stroke-width="2"/>' for r in (190, 235, 290))
    glow = f'<circle cx="{cx}" cy="{cy}" r="320" fill="url(#glow{s})" opacity="0.6"/>'
    dots = "".join(f'<circle cx="{rng.randint(0, W)}" cy="{rng.randint(0, H)}" r="{rng.randint(4, 14)}" fill="{pal[3]}" opacity="0.18"/>' for _ in range(24))
    return stars(rng, 30, pal[3]) + glow + dots + rings + blades + f'<circle cx="{cx}" cy="{cy}" r="46" fill="#0d0a25" stroke="{pal[3]}" stroke-width="5"/>'


def entertainment(v, s, pal, rng):
    cx = 780 if v else 430
    rays = "".join(
        f'<path d="M{cx} 300L{cx + 900 * math.cos(math.radians(a)):.0f} {300 + 900 * math.sin(math.radians(a)):.0f}L{cx + 900 * math.cos(math.radians(a + 7)):.0f} {300 + 900 * math.sin(math.radians(a + 7)):.0f}Z" fill="{pal[2]}" opacity="0.08"/>'
        for a in range(0, 360, 20)
    )
    mic = (
        f'<circle cx="{cx}" cy="300" r="230" fill="url(#glow{s})"/>'
        f'<rect x="{cx - 55}" y="150" width="110" height="190" rx="55" fill="url(#ac{s})"/>'
        + "".join(f'<path d="M{cx - 55} {185 + i * 30}H{cx + 55}" stroke="#150724" stroke-opacity="0.45" stroke-width="5"/>' for i in range(5))
        + f'<path d="M{cx - 100} 280A100 100 0 0 0 {cx + 100} 280M{cx} 380V460M{cx - 70} 460H{cx + 70}" fill="none" stroke="{pal[3]}" stroke-width="9" stroke-linecap="round"/>'
    )
    confetti = "".join(
        f'<rect x="{rng.randint(0, W)}" y="{rng.randint(0, H)}" width="{rng.randint(8, 16)}" height="{rng.randint(4, 8)}" fill="{rng.choice([pal[2], pal[3], "#fff"])}" opacity="0.65" transform="rotate({rng.randint(0, 180)} 600 300)"/>'
        for _ in range(60)
    )
    return rays + mic + confetti


MOTIFS = {"music": music, "technology": technology, "sports": sports, "business": business,
          "theatre": theatre, "workshops": workshops, "entertainment": entertainment}


def generic(v, s, pal, rng):
    return stars(rng, 80, pal[3]) + f'<circle cx="{700 if v else 500}" cy="300" r="260" fill="url(#glow{s})"/><circle cx="{700 if v else 500}" cy="300" r="120" fill="url(#ac{s})"/>'


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, palettes in PALETTES.items():
        for v, pal in enumerate(palettes):
            seed = f"{name[:3]}{v}"
            rng = random.Random(f"{name}-{v}")
            body = MOTIFS.get(name, generic)(v, seed, pal, rng)
            (OUT / f"{name}-{v + 1}.svg").write_text(frame(body, pal, seed), encoding="utf-8")
    print(f"Wrote {len(list(OUT.glob('*.svg')))} images to {OUT}")


if __name__ == "__main__":
    main()
