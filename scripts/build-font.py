"""Build the PDF font and its metrics from Noto Serif JP (SIL OFL 1.1).

Usage:  python3 scripts/build-font.py path/to/NotoSerifJP[wght].ttf
Needs:  pip install fonttools

Outputs (both from the same subset, so the UI glyph check and the PDF agree):
  public/fonts/NotoSerifJP-JIS.ttf  static Regular (wght 400), subset to
                                    JIS X 0208 (+NEC/IBM rows) + ASCII + Latin + fullwidth/halfwidth forms
  public/fonts/metrics.json         {"chars": every covered character,
                                     "w": advance/em for glyphs that are not 1em}
"""
import json
import sys
from pathlib import Path

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent
OUT_FONT = ROOT / "public/fonts/NotoSerifJP-JIS.ttf"
OUT_METRICS = ROOT / "public/fonts/metrics.json"


def jis_x0208() -> set[int]:
    """Every character of JIS X 0208 as Windows encodes it (cp932 is a superset)."""
    cps: set[int] = set()
    for lead in list(range(0x81, 0xA0)) + list(range(0xE0, 0xFD)):
        for trail in list(range(0x40, 0x7F)) + list(range(0x80, 0xFD)):
            try:
                ch = bytes([lead, trail]).decode("cp932")
            except UnicodeDecodeError:
                continue
            cps.update(ord(c) for c in ch)
    return cps


def wanted() -> set[int]:
    cps = jis_x0208()
    cps.update(range(0x20, 0x7F))  # ASCII
    cps.update(range(0xA0, 0x180))  # Latin-1 + Latin Extended-A (romanised names)
    cps.update(range(0x2010, 0x2070))  # general punctuation
    cps.update(range(0x3000, 0x3040))  # CJK symbols and punctuation
    cps.update(range(0xFF01, 0xFFF0))  # fullwidth + halfwidth forms
    cps.update([0x301C, 0x2212, 0x2116, 0x2121, 0x3231])  # 〜 − № ℡ ㈱
    return cps


def main() -> None:
    src = TTFont(sys.argv[1])
    if "fvar" in src:
        src = instantiateVariableFont(src, {"wght": 400})
    cmap = src.getBestCmap()
    keep = sorted(cp for cp in wanted() if cp in cmap)

    opts = Options()
    opts.layout_features = ["kern", "vert", "palt"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    opts.hinting = False
    sub = Subsetter(options=opts)
    sub.populate(unicodes=keep)
    sub.subset(src)

    OUT_FONT.parent.mkdir(parents=True, exist_ok=True)
    src.save(OUT_FONT)

    font = TTFont(OUT_FONT)
    upm = font["head"].unitsPerEm
    hmtx = font["hmtx"]
    cmap = font.getBestCmap()
    widths = {}
    for cp in keep:
        adv = hmtx[cmap[cp]][0]
        if adv != upm:
            widths[chr(cp)] = round(adv / upm, 3)
    OUT_METRICS.write_text(
        json.dumps({"chars": "".join(chr(c) for c in keep), "w": widths}, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    print(f"{len(keep)} chars, {len(widths)} non-1em, font {OUT_FONT.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
