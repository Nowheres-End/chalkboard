# /// script
# dependencies = ["Pillow>=11,<13", "vtracer==1.0.0", "fonttools>=4.55,<5"]
# ///
"""Trace chalkboard artwork into self-contained SVG paths."""
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
from pathlib import Path
from xml.etree import ElementTree as ET

from fontTools.pens.boundsPen import BoundsPen
from fontTools.svgLib.path import parse_path

from PIL import Image
from vtracer import Config

ASSETS = Path(__file__).resolve().parents[1] / "assets"
ILLUSTRATIONS = (
    "chloris-drawn.webp", "boheme-drawn.webp", "crimson-drawn.webp", "detour-drawn.webp",
    "tasting-chalk.webp", "green-hour-chalk.webp", "louche-chalk.webp", "wormwood-bold.png",
)
WORDMARK = "nowheres-end-wordmark.png"


SVG = "http://www.w3.org/2000/svg"
ET.register_namespace("", SVG)


def organize_paths(svg, width, height, botanical):
    root = ET.fromstring(svg)
    bands = defaultdict(list)
    band_count = 4 if botanical else 8

    def visit(node, fill="#000000"):
        fill = node.get("fill", fill)
        if node.tag == f"{{{SVG}}}path":
            bounds = BoundsPen(None)
            parse_path(node.get("d"), bounds)
            if bounds.bounds is None:
                return
            left, top, right, bottom = bounds.bounds
            # Long shapes start with their first visible edge; small marks use their center.
            position = (top * .8 + bottom * .2) / height
            if botanical:
                position = (1 - (top + bottom) / (2 * height) + (left + right) / (2 * width)) / 2
            band = max(0, min(band_count - 1, int(position * band_count)))
            channels = [int(fill[i:i + 2], 16) for i in (1, 3, 5)]
            brightness = sum(channels) / 3
            score = (right - left) * (bottom - top) * (.18 + brightness / 255)
            bands[band].append((node, fill, score if brightness >= 90 else 0))
            return
        for child in node:
            visit(child, fill)

    visit(root)
    for node in list(root):
        root.remove(node)
    for band, shapes in sorted(bands.items()):
        region = ET.SubElement(root, f"{{{SVG}}}g", {"data-band": str(band)})
        outlines = {
            node for node, _, score in sorted(shapes, key=lambda shape: -shape[2])[:(8 if botanical else 5)]
            if score > 0
        }
        colors = {}
        for node, fill, _ in shapes:
            if fill not in colors:
                colors[fill] = ET.SubElement(region, f"{{{SVG}}}g", {"fill": fill})
            node.attrib.pop("fill", None)
            if node in outlines:
                node.set("data-trace", fill)
            colors[fill].append(node)
    return ET.tostring(root, encoding="unicode")


def trace(filename):
    source = ASSETS / filename
    with Image.open(source) as original:
        image = original.convert("RGBA")
    image.thumbnail((1100, 1100))
    if source.suffix == ".webp":
        # Tracing treats faint source pixels as solid ink. Discard the extraction halo.
        image.putalpha(image.getchannel("A").point(lambda value: 255 if value >= 112 else 0))
    buffer = BytesIO()
    image.save(buffer, format="PNG")
    wordmark = filename == WORDMARK
    tracer = Config(
        hierarchical="cutout", mode="spline", max_colors=42 if wordmark else 24,
        filter_speckle=2 if wordmark else 5, simplify=.5, optimize=2,
    )
    svg = tracer.convert_bytes(buffer.getvalue(), format="png")
    width, height = image.size
    svg = svg.replace(f'width="{width}" height="{height}"',
                      f'width="{width}" height="{height}" viewBox="0 0 {width} {height}"', 1)
    if not wordmark:
        svg = organize_paths(svg, width, height, filename.endswith(".png"))
    output = source.with_suffix(".svg")
    output.write_text(svg, encoding="utf-8")
    print(f"{output.name}: {svg.count('<path')} paths, {len(svg):,} bytes")


with ThreadPoolExecutor(max_workers=3) as pool:
    list(pool.map(trace, (*ILLUSTRATIONS, WORDMARK)))
