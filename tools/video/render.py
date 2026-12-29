#!/usr/bin/env python3
# SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License
"""SkyDrop explainer video renderer.
Draws every frame with cairo (Jarvis robot presenter + animated scene panels),
pipes raw frames to ffmpeg one scene at a time.
usage: render.py [still <scene> <t> out.png] | [scene <id>] | [all]
"""
import sys, os, json, math, subprocess
import numpy as np, cairocffi as cairo, cv2, soundfile as sf

W, H, FPS = 1920, 1080, 30
HERE = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(HERE, "assets")                                   # photos used in the film
V2 = os.path.join(HERE, "..", "..", "site", "assets", "img", "v2")   # shared brand art (drone, clouds)
VID = os.path.join(HERE, "build")                                    # audio/, scenes/ are written here
TIMING = json.load(open(os.path.join(HERE, "timing.json")))
GH_URL = "github.com/tyr2604-cyber/skydrop-drone-delivery"
CREATOR = "tyr2604"

BG1 = (0.039, 0.063, 0.133); BG2 = (0.075, 0.110, 0.220)
ORANGE = (1.0, 0.56, 0.20); GOLD = (0.98, 0.72, 0.30)
SKY = (0.33, 0.76, 0.97); TEXT = (0.94, 0.96, 0.99); MUTED = (0.63, 0.69, 0.80)
GREEN = (0.35, 0.86, 0.56); RED = (1.0, 0.38, 0.38)
NAVY = (0.12, 0.18, 0.36)
PX, PY, PW, PH = 720, 120, 1130, 730

SUB_FIX = {"two point seven times": "2.7×", "three point two times": "3.2×"}
CHAPTERS = {"intro": "Intro", "problem": "The problem", "idea": "The idea",
            "dropkit": "Hardware · release", "battery": "Hardware · power",
            "challenge": "The challenge", "hack": "The hack", "flow": "A delivery",
            "results": "Results", "lessons": "Takeaways", "outro": "Thanks"}

# ---------------------------------------------------------------- helpers
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def ease_out(x): x = clamp(x); return 1 - (1 - x) ** 3
def back_out(x):
    x = clamp(x); c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
def appear(t, t0, d=0.45): return ease_out((t - t0) / d)

def rrect(c, x, y, w, h, r):
    r = min(r, w / 2, h / 2)
    c.new_sub_path()
    c.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    c.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    c.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    c.arc(x + r, y + r, r, math.pi, 3 * math.pi / 2)
    c.close_path()

def rgba(c, col, a=1.0): c.set_source_rgba(col[0], col[1], col[2], a)

def font(c, size, bold=True, family="Inter"):
    c.select_font_face(family, cairo.FONT_SLANT_NORMAL,
                       cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    c.set_font_size(size)

def text(c, s, x, y, size, col=TEXT, a=1.0, bold=True, align="left", family="Inter"):
    font(c, size, bold, family)
    ext = c.text_extents(s)
    if align == "center": x -= ext[4] / 2
    elif align == "right": x -= ext[4]
    rgba(c, col, a); c.move_to(x, y); c.show_text(s)
    return ext[4]

def wrap(c, s, size, maxw, bold=True):
    font(c, size, bold); words = s.split(); lines = []; cur = ""
    for w_ in words:
        t = (cur + " " + w_).strip()
        if c.text_extents(t)[4] > maxw and cur:
            lines.append(cur); cur = w_
        else: cur = t
    if cur: lines.append(cur)
    return lines

def card(c, x, y, w, h, a=1.0, r=26, fill=(1, 1, 1), fa=0.05, border=0.10):
    rgba(c, (0, 0, 0), 0.25 * a); rrect(c, x + 6, y + 10, w, h, r); c.fill()
    rgba(c, BG2, 0.92 * a); rrect(c, x, y, w, h, r); c.fill_preserve()
    rgba(c, fill, fa * a); c.fill_preserve()
    rgba(c, (1, 1, 1), border * a); c.set_line_width(2); c.stroke()

def chip(c, s, x, y, size=30, col=ORANGE, a=1.0, solid=False):
    font(c, size, True); w = c.text_extents(s)[4] + size * 1.3; h = size * 1.75
    rrect(c, x, y, w, h, h / 2)
    if solid: rgba(c, col, a); c.fill()
    else:
        rgba(c, col, 0.16 * a); c.fill_preserve(); rgba(c, col, 0.9 * a); c.set_line_width(2.5); c.stroke()
    text(c, s, x + size * 0.65, y + h * 0.68, size, BG1 if solid else TEXT, a)
    return w

_surf = {}
def photo(path):
    if path not in _surf:
        im = cv2.imread(path, cv2.IMREAD_COLOR)
        bgra = cv2.cvtColor(im, cv2.COLOR_BGR2BGRA)
        bgra = np.ascontiguousarray(bgra)
        s = cairo.ImageSurface.create_for_data(memoryview(bgra.reshape(-1)), cairo.FORMAT_ARGB32,
                                               bgra.shape[1], bgra.shape[0], bgra.shape[1] * 4)
        _surf[path] = (s, bgra)
    return _surf[path][0]

def photo_rgba(path):
    """Load a transparent image (webp/png) as a premultiplied cairo surface."""
    if path not in _surf:
        im = cv2.imread(path, cv2.IMREAD_UNCHANGED)
        if im.shape[2] == 3: im = cv2.cvtColor(im, cv2.COLOR_BGR2BGRA)
        a = im[..., 3:4].astype(np.uint16)
        im[..., :3] = (im[..., :3].astype(np.uint16) * a // 255).astype(np.uint8)
        im = np.ascontiguousarray(im)
        srf = cairo.ImageSurface.create_for_data(memoryview(im.reshape(-1)), cairo.FORMAT_ARGB32, im.shape[1], im.shape[0], im.shape[1] * 4)
        _surf[path] = (srf, im)
    return _surf[path][0]

def blit(c, srf, x, y, w, a=1.0):
    sc = w / srf.get_width()
    c.save(); c.translate(x, y); c.scale(sc, sc); c.set_source_surface(srf, 0, 0)
    c.get_source().set_filter(cairo.FILTER_GOOD); c.paint_with_alpha(a); c.restore()

def parcel(c, x, y, w, a=1.0):
    h = w * 0.78
    g = cairo.LinearGradient(x - w / 2, y, x + w / 2, y + h)
    g.add_color_stop_rgba(0, 0.89, 0.69, 0.48, a); g.add_color_stop_rgba(1, 0.73, 0.51, 0.30, a)
    c.set_source(g); rrect(c, x - w / 2, y, w, h, w * 0.08); c.fill()
    rgba(c, (1, 1, 1), 0.95 * a); c.set_line_width(max(1.5, w * 0.025))
    for q in (0.22, 0.4, 0.6, 0.78):
        c.move_to(x - w / 2 + w * q, y); c.line_to(x - w / 2 + w * q + (q - 0.5) * w * 0.1, y + h)
    for q in (0.55, 0.7): c.move_to(x - w / 2, y + h * q); c.line_to(x + w / 2, y + h * q)
    c.stroke()
    rgba(c, ORANGE, a); c.arc(x, y, w * 0.05, 0, 2 * math.pi); c.fill()

def sky_card(c, x, y, w, h, t, a=1.0, r=26):
    """Brand hero card: sky gradient, cloud bank, my-model Phantom with the parcel on its line."""
    if a <= 0: return
    rgba(c, (0, 0, 0), 0.3 * a); rrect(c, x + 8, y + 12, w, h, r); c.fill()
    c.save(); rrect(c, x, y, w, h, r); c.clip()
    g = cairo.LinearGradient(0, y, 0, y + h)
    g.add_color_stop_rgba(0, 0.12, 0.34, 0.69, a); g.add_color_stop_rgba(0.6, 0.42, 0.65, 0.91, a); g.add_color_stop_rgba(1, 1.0, 0.83, 0.68, a)
    c.set_source(g); c.paint()
    clouds = photo_rgba(f"{V2}/clouds-front.webp")
    cw = w * 2.2; drift = (t * 6) % 200
    blit(c, clouds, x - w * 0.6 - drift, y + h * 0.62, cw, a)
    drone = photo_rgba(f"{V2}/drone-hero-700.webp")
    dw = w * 0.78; dh = dw * drone.get_height() / drone.get_width()
    bob = math.sin(t * 1.8) * 6
    dx = x + (w - dw) / 2; dy = y + h * 0.16 + bob
    line = 40 + 80 * ease(t / 6)
    tx = x + w / 2; ty = dy + dh * 0.86
    rgba(c, (1, 1, 1), 0.95 * a); c.set_line_width(2.5); c.move_to(tx, ty); c.line_to(tx, ty + line); c.stroke()
    blit(c, drone, dx, dy, dw, a)
    sway = math.sin(t * 1.3) * 0.04
    c.save(); c.translate(tx, ty + line); c.rotate(sway); parcel(c, 0, 0, w * 0.18, a); c.restore()
    blit(c, clouds, x - w * 0.9 + drift * 0.6, y + h * 0.80, cw * 1.1, a)
    c.restore()
    rgba(c, (1, 1, 1), 0.14 * a); c.set_line_width(2); rrect(c, x, y, w, h, r); c.stroke()

def photo_card(c, name, x, y, w, h, t, a=1.0, zoom=(1.0, 1.08), pan=(0, 0), r=26, dur=12):
    """Ken-Burns photo in a rounded card (cover fit)."""
    if a <= 0: return
    s = photo(f"{IMG}/{name}.jpg"); iw, ih = s.get_width(), s.get_height()
    k = clamp(t / dur); z = zoom[0] + (zoom[1] - zoom[0]) * ease(k)
    sc = max(w / iw, h / ih) * z
    rgba(c, (0, 0, 0), 0.3 * a); rrect(c, x + 8, y + 12, w, h, r); c.fill()
    c.save(); rrect(c, x, y, w, h, r); c.clip()
    c.translate(x + w / 2 + pan[0] * k, y + h / 2 + pan[1] * k); c.scale(sc, sc)
    c.set_source_surface(s, -iw / 2, -ih / 2)
    c.get_source().set_filter(cairo.FILTER_GOOD)
    c.paint_with_alpha(a); c.restore()
    rgba(c, (1, 1, 1), 0.14 * a); c.set_line_width(2); rrect(c, x, y, w, h, r); c.stroke()

def caption(c, s, x, y, a=1.0, size=26):
    font(c, size, True); w = c.text_extents(s)[4] + 36
    rgba(c, BG1, 0.82 * a); rrect(c, x, y, w, 50, 14); c.fill()
    text(c, s, x + 18, y + 34, size, TEXT, a)

def check(c, x, y, s, col=GREEN, a=1.0, p=1.0):
    rgba(c, col, a); c.set_line_width(s * 0.18); c.set_line_cap(cairo.LINE_CAP_ROUND)
    pts = [(x - s * 0.45, y), (x - s * 0.12, y + s * 0.32), (x + s * 0.5, y - s * 0.38)]
    c.move_to(*pts[0])
    if p < 0.4: q = p / 0.4; c.line_to(pts[0][0] + (pts[1][0] - pts[0][0]) * q, pts[0][1] + (pts[1][1] - pts[0][1]) * q)
    else:
        c.line_to(*pts[1]); q = (p - 0.4) / 0.6
        c.line_to(pts[1][0] + (pts[2][0] - pts[1][0]) * q, pts[1][1] + (pts[2][1] - pts[1][1]) * q)
    c.stroke()

def cross(c, x, y, s, col=RED, a=1.0):
    rgba(c, col, a); c.set_line_width(s * 0.18); c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.move_to(x - s / 2, y - s / 2); c.line_to(x + s / 2, y + s / 2)
    c.move_to(x + s / 2, y - s / 2); c.line_to(x - s / 2, y + s / 2); c.stroke()

def arrow(c, x1, y1, x2, y2, col=MUTED, a=1.0, lw=4, p=1.0, head=16):
    x2p = x1 + (x2 - x1) * p; y2p = y1 + (y2 - y1) * p
    rgba(c, col, a); c.set_line_width(lw); c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.move_to(x1, y1); c.line_to(x2p, y2p); c.stroke()
    if p > 0.95:
        ang = math.atan2(y2 - y1, x2 - x1)
        c.move_to(x2, y2)
        c.line_to(x2 - head * math.cos(ang - 0.45), y2 - head * math.sin(ang - 0.45))
        c.line_to(x2 - head * math.cos(ang + 0.45), y2 - head * math.sin(ang + 0.45))
        c.close_path(); c.fill()

def pulse_dot(c, pts, p, col=GOLD, r=9, a=1.0):
    """dot travelling along polyline pts at progress p (0..1)."""
    if p <= 0 or p >= 1: return
    seg = [math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1)]
    L = sum(seg) * p
    for i, s in enumerate(seg):
        if L <= s:
            q = L / s; x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * q; y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * q
            rgba(c, col, 0.25 * a); c.arc(x, y, r * 2.2, 0, 2 * math.pi); c.fill()
            rgba(c, col, a); c.arc(x, y, r, 0, 2 * math.pi); c.fill(); return
        L -= s

def polyline(c, pts, col, a=1.0, lw=5):
    rgba(c, col, a); c.set_line_width(lw); c.set_line_join(cairo.LINE_JOIN_ROUND)
    c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.stroke()

# ---------------------------------------------------------------- background
def make_bg():
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s)
    g = cairo.RadialGradient(W * 0.62, H * 0.35, 50, W * 0.6, H * 0.5, W * 0.85)
    g.add_color_stop_rgb(0, *BG2); g.add_color_stop_rgb(1, *BG1); c.set_source(g); c.paint()
    for x in range(0, W, 48):
        for y in range(0, H, 48):
            rgba(c, (1, 1, 1), 0.035); c.arc(x + 24, y + 24, 1.6, 0, 2 * math.pi); c.fill()
    g = cairo.RadialGradient(380, 760, 10, 380, 760, 520)
    g.add_color_stop_rgba(0, *ORANGE, 0.10); g.add_color_stop_rgba(1, *ORANGE, 0.0)
    c.set_source(g); c.paint()
    s.flush()
    return np.ndarray((H, W, 4), np.uint8, s.get_data()).copy()

# ---------------------------------------------------------------- Jarvis (robot host)
def draw_jarvis(c, cx, base_y, sc, t, mouth, blink, gesture=0.0, wave=False):
    """Jarvis: silver robot, orange visor, navy pinstripe suit. (cx, base_y) = neck base."""
    c.save(); c.translate(cx, base_y + math.sin(t * 1.6) * 3 * sc); c.scale(sc, sc)
    # --- suit / torso
    c.save()
    c.move_to(-90, -8); c.curve_to(-200, 0, -270, 30, -285, 120)
    c.line_to(-320, 900); c.line_to(320, 900); c.line_to(285, 120)
    c.curve_to(270, 30, 200, 0, 90, -8); c.close_path()
    g = cairo.LinearGradient(-300, 0, 300, 0)
    g.add_color_stop_rgb(0, 0.09, 0.14, 0.29); g.add_color_stop_rgb(0.5, *NAVY); g.add_color_stop_rgb(1, 0.08, 0.12, 0.26)
    c.set_source(g); c.fill_preserve(); c.clip()
    rgba(c, (1, 1, 1), 0.07); c.set_line_width(2)
    for x in range(-320, 330, 26): c.move_to(x, -20); c.line_to(x + 8, 900); c.stroke()
    c.restore()
    # shirt V + lapels
    c.move_to(-82, -6); c.line_to(0, 190); c.line_to(82, -6); c.close_path(); rgba(c, (0.96, 0.97, 0.99)); c.fill()
    for sgn in (-1, 1):
        c.move_to(sgn * 84, -8); c.line_to(sgn * 150, 40); c.line_to(sgn * 92, 120); c.line_to(0, 230)
        c.line_to(sgn * 6, 200); c.close_path(); rgba(c, (0.07, 0.11, 0.23)); c.fill()
    # pocket square
    c.move_to(150, 190); c.line_to(212, 190); c.line_to(196, 160); c.line_to(178, 176); c.line_to(162, 158); c.close_path()
    rgba(c, (1, 1, 1)); c.fill()
    rgba(c, (0.05, 0.08, 0.17)); c.set_line_width(4); c.move_to(140, 192); c.line_to(225, 192); c.stroke()
    # buttons
    for yy in (300, 380): rgba(c, (0.05, 0.08, 0.17)); c.arc(0, yy, 9, 0, 2 * math.pi); c.fill()
    # --- neck
    for i in range(4):
        y = -60 + i * 14
        g = cairo.LinearGradient(-40, 0, 40, 0)
        g.add_color_stop_rgb(0, 0.55, 0.59, 0.64); g.add_color_stop_rgb(0.45, 0.92, 0.94, 0.96); g.add_color_stop_rgb(1, 0.5, 0.54, 0.6)
        c.set_source(g); rrect(c, -40, y, 80, 12, 5); c.fill()
    # --- head (tilt + nod)
    c.save(); c.translate(0, -55)
    c.rotate(math.sin(t * 0.9) * 0.03 + math.sin(t * 2.3) * 0.01 * mouth)
    c.translate(0, -mouth * 4)
    # ears
    for sgn in (-1, 1):
        g = cairo.RadialGradient(sgn * 142, -150, 4, sgn * 142, -150, 36)
        g.add_color_stop_rgb(0, 0.95, 0.96, 0.97); g.add_color_stop_rgb(1, 0.52, 0.56, 0.62)
        c.set_source(g); c.arc(sgn * 142, -150, 34, 0, 2 * math.pi); c.fill()
        rgba(c, (0.35, 0.38, 0.43)); c.arc(sgn * 142, -150, 12, 0, 2 * math.pi); c.fill()
    # skull
    g = cairo.LinearGradient(-140, 0, 140, 0)
    g.add_color_stop_rgb(0, 0.58, 0.62, 0.68); g.add_color_stop_rgb(0.32, 0.93, 0.95, 0.97)
    g.add_color_stop_rgb(0.55, 0.82, 0.85, 0.89); g.add_color_stop_rgb(1, 0.50, 0.54, 0.60)
    c.set_source(g); rrect(c, -130, -300, 260, 290, 70); c.fill()
    # highlight + seams
    rgba(c, (1, 1, 1), 0.35); rrect(c, -95, -288, 70, 22, 11); c.fill()
    rgba(c, (0.40, 0.44, 0.50), 0.7); c.set_line_width(3)
    c.move_to(-128, -205); c.line_to(128, -205); c.stroke()
    c.move_to(0, -300); c.line_to(0, -235); c.stroke()
    for (rx, ry) in ((-108, -40), (108, -40), (-108, -282), (108, -282)):
        rgba(c, (0.45, 0.49, 0.55)); c.arc(rx, ry, 6, 0, 2 * math.pi); c.fill()
    # visor frame
    g = cairo.LinearGradient(0, -200, 0, -120)
    g.add_color_stop_rgb(0, 1.0, 0.80, 0.42); g.add_color_stop_rgb(1, 0.93, 0.55, 0.18)
    c.set_source(g); rrect(c, -122, -198, 244, 84, 30); c.fill()
    rgba(c, (0.55, 0.30, 0.08)); c.set_line_width(3); rrect(c, -122, -198, 244, 84, 30); c.stroke()
    # lenses (blink squashes vertically)
    for sgn in (-1, 1):
        lx, ly = sgn * 56, -156
        c.save(); c.translate(lx, ly); c.scale(1, max(0.08, 1 - blink))
        rgba(c, (0.80, 0.36, 0.08)); c.arc(0, 0, 33, 0, 2 * math.pi); c.fill()
        g = cairo.RadialGradient(0, 0, 2, 0, 0, 26)
        g.add_color_stop_rgb(0, 1.0, 0.95, 0.75); g.add_color_stop_rgb(0.45, 1.0, 0.62, 0.20); g.add_color_stop_rgb(1, 0.85, 0.30, 0.05)
        c.set_source(g); c.arc(0, 0, 25, 0, 2 * math.pi); c.fill()
        rgba(c, (1, 1, 1), 0.65); c.arc(-9, -10, 6, 0, 2 * math.pi); c.fill()
        c.restore()
    # mouth grill
    mh = 14 + 36 * mouth
    rgba(c, (0.16, 0.18, 0.22)); rrect(c, -62, -88 - mh / 2, 124, mh, 10); c.fill()
    for i in range(7):
        x = -48 + i * 16
        rgba(c, GOLD, 0.95); rrect(c, x - 4, -88 - mh / 2 + 4, 8, mh - 8, 3); c.fill()
    c.restore()
    # --- arm / hand (gesture). Jarvis raises its LEFT hand (viewer's right), palm to camera,
    #     so the thumb sits on the viewer's left and the INDEX finger is the one next to it.
    if gesture > 0.01:
        c.save()
        k = ease_out(gesture)
        hx, hy = 238, -10 + (1 - k) * 640            # wrist position
        ex, ey = 300, 520                              # elbow (below frame)
        # forearm sleeve
        c.set_line_cap(cairo.LINE_CAP_ROUND)
        g = cairo.LinearGradient(hx - 40, 0, hx + 40, 0)
        g.add_color_stop_rgb(0, 0.08, 0.12, 0.26); g.add_color_stop_rgb(0.5, 0.14, 0.20, 0.38); g.add_color_stop_rgb(1, 0.07, 0.11, 0.24)
        c.set_source(g); c.set_line_width(84); c.move_to(ex, ey); c.line_to(hx, hy + 70); c.stroke()
        ang_arm = math.atan2(hx - ex, -(hy + 70 - ey))
        c.save(); c.translate(hx, hy + 52); c.rotate(ang_arm)
        rgba(c, (0.96, 0.97, 0.99)); rrect(c, -44, -8, 88, 26, 8); c.fill()
        c.restore()
        # hand
        c.translate(hx, hy + 44)
        c.rotate((math.sin(t * 8.5) * 0.22) if wave else 0.0)
        c.scale(1.45, 1.45)
        sil = cairo.LinearGradient(-36, 0, 36, 0)
        sil.add_color_stop_rgb(0, 0.60, 0.64, 0.70); sil.add_color_stop_rgb(0.45, 0.96, 0.97, 0.99); sil.add_color_stop_rgb(1, 0.56, 0.60, 0.66)
        edge = (0.36, 0.40, 0.46)
        def capsule(x0, y0, length, w, ang):
            c.save(); c.translate(x0, y0); c.rotate(ang)
            c.set_source(sil); rrect(c, -w / 2, -length, w, length + w / 2, w / 2); c.fill()
            rgba(c, edge, 0.55); c.set_line_width(1.4); rrect(c, -w / 2, -length, w, length + w / 2, w / 2); c.stroke()
            rgba(c, edge, 0.6); c.set_line_width(1.6); c.move_to(-w / 2 + 3, -length * 0.5); c.line_to(w / 2 - 3, -length * 0.5); c.stroke()
            c.restore()
        if wave:
            capsule(-34, -26, 30, 15, -1.0)                       # thumb, out to the left
            for (x, L, a) in [(-23, 40, -0.16), (-8, 45, -0.05), (7, 42, 0.06), (22, 34, 0.17)]:
                capsule(x, -66, L, 14, a)                         # index, middle, ring, pinky
        else:
            capsule(-19, -64, 52, 14.5, -0.03)                    # index finger pointing up
            for x in (-3, 11, 24):                                # curled middle/ring/pinky
                c.set_source(sil); rrect(c, x - 7.5, -80, 15, 22, 7); c.fill()
                rgba(c, edge, 0.55); c.set_line_width(1.4); rrect(c, x - 7.5, -80, 15, 22, 7); c.stroke()
        # palm
        c.set_source(sil); rrect(c, -34, -72, 68, 74, 13); c.fill()
        rgba(c, edge, 0.5); c.set_line_width(1.6); rrect(c, -34, -72, 68, 74, 13); c.stroke()
        if not wave:                                              # thumb folded across the curled fingers
            c.save(); c.translate(-31, -38); c.rotate(1.45)
            c.set_source(sil); rrect(c, -7.5, -40, 15, 46, 7.5); c.fill()
            rgba(c, edge, 0.6); c.set_line_width(1.4); rrect(c, -7.5, -40, 15, 46, 7.5); c.stroke()
            c.restore()
        rgba(c, ORANGE); c.arc(2, -22, 7, 0, 2 * math.pi); c.fill()
        c.restore()
    c.restore()

# ---------------------------------------------------------------- scene panels
def beat(sc, i):
    subs = sc["subs"]; return subs[min(i, len(subs) - 1)]["start"]

def v_intro(c, t, sc):
    a = appear(t, 0.2)
    text(c, "THE TRUE STORY OF", PX + 10, PY + 120, 30, ORANGE, a)
    text(c, "SkyDrop", PX + 4, PY + 270, 150, TEXT, a, family="Inter Display")
    for i, l in enumerate(["A hobby drone that tripled", "a restaurant's deliveries."]):
        text(c, l, PX + 10, PY + 350 + i * 52, 42, MUTED, appear(t, 0.6 + i * 0.15), bold=False)
    b = beat(sc, 2)
    x = PX + 10; row = 0
    for i, s in enumerate(["DJI Phantom", "Old push-button phone", "Grandma's thread"]):
        aa = appear(t, b + 1.2 + i * 1.3, 0.35)
        if aa > 0:
            font(c, 28, True); cw = c.text_extents(s)[4] + 28 * 1.3
            if x + cw > PX + 620: x = PX + 10; row = 1
            else: row = 0 if i == 0 else row
            x += chip(c, s, x, PY + 480 + row * 66 - (1 - aa) * 20, 28, [SKY, ORANGE, GREEN][i], aa) + 14
    sky_card(c, PX + 640, PY + 60, 490, 590, t, appear(t, 0.5, 0.8))

def v_problem(c, t, sc):
    a = appear(t, 0.2)
    card(c, PX, PY + 20, 640, 600, a)
    text(c, "Delivery orders per day", PX + 40, PY + 90, 34, TEXT, a)
    text(c, "before the drone · illustration", PX + 40, PY + 130, 24, MUTED, a, bold=False)
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]; vals = [1, 2, 1, 0, 3, 2, 1]
    b = beat(sc, 2)
    for i, (d, v) in enumerate(zip(days, vals)):
        x = PX + 60 + i * 82; base = PY + 540
        g = appear(t, b + i * 0.12, 0.5); h = 30 + v * 70
        rgba(c, (1, 1, 1), 0.06 * a); rrect(c, x, base - 320, 50, 320, 10); c.fill()
        rgba(c, ORANGE, 0.9 * a); rrect(c, x, base - h * g, 50, max(1, h * g), 10); c.fill()
        text(c, d, x + 25, base + 40, 22, MUTED, a, False, "center")
    # food cards
    b3 = beat(sc, 3)
    for i, (title, sub, col) in enumerate([("Sushi sets", "light · compact", SKY), ("Burgers", "light · compact", GOLD)]):
        aa = appear(t, b3 + i * 0.7)
        y = PY + 40 + i * 200 - (1 - aa) * 30
        card(c, PX + 680, y, 450, 170, aa)
        rgba(c, col, aa); c.arc(PX + 760, y + 85, 42, 0, 2 * math.pi); c.fill()
        text(c, ["S", "B"][i], PX + 760, y + 101, 44, BG1, aa, True, "center")
        text(c, title, PX + 830, y + 78, 38, TEXT, aa)
        text(c, sub, PX + 830, y + 120, 26, MUTED, aa, False)
    aa = appear(t, b3 + 2.4)
    card(c, PX + 680, PY + 450, 450, 170, aa)
    # clock
    cx, cy = PX + 760, PY + 535
    rgba(c, MUTED, aa); c.set_line_width(5); c.arc(cx, cy, 40, 0, 2 * math.pi); c.stroke()
    ang = t * 2.2
    c.move_to(cx, cy); c.line_to(cx + 28 * math.sin(ang), cy - 28 * math.cos(ang)); c.stroke()
    c.move_to(cx, cy); c.line_to(cx + 18 * math.sin(ang / 12), cy - 18 * math.cos(ang / 12)); c.stroke()
    text(c, "Long, quiet hours", PX + 830, PY + 545, 34, TEXT, aa)

def v_idea(c, t, sc):
    photo_card(c, "01-my-phantom-kit", PX, PY, PW, 560, t, appear(t, 0.1, 0.7), zoom=(1.0, 1.12), pan=(30, 10), dur=sc["dur"])
    caption(c, "My own DJI Phantom kit — where it all began", PX + 24, PY + 24, appear(t, 0.8))
    b = beat(sc, 1)
    y = PY + 600; x = PX + 40
    parts = [("Light orders", ORANGE, False), ("+", None, None), ("Drone", SKY, False), ("=", None, None), ("Air delivery", GREEN, True)]
    for i, (s, col, solid) in enumerate(parts):
        aa = back_out((t - b - 0.3 - i * 0.55) / 0.5) if t > b + 0.3 + i * 0.55 else 0
        if aa <= 0: continue
        if col is None:
            x += text(c, s, x + 10, y + 70, 64, MUTED, clamp(aa)) + 30
        else:
            x += chip(c, s, x, y + 10, 40, col, clamp(aa), solid) + 16

def v_dropkit(c, t, sc):
    a = appear(t, 0.1, 0.6)
    photo_card(c, "03-drop-system-kit", PX, PY + 30, 620, 520, t, a, zoom=(1.0, 1.06), dur=sc["dur"])
    caption(c, "Payload release kit", PX + 20, PY + 50, a)
    b = beat(sc, 1); aa = appear(t, b, 0.6)
    photo_card(c, "04-drop-system-mounted", PX + 650 + (1 - aa) * 60, PY + 120, 480, 430, t - b, aa, zoom=(1.0, 1.1), dur=sc["dur"])
    caption(c, "Mounted under the Phantom", PX + 670, PY + 140, aa)
    a2 = appear(t, b + 2.0)
    if a2 > 0:
        x = PX; y = PY + 600
        for i, s in enumerate(["Bolt-on carbon plate", "Servo hook", "Triggered from the remote"]):
            x += chip(c, s, x, y, 28, [SKY, ORANGE, GREEN][i], appear(t, b + 2.0 + i * 0.5)) + 14

def pcb(c, x, y, w, h, a):
    rgba(c, (0.08, 0.42, 0.28), a); rrect(c, x, y, w, h, 10); c.fill()
    for i in range(4):
        rgba(c, (0.08, 0.08, 0.1), a); rrect(c, x + 20 + i * (w - 40) / 4, y + h * 0.3, (w - 60) / 4 - 6, h * 0.4, 4); c.fill()
    rgba(c, GOLD, a); [c.rectangle(x + 10 + i * 18, y + 6, 8, 10) for i in range(int((w - 20) / 18))]; c.fill()
    rgba(c, (0.9, 0.9, 0.9), 0.5 * a); c.set_line_width(1.5)
    for i in range(5): c.move_to(x + 10, y + h - 14 - i * 5); c.line_to(x + w - 10, y + h - 14 - i * 5)
    c.stroke()

def v_battery(c, t, sc):
    a = appear(t, 0.2)
    card(c, PX, PY + 20, PW, 600, a)
    # battery pack
    bx, by = PX + 60, PY + 170
    rgba(c, (0.15, 0.40, 0.85), a); rrect(c, bx, by, 360, 230, 24); c.fill()
    for i in range(6):
        for j in range(3):
            rgba(c, (1, 1, 1), 0.12 * a); c.arc(bx + 50 + i * 52, by + 60 + j * 58, 20, 0, 2 * math.pi); c.fill()
    fill = 0.25 + 0.75 * ease((t - 0.5) / 3.5)
    rgba(c, (0, 0, 0), 0.35 * a); rrect(c, bx + 40, by + 250, 280, 26, 13); c.fill()
    rgba(c, GREEN, a); rrect(c, bx + 40, by + 250, 280 * fill, 26, 13); c.fill()
    text(c, "High-current · high-capacity cells", bx + 180, by + 320, 27, TEXT, a, True, "center")
    # BMS
    b1 = beat(sc, 1); ab = appear(t, b1 + 1.0, 0.6)
    pcb(c, bx + 90, by - 110 + (1 - ab) * -60, 180, 80, ab)
    if ab > 0:
        text(c, "original BMS board", bx + 180, by - 128, 26, GOLD, ab, True, "center")
        # solder sparks
        sp = clamp((t - b1 - 1.6) / 2.0)
        if 0 < sp < 1:
            for k in range(6):
                ang = k * 1.05 + t * 7
                rgba(c, GOLD, 1 - sp); c.arc(bx + 180 + math.cos(ang) * 30 * sp * 3, by - 28 + math.sin(ang) * 18 * sp * 3, 4, 0, 2 * math.pi); c.fill()
        rgba(c, MUTED, ab); c.set_line_width(4)
        c.move_to(bx + 140, by - 30); c.line_to(bx + 140, by); c.move_to(bx + 220, by - 30); c.line_to(bx + 220, by); c.stroke()
    # flight controller
    b2 = beat(sc, 2); af = appear(t, b2, 0.6)
    fx, fy = PX + 700, PY + 170
    card(c, fx, fy, 370, 230, af, fill=SKY, fa=0.08)
    text(c, "Phantom flight", fx + 185, fy + 80, 34, TEXT, af, True, "center")
    text(c, "controller", fx + 185, fy + 122, 34, TEXT, af, True, "center")
    pts = [(bx + 360, by + 115), (fx, fy + 115)]
    arrow(c, *pts[0], *pts[1], MUTED, af, 4, ease((t - b2 - 0.3) / 0.8))
    for k in range(3): pulse_dot(c, pts, ((t - b2 - 1.0) * 0.6 + k / 3) % 1 if t > b2 + 1 else 0, GOLD)
    text(c, "battery data", (bx + 360 + fx) / 2, by + 95, 24, MUTED, af, False, "center")
    ok = clamp((t - b2 - 3.0) / 0.6)
    if ok > 0:
        check(c, fx + 70, fy + 180, 40, GREEN, ok, ok)
        text(c, "Smart battery recognised", fx + 105, fy + 192, 26, GREEN, ok)
    a3 = appear(t, b2 + 5.0)
    if a3 > 0:
        chip(c, "No warnings · stock behaviour · longer flights", PX + 60, PY + 548, 28, GREEN, a3)

def food_box(c, x, y, s, a, wrapped=1.0):
    rgba(c, (0.85, 0.62, 0.35), a); rrect(c, x - s / 2, y - s * 0.38, s, s * 0.76, 8); c.fill()
    rgba(c, (0.6, 0.40, 0.18), a); c.set_line_width(3); rrect(c, x - s / 2, y - s * 0.38, s, s * 0.76, 8); c.stroke()
    if wrapped > 0:
        rgba(c, (1, 1, 1), 0.9 * a); c.set_line_width(2.5)
        n = int(5 * wrapped)
        for i in range(n):
            q = (i + 1) / 6
            c.move_to(x - s / 2 + s * q, y - s * 0.38); c.line_to(x - s / 2 + s * q * 0.7 + s * 0.15, y + s * 0.38)
        c.move_to(x - s / 2, y); c.line_to(x - s / 2 + s * wrapped, y)
        c.stroke()

def drone_icon(c, x, y, s, a, t):
    rgba(c, (0.95, 0.96, 0.98), a)
    c.set_line_width(s * 0.07)
    c.move_to(x - s * 0.55, y); c.line_to(x + s * 0.55, y); c.stroke()
    rrect(c, x - s * 0.22, y - s * 0.12, s * 0.44, s * 0.24, s * 0.1); c.fill()
    for sgn in (-1, 1):
        rgba(c, (0.95, 0.96, 0.98), a); c.rectangle(x + sgn * s * 0.55 - s * 0.03, y - s * 0.12, s * 0.06, s * 0.12); c.fill()
        w = s * 0.32 * abs(math.cos(t * 40 + sgn))
        rgba(c, (0.85, 0.9, 1.0), 0.6 * a); c.save(); c.translate(x + sgn * s * 0.55, y - s * 0.13); c.scale(max(w, 2), s * 0.035)
        c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
    rgba(c, (0.2, 0.22, 0.26), a); c.arc(x, y + s * 0.15, s * 0.06, 0, 2 * math.pi); c.fill()
    rgba(c, (0.95, 0.96, 0.98), a); c.set_line_width(s * 0.04)
    c.move_to(x - s * 0.18, y + s * 0.1); c.line_to(x - s * 0.24, y + s * 0.28); c.line_to(x - s * 0.34, y + s * 0.28)
    c.move_to(x + s * 0.18, y + s * 0.1); c.line_to(x + s * 0.24, y + s * 0.28); c.line_to(x + s * 0.34, y + s * 0.28); c.stroke()

def v_challenge(c, t, sc):
    a = appear(t, 0.2)
    for i in range(2):
        x = PX + i * 575; card(c, x, PY + 20, 555, 470, a)
        text(c, ["Drop from height", "Lower on a line"][i], x + 277, PY + 80, 34, TEXT, a, True, "center")
        rgba(c, (1, 1, 1), 0.10 * a); c.rectangle(x + 40, PY + 430, 475, 4); c.fill()
        drone_icon(c, x + 277, PY + 150, 150, a, t)
    # left: falling box (loops)
    k = ((t - 0.6) % 2.2) / 1.4
    if t > 0.6:
        yb = PY + 200 + 210 * clamp(k) ** 2
        food_box(c, PX + 277, yb, 70, a * (1 if k < 1.15 else 0))
        if k >= 1.0:
            for j in range(5):
                ang = math.pi + j * math.pi / 4
                rgba(c, RED, a * clamp(1.5 - k)); c.arc(PX + 277 + math.cos(ang) * 60 * (k - 0.9) * 4, PY + 425 + math.sin(ang) * 30 * (k - 0.9) * 3, 6, 0, 2 * math.pi); c.fill()
    b1 = beat(sc, 1)
    if t > b1 - 1.5: cross(c, PX + 470, PY + 210, 60, RED, appear(t, b1 - 1.5))
    # right: lowered box
    x = PX + 575 + 277
    p = ease((t - b1) / 3.0)
    yb = PY + 200 + 190 * p
    rgba(c, (1, 1, 1), 0.85 * a); c.set_line_width(2); c.move_to(x, PY + 175); c.line_to(x, yb - 26); c.stroke()
    food_box(c, x, yb, 70, a)
    if p >= 1: check(c, PX + 575 + 470, PY + 210, 60, GREEN, 1, clamp((t - b1 - 3) / 0.5))
    b2 = beat(sc, 2); xx = PX
    for i, s in enumerate(["Needs a winch", "No spare RC channel", "No microcontroller experience"]):
        aa = appear(t, b2 + 0.4 + i * 1.6)
        if aa > 0: xx += chip(c, s, xx, PY + 540, 28, [SKY, ORANGE, RED][i], aa) + 14

def phone_icon(c, x, y, s, a, stripped=0.0, ring=0.0, t=0):
    off = math.sin(t * 60) * 4 * ring
    x += off
    rgba(c, (0.22, 0.25, 0.30), a); rrect(c, x - s * 0.3, y - s * 0.55, s * 0.6, s * 1.1, s * 0.1); c.fill()
    rgba(c, (1, 1, 1), 0.2 * a); c.set_line_width(2); rrect(c, x - s * 0.3, y - s * 0.55, s * 0.6, s * 1.1, s * 0.1); c.stroke()
    # screen
    sa = a * (1 - stripped)
    rgba(c, (0.45, 0.75, 0.9), sa); rrect(c, x - s * 0.22, y - s * 0.44, s * 0.44, s * 0.36, 6); c.fill()
    if stripped > 0:
        rgba(c, (1, 1, 1), 0.25 * a); c.set_dash([6, 6]); rrect(c, x - s * 0.22, y - s * 0.44, s * 0.44, s * 0.36, 6); c.stroke(); c.set_dash([])
    for r_ in range(4):
        for col in range(3):
            rgba(c, (0.75, 0.78, 0.84), a); rrect(c, x - s * 0.2 + col * s * 0.15, y + s * 0.0 + r_ * s * 0.11, s * 0.1, s * 0.07, 3); c.fill()
    if ring > 0:
        for k in range(3):
            rr = s * 0.4 + ((t * 1.8 + k / 3) % 1) * s * 0.5
            rgba(c, GREEN, ring * (1 - ((t * 1.8 + k / 3) % 1))); c.set_line_width(4)
            c.arc(x, y - s * 0.2, rr, -2.4, -0.7); c.stroke()

def v_hack(c, t, sc):
    a = appear(t, 0.2)
    card(c, PX, PY, PW, 640, a)
    tw = text(c, "Phone-call winch trigger", PX + 40, PY + 60, 32, TEXT, a)
    text(c, "schematic", PX + 56 + tw, PY + 60, 24, MUTED, a, False)
    text(c, "ALL ON BOARD THE DRONE", PX + PW - 40, PY + 58, 18, ORANGE, a, True, "right")
    b = [beat(sc, i) for i in range(6)]
    # phone
    stripped = ease((t - b[1] - 1.5) / 1.5)
    ring = clamp((t - b[3]) / 0.4) * (1 - clamp((t - b[4] - 3) / 0.5))
    phx, phy = PX + 140, PY + 310
    phone_icon(c, phx, phy, 200, a, stripped, ring, t)
    text(c, "Push-button phone", phx, PY + 470, 24, MUTED, a, True, "center")
    # removed parts
    ar = appear(t, b[1] + 1.2)
    if ar > 0:
        for i, s in enumerate(["screen", "speaker", "vibration motor"]):
            xx = PX + 40; yy = PY + 520 + i * 0
        xx = PX + 40
        for i, s in enumerate(["− screen", "− speaker", "− vibration motor"]):
            aa = appear(t, b[1] + 1.2 + i * 0.9)
            if aa > 0: xx += chip(c, s, xx, PY + 540, 24, RED, aa) + 10
    # relay
    ar2 = appear(t, b[2], 0.5)
    rx, ry = PX + 470, PY + 240
    if ar2 > 0:
        card(c, rx, ry, 190, 150, ar2, fill=GOLD, fa=0.08)
        text(c, "RELAY", rx + 95, ry - 16, 24, GOLD, ar2, True, "center")
        # coil
        rgba(c, GOLD, ar2); c.set_line_width(3)
        for k in range(4): c.arc(rx + 50, ry + 40 + k * 22, 11, -math.pi / 2, math.pi / 2); c.stroke()
        # switch contact
        closed = clamp((t - b[4]) / 0.3)
        c.move_to(rx + 110, ry + 110); c.line_to(rx + 160 - 0 * closed, ry + 110 - 50 * (1 - closed) - 10 * closed); c.stroke()
        rgba(c, GOLD, ar2); c.arc(rx + 110, ry + 110, 6, 0, 2 * math.pi); c.fill(); c.arc(rx + 165, ry + 100, 6, 0, 2 * math.pi); c.fill()
        # wire phone -> relay coil
        w1 = [(phx + 60, phy + 20), (PX + 380, phy + 20), (PX + 380, ry + 75), (rx, ry + 75)]
        polyline(c, w1, MUTED, ar2, 4)
        text(c, "vibro pads", PX + 300, phy + 8, 22, MUTED, ar2, False, "center")
        if ring > 0.5: pulse_dot(c, w1, ((t - b[3]) * 0.8) % 1, GREEN)
        wl = appear(t, b[2] + 2.5)
        if wl > 0: chip(c, "Whitelist: only my number", PX + 340, PY + 440, 24, GREEN, wl)
    # battery + motor + spool
    am = appear(t, b[4] - 0.5, 0.5)
    if am > 0:
        bx, by = PX + 760, PY + 140
        rgba(c, (0.15, 0.40, 0.85), am); rrect(c, bx, by, 140, 70, 12); c.fill()
        text(c, "BATT", bx + 70, by + 46, 26, TEXT, am, True, "center")
        mx, my = PX + 830, PY + 330
        rgba(c, (0.55, 0.58, 0.64), am); rrect(c, mx - 70, my - 45, 140, 90, 16); c.fill()
        text(c, "WINCH MOTOR", mx, my + 75, 22, MUTED, am, True, "center")
        spin = (t - b[4]) * 6 if t > b[4] else 0
        # spool
        sx, sy = PX + 1000, PY + 330
        rgba(c, (0.85, 0.85, 0.9), am); c.arc(sx, sy, 50, 0, 2 * math.pi); c.fill()
        rgba(c, BG2, am); c.arc(sx, sy, 14, 0, 2 * math.pi); c.fill()
        rgba(c, ORANGE, am); c.set_line_width(5)
        for k in range(3):
            ang = spin + k * 2.09; c.move_to(sx + 16 * math.cos(ang), sy + 16 * math.sin(ang)); c.line_to(sx + 46 * math.cos(ang), sy + 46 * math.sin(ang))
        c.stroke()
        rgba(c, MUTED, am); c.set_line_width(4); c.move_to(mx + 70, my); c.line_to(sx - 50, sy); c.stroke()
        drop = clamp((t - b[4]) / 4.0) * 95
        rgba(c, (1, 1, 1), 0.9 * am); c.set_line_width(2); c.move_to(sx + 50, sy); c.line_to(sx + 50, sy + 30 + drop); c.stroke()
        food_box(c, sx + 50, sy + 60 + drop, 54, am)
        # power wiring through relay contact
        w2 = [(bx + 140, by + 35), (PX + 940, by + 35), (PX + 940, PY + 200), (rx + 165, PY + 200), (rx + 165, ry + 100)]
        w3 = [(rx + 110, ry + 110), (rx + 110, my), (mx - 70, my)]
        polyline(c, w2, MUTED, am, 4); polyline(c, w3, MUTED, am, 4)
        if t > b[4] + 0.3:
            p = ((t - b[4]) * 0.7) % 1
            pulse_dot(c, w2 + w3[1:], p, GOLD)
    a6 = appear(t, b[5] + 0.5)
    if a6 > 0:
        chip(c, "Range = mobile coverage", PX + 700, PY + 540, 30, GREEN, a6, solid=True)

def house(c, x, y, s, a):
    rgba(c, (0.85, 0.80, 0.72), a); c.rectangle(x - s / 2, y - s * 0.6, s, s * 0.6); c.fill()
    rgba(c, (0.75, 0.30, 0.25), a); c.move_to(x - s * 0.62, y - s * 0.58); c.line_to(x, y - s); c.line_to(x + s * 0.62, y - s * 0.58); c.close_path(); c.fill()
    rgba(c, (0.35, 0.25, 0.18), a); c.rectangle(x - s * 0.1, y - s * 0.32, s * 0.2, s * 0.32); c.fill()
    rgba(c, (0.55, 0.8, 0.95), a); c.rectangle(x + s * 0.18, y - s * 0.45, s * 0.18, s * 0.15); c.fill()
    c.rectangle(x - s * 0.36, y - s * 0.45, s * 0.18, s * 0.15); c.fill()

def v_flow(c, t, sc):
    a = appear(t, 0.2)
    b = [beat(sc, i) for i in range(5)]
    # steps list
    steps = ["Pack & wrap with thread", "Fly to the customer, hover", "Call the phone → box lowers", "Press release → fly home"]
    for i, s in enumerate(steps):
        active = b[i + 1] <= t < (b[i + 2] if i + 2 < len(b) else 1e9)
        done = t >= (b[i + 2] if i + 2 < len(b) else 1e9)
        aa = appear(t, 0.4 + i * 0.25)
        y = PY + 40 + i * 150
        card(c, PX, y, 400, 128, aa, fill=ORANGE if active else (1, 1, 1), fa=0.14 if active else 0.04,
             border=0.5 if active else 0.1)
        rgba(c, ORANGE if (active or done) else MUTED, aa); c.arc(PX + 56, y + 64, 26, 0, 2 * math.pi); c.fill()
        text(c, str(i + 1), PX + 56, y + 75, 30, BG1, aa, True, "center")
        ls = wrap(c, s, 27, 290)
        for j, l in enumerate(ls): text(c, l, PX + 100, y + 58 + j * 34 - (len(ls) - 1) * 14, 27, TEXT if active else MUTED, aa)
    # sky panel
    sx, sy, sw, sh = PX + 430, PY + 40, 700, 580
    c.save(); rrect(c, sx, sy, sw, sh, 26); c.clip()
    g = cairo.LinearGradient(0, sy, 0, sy + sh); g.add_color_stop_rgb(0, 0.20, 0.45, 0.80); g.add_color_stop_rgb(1, 0.62, 0.82, 0.96)
    c.set_source(g); c.paint_with_alpha(a)
    for k in range(3):
        cxl = sx + ((t * 20 + k * 260) % (sw + 200)) - 100; cyl = sy + 90 + k * 60
        rgba(c, (1, 1, 1), 0.5 * a)
        for d in (-30, 0, 30): c.arc(cxl + d, cyl, 26 if d == 0 else 20, 0, 2 * math.pi); c.fill()
    rgba(c, (0.30, 0.62, 0.32), a); c.rectangle(sx, sy + sh - 70, sw, 70); c.fill()
    hx, hy = sx + 565, sy + sh - 70
    house(c, hx, hy, 170, a)
    gx = hx - 150  # drop spot in the yard
    # timeline: restaurant (left) -> pick up the parcel -> fly -> lower -> release -> fly home
    t1, t2, t3, t4 = b[1], b[2], b[3], b[4]
    ground = sy + sh - 70 - 34
    # restaurant (pick-up point)
    rx0 = sx + 120
    rgba(c, (0.93, 0.90, 0.85), a); c.rectangle(rx0 - 70, sy + sh - 70 - 110, 140, 110); c.fill()
    for k in range(7):
        rgba(c, ORANGE if k % 2 == 0 else (1, 1, 1), a); c.rectangle(rx0 - 78 + k * 22.3, sy + sh - 70 - 128, 22.3, 22); c.fill()
    rgba(c, (0.35, 0.25, 0.18), a); c.rectangle(rx0 - 18, sy + sh - 70 - 56, 36, 56); c.fill()
    text(c, "RESTAURANT", rx0, sy + sh - 70 - 140, 16, BG1, a, True, "center")
    bx = rx0 + 120                                   # parcel waits outside the door
    hover_y = sy + 150; hang = 46
    span = max(1.2, t3 - t2)
    tA, tB, tC = t2 + span * 0.35, t2 + span * 0.5, t3
    if t < t2:
        food_box(c, bx, ground, 70, a, ease((t - t1 - 0.3) / 2.5))
    else:
        if t < tA:
            q = ease((t - t2) / (tA - t2)); dx = (sx - 120) + (bx - sx + 120) * q; dy = sy + 40 + (hover_y - sy - 40) * q
            boxy = ground                                # still on the ground, line pays out to it
        elif t < tB:
            dx, dy = bx, hover_y; q = ease((t - tA) / (tB - tA)); boxy = ground + (dy + 50 + hang - ground) * q
        elif t < t4 + 1.6:
            q = ease((t - tB) / (tC - tB)) if t < tC else 1.0
            dx = bx + (gx - bx) * q; dy = hover_y; boxy = dy + 50 + hang
            if t >= t3:                                  # call -> winch lowers the parcel
                boxy += (ground - boxy) * ease((t - t3 - 0.5) / 2.5)
        else:
            q = ease((t - t4 - 1.6) / 2.5); dx = gx - q * 520; dy = hover_y - q * 240; boxy = None
        drone_icon(c, dx, dy, 170, a, t)
        top = dy + 50; released = t >= t4 + 0.6
        if not released:
            rgba(c, (1, 1, 1), 0.95 * a); c.set_line_width(2.5); c.move_to(dx, top); c.line_to(dx, boxy - 30); c.stroke()
            food_box(c, dx, boxy, 70, a)
        else:
            food_box(c, gx, ground, 70, a)
            rl = 1 - ease((t - t4 - 0.6) / 1.0)
            if rl > 0:
                rgba(c, (1, 1, 1), 0.95 * a); c.set_line_width(2.5); c.move_to(dx, top); c.line_to(dx, top + (ground - 30 - top) * rl); c.stroke()
            ck = clamp((t - t4 - 1.0) / 0.5)
            if ck > 0:
                rgba(c, (1, 1, 1), 0.9 * ck); c.arc(gx + 60, ground - 60, 30, 0, 2 * math.pi); c.fill()
                check(c, gx + 60, ground - 60, 34, (0.15, 0.6, 0.3), ck, ck)
        if t3 <= t < t4 + 0.6:
            for k in range(3):
                rr = 20 + ((t * 1.6 + k / 3) % 1) * 50
                rgba(c, GREEN, 1 - ((t * 1.6 + k / 3) % 1)); c.set_line_width(4); c.arc(dx + 70, dy - 30, rr, -2.4, -0.7); c.stroke()
    c.restore()
    rgba(c, (1, 1, 1), 0.14 * a); c.set_line_width(2); rrect(c, sx, sy, sw, sh, 26); c.stroke()

def v_results(c, t, sc):
    b = [beat(sc, i) for i in range(4)]
    aq = appear(t, 0.3)
    card(c, PX, PY, PW, 150, aq, fill=ORANGE, fa=0.08)
    text(c, "“People ordered just to watch the drone arrive.”", PX + 40, PY + 92, 38, TEXT, aq)
    for i, (label, val, col, bt) in enumerate([("Revenue", 2.7, ORANGE, b[2]), ("Delivery orders", 3.2, SKY, b[3])]):
        x = PX + i * 575; y = PY + 180
        aa = appear(t, b[1] + i * 0.4)
        card(c, x, y, 555, 450, aa)
        text(c, label, x + 40, y + 60, 34, TEXT, aa)
        text(c, "previous year → drone season", x + 40, y + 98, 22, MUTED, aa, False)
        base = y + 400; maxh = 230
        g = ease_out((t - bt) / 1.6)
        # before bar
        h0 = maxh / 3.2
        rgba(c, MUTED, 0.6 * aa); rrect(c, x + 60, base - h0, 120, h0, 12); c.fill()
        text(c, "1.0×", x + 120, base - h0 - 16, 30, MUTED, aa, True, "center")
        h1 = maxh * val / 3.2 * g
        rgba(c, col, aa); rrect(c, x + 230, base - max(h1, 2), 120, max(h1, 2), 12); c.fill()
        if g > 0:
            text(c, f"{1 + (val - 1) * g:.1f}×", x + 290, base - h1 - 16, 40, col, aa, True, "center")
        if g >= 1:
            big = back_out((t - bt - 1.6) / 0.5)
            text(c, ["+170%", "+220%"][i], x + 460, y + 200, 46, col, clamp(big), True, "center", "Inter Display")
            text(c, ["revenue", "orders"][i], x + 460, y + 236, 24, MUTED, clamp(big), False, "center")
        rgba(c, (1, 1, 1), 0.2 * aa); c.rectangle(x + 40, base, 475, 3); c.fill()

def v_lessons(c, t, sc):
    b = [beat(sc, i) for i in range(5)]
    items = [("Systems thinking", "Power · mechanics · electronics · customer experience", SKY),
             ("Engineering under constraints", "Reuse what you have instead of waiting for perfect tools", ORANGE),
             ("Measurable business impact", "2.7× revenue · 3.2× delivery orders", GREEN)]
    for i, (h, s, col) in enumerate(items):
        aa = appear(t, b[i + 1], 0.5)
        y = PY + i * 160 - (1 - aa) * 30
        card(c, PX, y, PW, 140, aa, fill=col, fa=0.06)
        rgba(c, col, aa); rrect(c, PX, y, 12, 140, 6); c.fill()
        text(c, f"0{i + 1}", PX + 50, y + 88, 54, col, aa, True, "left", "Inter Display")
        text(c, h, PX + 160, y + 62, 38, TEXT, aa)
        text(c, s, PX + 160, y + 104, 26, MUTED, aa, False)
    a4 = appear(t, b[4], 0.5)
    if a4 > 0:
        text(c, "If he built it today:", PX, PY + 545, 30, TEXT, a4)
        x = PX
        for i, s in enumerate(["ESP32 / MCU", "GPS waypoints", "Telemetry", "Proper drone permits"]):
            aa = appear(t, b[4] + 0.6 + i * 0.6)
            if aa > 0: x += chip(c, s, x, PY + 575, 28, [SKY, ORANGE, GOLD, GREEN][i], aa) + 14

def v_outro(c, t, sc):
    a = appear(t, 0.2)
    text(c, "SkyDrop", PX + 4, PY + 200, 140, TEXT, a, family="Inter Display")
    lead = "DIY drone delivery, created by "
    text(c, lead, PX + 10, PY + 272, 40, MUTED, a, False)
    font(c, 40, False); text(c, CREATOR, PX + 10 + c.text_extents(lead)[4], PY + 272, 40, TEXT, a)
    b = beat(sc, 1); aa = appear(t, b)
    font(c, 34, True); uw = c.text_extents(GH_URL)[4]
    cw = min(PW, uw + 150)                      # card always wider than the URL it holds
    card(c, PX, PY + 320, cw, 112, aa, fill=SKY, fa=0.08)
    rgba(c, TEXT, aa); c.arc(PX + 58, PY + 376, 28, 0, 2 * math.pi); c.fill()
    rgba(c, BG2, aa); c.arc(PX + 58, PY + 382, 13, 0, 2 * math.pi); c.fill(); c.arc(PX + 58, PY + 365, 8, 0, 2 * math.pi); c.fill()
    text(c, GH_URL, PX + 106, PY + 388, 34, TEXT, aa)
    x = PX
    for i, s in enumerate(["Build log", "Diagrams", "Photos", "EN | DE"]):
        a2 = appear(t, b + 1.0 + i * 0.4)
        if a2 > 0: x += chip(c, s, x, PY + 480, 30, [ORANGE, SKY, GOLD, GREEN][i], a2) + 14
    a3 = appear(t, beat(sc, 2))
    text(c, "Thanks for watching!", PX + 4, PY + 660, 64, ORANGE, a3, True, "left", "Inter Display")

VIS = dict(intro=v_intro, problem=v_problem, idea=v_idea, dropkit=v_dropkit, battery=v_battery,
           challenge=v_challenge, hack=v_hack, flow=v_flow, results=v_results, lessons=v_lessons, outro=v_outro)

# ---------------------------------------------------------------- frame
def envelope(sid, n):
    a, sr = sf.read(f"{VID}/audio/{sid}.wav")
    hop = sr / FPS; env = np.zeros(n)
    for i in range(n):
        seg = a[int(i * hop):int((i + 1) * hop)]
        env[i] = np.sqrt(np.mean(seg ** 2)) if len(seg) else 0
    env = env / (np.percentile(env, 95) + 1e-6)
    env = np.clip(env, 0, 1.2)
    out = np.zeros(n); v = 0
    for i in range(n): v = v + (env[i] - v) * (0.6 if env[i] > v else 0.3); out[i] = min(1, v)
    return out

MAX_CUE = 78   # characters per on-screen cue (two comfortable lines)

def cue_chunks(sub):
    """Split one narrated sentence into readable cues; time shared by character count."""
    txt = sub["text"]
    for k, v in SUB_FIX.items(): txt = txt.replace(k, v)
    if len(txt) <= MAX_CUE: return [(sub["start"], sub["end"], txt)]
    n_parts = math.ceil(len(txt) / MAX_CUE); parts = []; rest = txt
    while len(parts) < n_parts - 1:
        target = len(rest) / (n_parts - len(parts)); best = None
        for i, ch in enumerate(rest):
            if ch != " ": continue
            prev = rest[:i].rstrip()
            if len(prev) > MAX_CUE or len(rest) - i > MAX_CUE * (n_parts - len(parts) - 1) + 8 and False: continue
            nxt = rest[i + 1:].split(" ", 1)[0].lower()
            bonus = 34 if prev.endswith((".", "!", "?", ":")) else 22 if prev.endswith(",") else 0
            if bonus and len(prev) < target * 0.6: bonus = 0
            if not bonus and nxt in ("and", "when", "with", "that", "but", "so", "instead", "using", "or"): bonus = 12
            score = abs(i - target) - bonus
            if best is None or score < best[0]: best = (score, i)
        i = best[1]; parts.append(rest[:i].strip()); rest = rest[i:].strip()
    parts.append(rest)
    total = sum(len(p) for p in parts); t0 = sub["start"]; dur = sub["end"] - sub["start"]; out = []
    for p in parts:
        t1 = t0 + dur * len(p) / total; out.append((t0, t1, p)); t0 = t1
    return out

def subtitle_at(sc, t):
    for s in sc["subs"]:
        if s["start"] - 0.05 <= t <= s["end"] + 0.25:
            chunks = cue_chunks(s)
            for (a, b, p) in chunks:
                if t < b or p is chunks[-1][2]: return p
    return None

def draw_subtitle(c, s, cx, maxw=1080):
    lines = wrap(c, s, 38, maxw, True)
    lh = 50; h = len(lines) * lh + 30
    font(c, 38, True); w = max(c.text_extents(l)[4] for l in lines) + 56
    y0 = 1040 - h
    rgba(c, (0.02, 0.03, 0.07), 0.78); rrect(c, cx - w / 2, y0, w, h, 18); c.fill()
    for i, l in enumerate(lines):
        text(c, l, cx, y0 + 52 + i * lh, 38, (1, 1, 1), 1, True, "center")

def gesture_for(sid, t, sc):
    if sid == "intro": return (appear(t, 0.0, 0.5) * (1 - appear(t, 2.0, 0.5)), True)
    if sid == "idea":
        b = beat(sc, 1); return (appear(t, b - 0.3, 0.4) * (1 - appear(t, b + 2.6, 0.5)), False)
    if sid == "lessons":
        b = beat(sc, 0); return (appear(t, b, 0.4) * (1 - appear(t, b + 2.4, 0.5)), False)
    if sid == "outro":
        b = beat(sc, 2); return (appear(t, b - 0.2, 0.4), True)
    return (0.0, False)

class Renderer:
    def __init__(self):
        self.bg = make_bg()
        self.total = sum(s["dur"] for s in TIMING)
        self.offsets = {}; o = 0
        for s in TIMING: self.offsets[s["id"]] = o; o += s["dur"]
        self.buf = np.empty((H, W, 4), np.uint8)
        self.surf = cairo.ImageSurface.create_for_data(memoryview(self.buf.reshape(-1)), cairo.FORMAT_ARGB32, W, H, W * 4)

    def frame(self, sc, i, env):
        t = i / FPS; sid = sc["id"]
        np.copyto(self.buf, self.bg)
        c = cairo.Context(self.surf)
        # header
        text(c, "SkyDrop", 60, 74, 34, TEXT, 1, True, "left", "Inter Display")
        text(c, "·  DIY drone delivery", 210, 74, 26, MUTED, 1, False)
        idx = [s["id"] for s in TIMING].index(sid)
        text(c, f"{idx + 1:02d} / {len(TIMING):02d}   {CHAPTERS[sid].upper()}", 1860, 74, 24, ORANGE, 1, True, "right")
        # scene fade-in for panel
        c.push_group()
        VIS[sc["visual"]](c, t, sc)
        c.pop_group_to_source()
        last = idx == len(TIMING) - 1            # the film ends on the credit and the link instead of fading them out
        c.paint_with_alpha(ease(t / 0.35) * (1 if last else 1 - ease((t - sc["dur"] + 0.25) / 0.25)))
        # Jarvis
        blink_cycle = (t + idx * 1.3) % 3.7
        blink = max(0, 1 - abs(blink_cycle - 0.1) / 0.1) if blink_cycle < 0.2 else 0
        g, wave = gesture_for(sid, t, sc)
        mouth = env[min(i, len(env) - 1)]
        draw_jarvis(c, 380, 640, 1.0, t + idx * 10, mouth, blink, g, wave)
        # subtitle
        s = subtitle_at(sc, t)
        if s: draw_subtitle(c, s, 1285 if True else 960)
        # progress bar
        gt = (self.offsets[sid] + t) / self.total
        rgba(c, (1, 1, 1), 0.08); c.rectangle(0, H - 6, W, 6); c.fill()
        rgba(c, ORANGE); c.rectangle(0, H - 6, W * gt, 6); c.fill()
        self.surf.flush()
        return self.buf

    def render_scene(self, sc):
        n = int(round(sc["dur"] * FPS)); env = envelope(sc["id"], n)
        tmp = f"{VID}/scenes/{sc['id']}.tmp.mp4"; out = f"{VID}/scenes/{sc['id']}.mp4"
        os.makedirs(f"{VID}/scenes", exist_ok=True)
        p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                              "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
                              "-pix_fmt", "yuv420p", "-r", str(FPS), tmp], stdin=subprocess.PIPE)
        rgb = np.empty((H, W, 3), np.uint8)
        for i in range(n):
            buf = self.frame(sc, i, env)
            cv2.cvtColor(buf, cv2.COLOR_BGRA2RGB, dst=rgb)
            p.stdin.write(rgb.tobytes())
        p.stdin.close()
        if p.wait() == 0: os.replace(tmp, out)
        print("done", sc["id"], n, flush=True)

if __name__ == "__main__":
    R = Renderer(); mode = sys.argv[1]
    if mode == "still":
        sc = next(s for s in TIMING if s["id"] == sys.argv[2]); t = float(sys.argv[3])
        n = int(sc["dur"] * FPS); env = envelope(sc["id"], n)
        buf = R.frame(sc, int(t * FPS), env)
        cv2.imwrite(sys.argv[4], cv2.cvtColor(buf, cv2.COLOR_BGRA2BGR))
    elif mode == "scene":
        for sid in sys.argv[2:]: R.render_scene(next(s for s in TIMING if s["id"] == sid))
    elif mode == "all":
        for sc in TIMING: R.render_scene(sc)
