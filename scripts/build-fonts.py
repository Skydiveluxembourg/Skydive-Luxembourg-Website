#!/usr/bin/env python3
"""Build the site's web fonts (src/assets/fonts/*.woff2) from Univers LT Std.

The desktop .otf files are licensed fonts and are not kept in this repository.
Run this only to add or replace a cut:

    pip install fonttools brotli
    python scripts/build-fonts.py "<folder containing UniversLTStd*.otf>"

For each cut listed in CUTS it:

1. Gives the font one set of vertical metrics. The desktop files carry three
   different sets and browsers disagree on which one to use, so the untouched
   files put text about 0.14em higher on macOS, iOS and Android than on
   Windows - visibly off-centre in buttons. ASCENT + DESCENT keep the family's
   own 1.2em line spacing and place the capitals in the middle of it.
2. Drops the kerning between a word space and the letter after it. The desktop
   files close up to two thirds of the space before T, Y, V, W and A, which
   on screen makes "a Tandem" read as "aTandem". Kerning between letters
   ("Ta", "AV", "To") stays.
3. Saves it as WOFF2. Outlines, ligatures and the copyright notices are left
   untouched.

A new cut also needs an @font-face rule in src/styles/fonts.css.
"""

import sys
from pathlib import Path

from fontTools.ttLib import TTFont

OUT_DIR = Path(__file__).resolve().parent.parent / "src" / "assets" / "fonts"

# Desktop file -> web font.
CUTS = {
    "UniversLTStd.otf": "univers-lt-std-roman.woff2",  # 55 Roman
    "UniversLTStd-Obl.otf": "univers-lt-std-oblique.woff2",  # 55 Oblique
    "UniversLTStd-Bold.otf": "univers-lt-std-bold.woff2",  # 65 Bold
    "UniversLTStd-BoldObl.otf": "univers-lt-std-bold-oblique.woff2",  # 65 Bold Oblique
}

# In font units (1000 per em), measured from the baseline.
ASCENT = 950
DESCENT = 250

USE_TYPO_METRICS = 1 << 7  # OS/2 fsSelection bit 7
PAIR_ADJUSTMENT = 2  # GPOS lookup type of kerning pairs
EXTENSION = 9  # GPOS lookup type wrapping another lookup


def drop_space_kerning(font: TTFont) -> None:
    """Remove every kerning pair whose first glyph is the word space."""
    for lookup in font["GPOS"].table.LookupList.Lookup:
        for subtable in lookup.SubTable:
            if subtable.LookupType == EXTENSION:
                subtable = subtable.ExtSubTable
            if subtable.LookupType != PAIR_ADJUSTMENT:
                continue
            first_glyphs = subtable.Coverage.glyphs
            if "space" not in first_glyphs:
                continue
            index = first_glyphs.index("space")
            if subtable.Format == 1:  # one list of pairs per first glyph
                del subtable.PairSet[index]
                subtable.PairSetCount = len(subtable.PairSet)
            else:  # pairs between glyph classes
                subtable.ClassDef1.classDefs.pop("space", None)
            del first_glyphs[index]


def build(source: Path, target: Path) -> None:
    font = TTFont(source)
    if font["head"].unitsPerEm != 1000:
        raise SystemExit(f"{source.name}: expected 1000 units per em")

    hhea, os2 = font["hhea"], font["OS/2"]
    hhea.ascent, hhea.descent, hhea.lineGap = ASCENT, -DESCENT, 0
    os2.sTypoAscender, os2.sTypoDescender, os2.sTypoLineGap = ASCENT, -DESCENT, 0
    os2.usWinAscent, os2.usWinDescent = ASCENT, DESCENT
    os2.version = max(os2.version, 4)  # USE_TYPO_METRICS exists from version 4
    os2.fsSelection |= USE_TYPO_METRICS

    drop_space_kerning(font)

    if "DSIG" in font:
        del font["DSIG"]  # the digital signature no longer matches the file

    font.flavor = "woff2"
    font.save(target)


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    source_dir = Path(sys.argv[1])
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for source_name, target_name in CUTS.items():
        source, target = source_dir / source_name, OUT_DIR / target_name
        build(source, target)
        print(f"{source_name} -> {target.relative_to(OUT_DIR.parents[2])} "
              f"({source.stat().st_size:,} -> {target.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
