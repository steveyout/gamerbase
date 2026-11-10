import os
import subprocess
from PIL import Image

MOBILE_DIR = r"C:\Users\User\WebstormProjects\gamerbase\mobile"
ASSETS_DIR = os.path.join(MOBILE_DIR, "assets", "images")
os.makedirs(ASSETS_DIR, exist_ok=True)

# 1024x1024 Master App Launcher Icon SVG
SVG_ICON_1024 = """<svg width="1024" height="1024" viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="bg-glow" cx="50%" cy="40%" r="70%">
      <stop offset="0%" stop-color="#111827" />
      <stop offset="65%" stop-color="#080C14" />
      <stop offset="100%" stop-color="#030712" />
    </radialGradient>

    <linearGradient id="border-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#00F0FF" stop-opacity="0.95" />
      <stop offset="50%" stop-color="#6366F1" stop-opacity="0.8" />
      <stop offset="100%" stop-color="#A855F7" stop-opacity="0.95" />
    </linearGradient>

    <linearGradient id="emblem-grad" x1="15%" y1="10%" x2="85%" y2="90%">
      <stop offset="0%" stop-color="#00F0FF" />
      <stop offset="35%" stop-color="#38BDF8" />
      <stop offset="70%" stop-color="#818CF8" />
      <stop offset="100%" stop-color="#C084FC" />
    </linearGradient>

    <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="32" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>

  <!-- Background Base Canvas -->
  <rect width="1024" height="1024" fill="#090D16" />

  <!-- Squircle Brand Tile -->
  <rect x="32" y="32" width="960" height="960" rx="224" fill="url(#bg-glow)" />
  <rect x="32" y="32" width="960" height="960" rx="224" stroke="url(#border-grad)" stroke-width="16" fill="none" />

  <!-- Inner Cyber Tech Accent Ring -->
  <rect x="72" y="72" width="880" height="880" rx="192" stroke="#1F2937" stroke-width="4" stroke-dasharray="16 16" fill="none" opacity="0.45" />

  <!-- Center Ambient Light Burst -->
  <circle cx="512" cy="512" r="280" fill="#00F0FF" opacity="0.1" filter="url(#neon-glow)" />
  <circle cx="512" cy="512" r="160" fill="#8B5CF6" opacity="0.15" filter="url(#neon-glow)" />

  <!-- GamerBase Controller Glyph (scale 33.0, center translate 116, 56) -->
  <g transform="translate(116, 56) scale(33.0)">
    <!-- Controller Glow Shadow -->
    <path
      fill-rule="evenodd"
      clip-rule="evenodd"
      d="M6.5 6C3.462 6 1 8.462 1 11.5c0 2.766 2.04 5.056 4.717 5.437l1.79 3.58A2 2 0 0 0 9.297 21.6h.406a2 2 0 0 0 1.789-1.106L12 19.45l.508 1.044A2 2 0 0 0 14.297 21.6h.406a2 2 0 0 0 1.79-1.083l1.79-3.58C20.96 16.556 23 14.266 23 11.5 23 8.462 20.538 6 17.5 6H6.5zM8 10a1 1 0 0 0-1 1v.5H5.5a1 1 0 1 0 0 2H7v.5a1 1 0 1 0 2 0v-.5h1.5a1 1 0 1 0 0-2H9V11a1 1 0 0 0-1-1zm8.5 1.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5zm2-2a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5z"
      fill="#00F0FF"
      opacity="0.3"
      transform="translate(0, 0.6)"
    />
    <!-- Crisp Foreground Controller -->
    <path
      fill-rule="evenodd"
      clip-rule="evenodd"
      d="M6.5 6C3.462 6 1 8.462 1 11.5c0 2.766 2.04 5.056 4.717 5.437l1.79 3.58A2 2 0 0 0 9.297 21.6h.406a2 2 0 0 0 1.789-1.106L12 19.45l.508 1.044A2 2 0 0 0 14.297 21.6h.406a2 2 0 0 0 1.79-1.083l1.79-3.58C20.96 16.556 23 14.266 23 11.5 23 8.462 20.538 6 17.5 6H6.5zM8 10a1 1 0 0 0-1 1v.5H5.5a1 1 0 1 0 0 2H7v.5a1 1 0 1 0 2 0v-.5h1.5a1 1 0 1 0 0-2H9V11a1 1 0 0 0-1-1zm8.5 1.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5zm2-2a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5z"
      fill="url(#emblem-grad)"
    />
  </g>
</svg>"""

# 1024x1024 Splash Screen Icon SVG with Full Brand Lockup
SVG_SPLASH_1024 = """<svg width="1024" height="1024" viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="splash-bg" cx="50%" cy="42%" r="60%">
      <stop offset="0%" stop-color="#111827" stop-opacity="0.9" />
      <stop offset="60%" stop-color="#080C14" stop-opacity="0.95" />
      <stop offset="100%" stop-color="#030712" />
    </radialGradient>

    <linearGradient id="splash-border" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#00F0FF" />
      <stop offset="50%" stop-color="#6366F1" />
      <stop offset="100%" stop-color="#A855F7" />
    </linearGradient>

    <linearGradient id="splash-emblem" x1="15%" y1="10%" x2="85%" y2="90%">
      <stop offset="0%" stop-color="#00F0FF" />
      <stop offset="35%" stop-color="#38BDF8" />
      <stop offset="70%" stop-color="#818CF8" />
      <stop offset="100%" stop-color="#C084FC" />
    </linearGradient>

    <filter id="splash-glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="24" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>

  <!-- Transparent or Dark background canvas -->
  <rect width="1024" height="1024" fill="#090D16" />

  <!-- Ambient Backdrop Halo behind emblem -->
  <circle cx="512" cy="380" r="260" fill="#00F0FF" opacity="0.08" filter="url(#splash-glow)" />
  <circle cx="512" cy="380" r="150" fill="#8B5CF6" opacity="0.12" filter="url(#splash-glow)" />

  <!-- Glowing Emblem Badge (360x360 at center X=512, Y=380) -->
  <rect x="332" y="200" width="360" height="360" rx="84" fill="url(#splash-bg)" stroke="url(#splash-border)" stroke-width="7" />
  <rect x="348" y="216" width="328" height="328" rx="72" stroke="#1F2937" stroke-width="2" stroke-dasharray="8 8" fill="none" opacity="0.5" />

  <!-- Controller Glyph inside Badge (Scale 12.5, translate X=362, Y=208) -->
  <g transform="translate(362, 208) scale(12.5)">
    <path
      fill-rule="evenodd"
      clip-rule="evenodd"
      d="M6.5 6C3.462 6 1 8.462 1 11.5c0 2.766 2.04 5.056 4.717 5.437l1.79 3.58A2 2 0 0 0 9.297 21.6h.406a2 2 0 0 0 1.789-1.106L12 19.45l.508 1.044A2 2 0 0 0 14.297 21.6h.406a2 2 0 0 0 1.79-1.083l1.79-3.58C20.96 16.556 23 14.266 23 11.5 23 8.462 20.538 6 17.5 6H6.5zM8 10a1 1 0 0 0-1 1v.5H5.5a1 1 0 1 0 0 2H7v.5a1 1 0 1 0 2 0v-.5h1.5a1 1 0 1 0 0-2H9V11a1 1 0 0 0-1-1zm8.5 1.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5zm2-2a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5z"
      fill="#00F0FF"
      opacity="0.3"
      transform="translate(0, 0.4)"
    />
    <path
      fill-rule="evenodd"
      clip-rule="evenodd"
      d="M6.5 6C3.462 6 1 8.462 1 11.5c0 2.766 2.04 5.056 4.717 5.437l1.79 3.58A2 2 0 0 0 9.297 21.6h.406a2 2 0 0 0 1.789-1.106L12 19.45l.508 1.044A2 2 0 0 0 14.297 21.6h.406a2 2 0 0 0 1.79-1.083l1.79-3.58C20.96 16.556 23 14.266 23 11.5 23 8.462 20.538 6 17.5 6H6.5zM8 10a1 1 0 0 0-1 1v.5H5.5a1 1 0 1 0 0 2H7v.5a1 1 0 1 0 2 0v-.5h1.5a1 1 0 1 0 0-2H9V11a1 1 0 0 0-1-1zm8.5 1.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5zm2-2a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5z"
      fill="url(#splash-emblem)"
    />
  </g>

  <!-- GamerBase Bold Brand Name -->
  <text x="512" y="660" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" font-weight="900" font-size="82" letter-spacing="-2">
    <tspan fill="#FFFFFF">Gamer</tspan><tspan fill="#00F0FF">Base</tspan>
  </text>

  <!-- Tagline Pill Badge -->
  <rect x="292" y="700" width="440" height="42" rx="21" fill="rgba(0, 230, 118, 0.08)" stroke="rgba(0, 230, 118, 0.35)" stroke-width="1.5" />
  <text x="512" y="727" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" font-weight="800" font-size="16" letter-spacing="3" fill="#00E676">
    GAMING INTELLIGENCE &amp; RIGS
  </text>
</svg>"""

# Android Adaptive Icon Foreground (Safe Zone centered, transparent canvas)
SVG_ANDROID_FG = """<svg width="1024" height="1024" viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="emblem-grad" x1="15%" y1="10%" x2="85%" y2="90%">
      <stop offset="0%" stop-color="#00F0FF" />
      <stop offset="35%" stop-color="#38BDF8" />
      <stop offset="70%" stop-color="#818CF8" />
      <stop offset="100%" stop-color="#C084FC" />
    </linearGradient>
    <filter id="fg-glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="24" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>

  <!-- Ambient Glow in Safe Center (safe zone is center 66%) -->
  <circle cx="512" cy="512" r="220" fill="#00F0FF" opacity="0.14" filter="url(#fg-glow)" />

  <!-- Controller Glyph inside Safe Zone (Scale 21.0, Center translate 260, 222) -->
  <g transform="translate(260, 222) scale(21.0)">
    <path
      fill-rule="evenodd"
      clip-rule="evenodd"
      d="M6.5 6C3.462 6 1 8.462 1 11.5c0 2.766 2.04 5.056 4.717 5.437l1.79 3.58A2 2 0 0 0 9.297 21.6h.406a2 2 0 0 0 1.789-1.106L12 19.45l.508 1.044A2 2 0 0 0 14.297 21.6h.406a2 2 0 0 0 1.79-1.083l1.79-3.58C20.96 16.556 23 14.266 23 11.5 23 8.462 20.538 6 17.5 6H6.5zM8 10a1 1 0 0 0-1 1v.5H5.5a1 1 0 1 0 0 2H7v.5a1 1 0 1 0 2 0v-.5h1.5a1 1 0 1 0 0-2H9V11a1 1 0 0 0-1-1zm8.5 1.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5zm2-2a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5z"
      fill="#00F0FF"
      opacity="0.3"
      transform="translate(0, 0.4)"
    />
    <path
      fill-rule="evenodd"
      clip-rule="evenodd"
      d="M6.5 6C3.462 6 1 8.462 1 11.5c0 2.766 2.04 5.056 4.717 5.437l1.79 3.58A2 2 0 0 0 9.297 21.6h.406a2 2 0 0 0 1.789-1.106L12 19.45l.508 1.044A2 2 0 0 0 14.297 21.6h.406a2 2 0 0 0 1.79-1.083l1.79-3.58C20.96 16.556 23 14.266 23 11.5 23 8.462 20.538 6 17.5 6H6.5zM8 10a1 1 0 0 0-1 1v.5H5.5a1 1 0 1 0 0 2H7v.5a1 1 0 1 0 2 0v-.5h1.5a1 1 0 1 0 0-2H9V11a1 1 0 0 0-1-1zm8.5 1.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5zm2-2a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5z"
      fill="url(#emblem-grad)"
    />
  </g>
</svg>"""

# Android Adaptive Icon Background (Solid cyber gradient tile)
SVG_ANDROID_BG = """<svg width="1024" height="1024" viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="ad-bg" cx="50%" cy="40%" r="70%">
      <stop offset="0%" stop-color="#141E33" />
      <stop offset="55%" stop-color="#090D16" />
      <stop offset="100%" stop-color="#030712" />
    </radialGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#ad-bg)" />
  <circle cx="512" cy="512" r="380" stroke="#1F2937" stroke-width="2" stroke-dasharray="12 12" opacity="0.3" fill="none" />
</svg>"""

# Android Themed Monochrome Icon (White glyph on transparent canvas)
SVG_ANDROID_MONO = """<svg width="432" height="432" viewBox="0 0 432 432" fill="none" xmlns="http://www.w3.org/2000/svg">
  <g transform="translate(109, 93) scale(9.0)">
    <path
      fill-rule="evenodd"
      clip-rule="evenodd"
      d="M6.5 6C3.462 6 1 8.462 1 11.5c0 2.766 2.04 5.056 4.717 5.437l1.79 3.58A2 2 0 0 0 9.297 21.6h.406a2 2 0 0 0 1.789-1.106L12 19.45l.508 1.044A2 2 0 0 0 14.297 21.6h.406a2 2 0 0 0 1.79-1.083l1.79-3.58C20.96 16.556 23 14.266 23 11.5 23 8.462 20.538 6 17.5 6H6.5zM8 10a1 1 0 0 0-1 1v.5H5.5a1 1 0 1 0 0 2H7v.5a1 1 0 1 0 2 0v-.5h1.5a1 1 0 1 0 0-2H9V11a1 1 0 0 0-1-1zm8.5 1.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5zm2-2a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5z"
      fill="#FFFFFF"
    />
  </g>
</svg>"""

chrome_paths = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
]
chrome_bin = next((p for p in chrome_paths if os.path.exists(p)), None)
print(f"Using browser renderer: {chrome_bin}")

tasks = [
    ("icon.png", SVG_ICON_1024, 1024, 1024),
    ("splash-icon.png", SVG_SPLASH_1024, 1024, 1024),
    ("android-icon-foreground.png", SVG_ANDROID_FG, 1024, 512),
    ("android-icon-background.png", SVG_ANDROID_BG, 1024, 512),
    ("android-icon-monochrome.png", SVG_ANDROID_MONO, 432, 432),
]

for filename, svg_content, render_size, final_size in tasks:
    html_temp = os.path.join(ASSETS_DIR, f"_temp_{filename}.html")
    png_temp = os.path.join(ASSETS_DIR, f"_temp_{filename}.png")
    final_path = os.path.join(ASSETS_DIR, filename)

    html = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  html, body {{
    margin: 0; padding: 0;
    width: {render_size}px; height: {render_size}px;
    overflow: hidden;
    background: transparent;
  }}
  svg {{ display: block; width: {render_size}px; height: {render_size}px; }}
</style>
</head>
<body>
{svg_content.strip()}
</body>
</html>"""
    with open(html_temp, "w", encoding="utf-8") as f:
        f.write(html)

    cmd = [
        chrome_bin,
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        f"--window-size={render_size},{render_size}",
        f"--screenshot={png_temp}",
        f"file:///{html_temp.replace(os.sep, '/')}"
    ]
    subprocess.run(cmd, check=True)

    if os.path.exists(png_temp):
        img = Image.open(png_temp)
        if render_size != final_size:
            img = img.resize((final_size, final_size), Image.Resampling.LANCZOS)
        img.save(final_path, "PNG")
        print(f"Generated {filename} ({final_size}x{final_size}) -> {final_path}")
        os.remove(png_temp)
    if os.path.exists(html_temp):
        os.remove(html_temp)

# Also generate 48x48 favicon.png from icon.png
icon_img = Image.open(os.path.join(ASSETS_DIR, "icon.png"))
fav = icon_img.resize((48, 48), Image.Resampling.LANCZOS)
fav.save(os.path.join(ASSETS_DIR, "favicon.png"), "PNG")
print("Generated favicon.png (48x48)")

print("Mobile icon suite successfully generated!")
