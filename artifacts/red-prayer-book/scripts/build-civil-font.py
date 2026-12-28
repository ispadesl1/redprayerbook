"""
Makes assets/fonts/EBGaramondCivil_400Regular.ttf, the face of the civil Cyrillic Elizabeth Bible.

    pip install fonttools
    python3 scripts/build-civil-font.py

That Bible marks the stress of nearly every word. EB Garamond draws the whole alphabet, but it has no
place for a stress mark on these letters, so the mark falls on the letter after them.
"""

from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import otTables

APP = Path(__file__).resolve().parent.parent
SOURCE = APP / "node_modules/@expo-google-fonts/eb-garamond/400Regular/EBGaramond_400Regular.ttf"
TARGET = APP / "assets/fonts/EBGaramondCivil_400Regular.ttf"

STRESS = "\u0301"
WITHOUT_A_PLACE = "юяАЕИОУЮЯ"
X_HEIGHT = 414
# How far EB Garamond itself puts the mark from the middle and the top of а, и, о and ы.
RIGHT_OF_MIDDLE = 3
ABOVE_TOP = 26

font = TTFont(SOURCE)

options = Options()
options.layout_features = ["ccmp", "kern", "mark"]
subsetter = Subsetter(options)
subsetter.populate(text="".join(map(chr, [*range(0x20, 0x7F), *range(0x400, 0x460)])) + "\u00a0«»“”‘’–—…" + STRESS)
subsetter.subset(font)

letters = font.getBestCmap()
glyphs = font.getGlyphSet()
stress = letters[ord(STRESS)]


def place(glyph, mark_classes, mark_class):
    pen = BoundsPen(glyphs)
    glyphs[glyph].draw(pen)
    left, _, right, top = pen.bounds
    anchor = otTables.BaseAnchor()
    anchor.Format = 1
    anchor.XCoordinate = round((left + right) / 2) + RIGHT_OF_MIDDLE
    anchor.YCoordinate = round(max(top, X_HEIGHT)) + ABOVE_TOP
    record = otTables.BaseRecord()
    record.BaseAnchor = [anchor if index == mark_class else None for index in range(mark_classes)]
    return record


placed = False
for lookup in font["GPOS"].table.LookupList.Lookup:
    for table in lookup.SubTable:
        table = getattr(table, "ExtSubTable", table)
        if table.LookupType != 4 or stress not in table.MarkCoverage.glyphs:
            continue
        mark = table.MarkArray.MarkRecord[table.MarkCoverage.glyphs.index(stress)]
        bases = dict(zip(table.BaseCoverage.glyphs, table.BaseArray.BaseRecord))
        for letter in WITHOUT_A_PLACE:
            glyph = letters[ord(letter)]
            assert glyph not in bases, f"{letter} has a place already"
            bases[glyph] = place(glyph, table.ClassCount, mark.Class)
        table.BaseCoverage.glyphs = sorted(bases, key=font.getGlyphID)
        table.BaseArray.BaseRecord = [bases[glyph] for glyph in table.BaseCoverage.glyphs]
        table.BaseArray.BaseCount = len(bases)
        placed = True
assert placed

for name, value in {1: "EB Garamond Civil", 3: "EBGaramondCivil-Regular", 4: "EB Garamond Civil Regular", 6: "EBGaramondCivil-Regular"}.items():
    font["name"].setName(value, name, 3, 1, 0x409)

font.save(TARGET)
print(TARGET.name, TARGET.stat().st_size, "bytes")
