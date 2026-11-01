import os
import subprocess
import json
from PIL import Image

FRONTEND_DIR = r"C:\Users\User\WebstormProjects\gamerbase\frontend"
PUBLIC_DIR = os.path.join(FRONTEND_DIR, "public")
ASSETS_DIR = os.path.join(PUBLIC_DIR, "assets")
LOGO_DIR = os.path.join(PUBLIC_DIR, "logo")
APP_DIR = os.path.join(FRONTEND_DIR, "app")
os.makedirs(ASSETS_DIR, exist_ok=True)
os.makedirs(LOGO_DIR, exist_ok=True)

# 512x512 Master GamerBase Brand Icon SVG
# Features:
# - Dark obsidian squircle base with Apple/Google standard 112px border radius
# - Multi-stop Cyberpunk Neon perimeter border (#00F0FF -> #6366F1 -> #A855F7)
# - Official GamerBase controller glyph (from GamerBaseIconSolid) with D-pad & action button cutouts
# - Glow filter & ambient light bloom for premium depth
SVG_512 = """<svg width="512" height="512" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Background Radial Glow -->
    <radialGradient id="bg-glow" cx="50%" cy="40%" r="70%">
      <stop offset="0%" stop-color="#111827" />
      <stop offset="65%" stop-color="#080C14" />
      <stop offset="100%" stop-color="#030712" />
    </radialGradient>

    <!-- Outer Cyber Border Gradient -->
    <linearGradient id="border-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#00F0FF" stop-opacity="0.9" />
      <stop offset="50%" stop-color="#6366F1" stop-opacity="0.7" />
      <stop offset="100%" stop-color="#A855F7" stop-opacity="0.9" />
    </linearGradient>

    <!-- Emblem Neon Electric Gradient -->
    <linearGradient id="emblem-grad" x1="15%" y1="10%" x2="85%" y2="90%">
      <stop offset="0%" stop-color="#00F0FF" />
      <stop offset="35%" stop-color="#38BDF8" />
      <stop offset="70%" stop-color="#818CF8" />
      <stop offset="100%" stop-color="#C084FC" />
    </linearGradient>

    <!-- Ambient Glow Filter -->
    <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="16" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>

  <!-- Squircle Base Canvas (Apple / Google standard 112px radius on 512px) -->
  <rect x="16" y="16" width="480" height="480" rx="112" fill="url(#bg-glow)" />
  <rect x="16" y="16" width="480" height="480" rx="112" stroke="url(#border-grad)" stroke-width="8" fill="none" />

  <!-- Inner Cyber Tech Accent Ring (Subtle) -->
  <rect x="36" y="36" width="440" height="440" rx="96" stroke="#1F2937" stroke-width="2" stroke-dasharray="8 8" fill="none" opacity="0.4" />

  <!-- Center Ambient Light Burst behind Controller -->
  <circle cx="256" cy="256" r="140" fill="#00F0FF" opacity="0.08" filter="url(#neon-glow)" />
  <circle cx="256" cy="256" r="80" fill="#8B5CF6" opacity="0.12" filter="url(#neon-glow)" />

  <!-- GamerBase Controller Emblem:
       viewBox 0 0 24 24, bounds X ~1..23 (width 22), Y ~6..21.6 (height ~15.6, center ~13.8)
       Scale 16.5 -> 24 * 16.5 = 396px. Center X = 256 - 12*16.5 = 58. Center Y = 256 - 13.8*16.5 = 28.3
  -->
  <g transform="translate(58, 28) scale(16.5)">
    <!-- Controller Glow Shadow -->
    <path
      fill-rule="evenodd"
      clip-rule="evenodd"
      d="M6.5 6C3.462 6 1 8.462 1 11.5c0 2.766 2.04 5.056 4.717 5.437l1.79 3.58A2 2 0 0 0 9.297 21.6h.406a2 2 0 0 0 1.789-1.106L12 19.45l.508 1.044A2 2 0 0 0 14.297 21.6h.406a2 2 0 0 0 1.79-1.083l1.79-3.58C20.96 16.556 23 14.266 23 11.5 23 8.462 20.538 6 17.5 6H6.5zM8 10a1 1 0 0 0-1 1v.5H5.5a1 1 0 1 0 0 2H7v.5a1 1 0 1 0 2 0v-.5h1.5a1 1 0 1 0 0-2H9V11a1 1 0 0 0-1-1zm8.5 1.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5zm2-2a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5z"
      fill="#00F0FF"
      opacity="0.25"
      transform="translate(0, 0.4)"
    />
    <!-- Crisp Foreground Controller -->
    <path
      fill-rule="evenodd"
      clip-rule="evenodd"
      d="M6.5 6C3.462 6 1 8.462 1 11.5c0 2.766 2.04 5.056 4.717 5.437l1.79 3.58A2 2 0 0 0 9.297 21.6h.406a2 2 0 0 0 1.789-1.106L12 19.45l.508 1.044A2 2 0 0 0 14.297 21.6h.406a2 2 0 0 0 1.79-1.083l1.79-3.58C20.96 16.556 23 14.266 23 11.5 23 8.462 20.538 6 17.5 6H6.5zM8 10a1 1 0 0 0-1 1v.5H5.5a1 1 0 1 0 0 2H7v.5a1 1 0 1 0 2 0v-.5h1.5a1 1 0 1 0 0-2H9V11a1 1 0 0 0-1-1zm8.5 1.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5zm2-2a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5z"
      fill="url(#emblem-grad)"
    />
  </g>
</svg>
"""

# Favicon SVG (Scalable vector, viewBox 0 0 512 512, works seamlessly from 16px to 512px)
SVG_FAVICON = SVG_512

# Full Logo with Brand Icon Badge and Typography
SVG_LOGO_FULL = """<svg width="320" height="80" viewBox="0 0 320 80" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gb_logo_grad" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#00F0FF" />
      <stop offset="50%" stop-color="#6366F1" />
      <stop offset="100%" stop-color="#A855F7" />
    </linearGradient>
    <radialGradient id="gb_logo_bg" cx="50%" cy="40%" r="70%">
      <stop offset="0%" stop-color="#111827" />
      <stop offset="100%" stop-color="#030712" />
    </radialGradient>
  </defs>

  <!-- Cyber Badge Icon (64x64) -->
  <rect x="8" y="8" width="64" height="64" rx="16" fill="url(#gb_logo_bg)" stroke="url(#gb_logo_grad)" stroke-width="2.5" />

  <!-- Brand Controller Glyph inside Badge: scale 2.2, translate (14, 11) -->
  <g transform="translate(13.6, 11.6) scale(2.2)">
    <path
      fill-rule="evenodd"
      clip-rule="evenodd"
      d="M6.5 6C3.462 6 1 8.462 1 11.5c0 2.766 2.04 5.056 4.717 5.437l1.79 3.58A2 2 0 0 0 9.297 21.6h.406a2 2 0 0 0 1.789-1.106L12 19.45l.508 1.044A2 2 0 0 0 14.297 21.6h.406a2 2 0 0 0 1.79-1.083l1.79-3.58C20.96 16.556 23 14.266 23 11.5 23 8.462 20.538 6 17.5 6H6.5zM8 10a1 1 0 0 0-1 1v.5H5.5a1 1 0 1 0 0 2H7v.5a1 1 0 1 0 2 0v-.5h1.5a1 1 0 1 0 0-2H9V11a1 1 0 0 0-1-1zm8.5 1.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5zm2-2a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5z"
      fill="url(#gb_logo_grad)"
    />
  </g>

  <!-- Typography -->
  <text x="88" y="52" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" font-weight="900" font-size="32" letter-spacing="-1" fill="#FFFFFF">
    Gamer<tspan fill="#00F0FF">Base</tspan>
  </text>
</svg>
"""

# Save SVG files
for target in [
    os.path.join(PUBLIC_DIR, "favicon.svg"),
    os.path.join(PUBLIC_DIR, "icon-512.svg"),
    os.path.join(LOGO_DIR, "logo-single.svg"),
    os.path.join(APP_DIR, "icon.svg"),
]:
    with open(target, "w", encoding="utf-8") as f:
        f.write(SVG_FAVICON.strip())

with open(os.path.join(LOGO_DIR, "logo-full.svg"), "w", encoding="utf-8") as f:
    f.write(SVG_LOGO_FULL.strip())

# Save site.webmanifest
webmanifest_data = {
    "name": "GamerBase - Gaming Intelligence & Hardware Compatibility Platform",
    "short_name": "GamerBase",
    "description": "All-in-one gaming intelligence: IMDb-style Game Database, Can I Run It compatibility engine, crowdsourced telemetry benchmarks, and gamer community discussions.",
    "start_url": "/",
    "display": "standalone",
    "background_color": "#030712",
    "theme_color": "#00F0FF",
    "orientation": "any",
    "icons": [
        {
            "src": "/icon-192.png",
            "sizes": "192x192",
            "type": "image/png",
            "purpose": "maskable"
        },
        {
            "src": "/icon-512.png",
            "sizes": "512x512",
            "type": "image/png",
            "purpose": "any"
        },
        {
            "src": "/favicon.svg",
            "sizes": "any",
            "type": "image/svg+xml",
            "purpose": "any"
        }
    ],
    "categories": ["games", "entertainment", "utilities"]
}

with open(os.path.join(PUBLIC_DIR, "site.webmanifest"), "w", encoding="utf-8") as f:
    json.dump(webmanifest_data, f, indent=2)

print("Saved SVG and site.webmanifest")

# Create an HTML wrapper to render via Chrome Headless at 512x512
html_wrapper_path = os.path.join(PUBLIC_DIR, "_render_icon.html")
html_content = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  html, body {{
    margin: 0;
    padding: 0;
    width: 512px;
    height: 512px;
    overflow: hidden;
    background: transparent;
  }}
  svg {{
    display: block;
    width: 512px;
    height: 512px;
  }}
</style>
</head>
<body>
{SVG_512.strip()}
</body>
</html>
"""
with open(html_wrapper_path, "w", encoding="utf-8") as f:
    f.write(html_content)

chrome_paths = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
]
chrome_bin = next((p for p in chrome_paths if os.path.exists(p)), None)

if chrome_bin:
    raw_512_png = os.path.join(PUBLIC_DIR, "icon-512.png")
    cmd = [
        chrome_bin,
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--window-size=512,512",
        f"--screenshot={raw_512_png}",
        f"file:///{html_wrapper_path.replace(os.sep, '/')}"
    ]
    subprocess.run(cmd, check=True)

    if os.path.exists(raw_512_png):
        img512 = Image.open(raw_512_png)
        img512 = img512.resize((512, 512), Image.Resampling.LANCZOS)
        img512.save(raw_512_png, "PNG")

        # 192x192
        img192 = img512.resize((192, 192), Image.Resampling.LANCZOS)
        img192.save(os.path.join(PUBLIC_DIR, "icon-192.png"), "PNG")

        # 180x180 (Apple touch icon)
        img180 = img512.resize((180, 180), Image.Resampling.LANCZOS)
        img180.save(os.path.join(PUBLIC_DIR, "apple-touch-icon.png"), "PNG")

        # Logo single png & full png
        img512.save(os.path.join(LOGO_DIR, "logo-single.png"), "PNG")

        # Assets gamerbase-app-icon.jpg & gamerbase-favicon.jpg
        rgb512 = img512.convert("RGB")
        rgb512.save(os.path.join(ASSETS_DIR, "gamerbase-app-icon.jpg"), "JPEG", quality=95)
        rgb192 = img192.convert("RGB")
        rgb192.save(os.path.join(ASSETS_DIR, "gamerbase-favicon.jpg"), "JPEG", quality=95)

        # Multi-resolution favicon.ico (16, 32, 48) - 48 is crucial for Google Favicon bot!
        ico_sizes = [(16, 16), (32, 32), (48, 48)]
        ico_images = [img512.resize(sz, Image.Resampling.LANCZOS) for sz in ico_sizes]
        favicon_ico_path = os.path.join(PUBLIC_DIR, "favicon.ico")
        ico_images[0].save(
            favicon_ico_path,
            format="ICO",
            sizes=ico_sizes,
            append_images=ico_images[1:]
        )
        print(f"Generated multi-resolution favicon.ico: {favicon_ico_path}")

    if os.path.exists(html_wrapper_path):
        os.remove(html_wrapper_path)

print("Brand icon suite generated successfully!")
