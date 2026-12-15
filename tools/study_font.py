"""Regenerate the optional teaching subset with fontTools and Brotli from the repo root."""

from fontTools.ttLib import TTFont
from fontTools import subset
from pathlib import Path

source = Path(
    "node_modules/@fontsource/noto-sans-kr/files/noto-sans-kr-korean-400-normal.woff2"
)
font = TTFont(source, recalcTimestamp=False)
cmap = font.getBestCmap()
targets = {
    c: (c >= 0xD558) + ((c - 0xAC00) % 28 in (6, 15, 27)) for c in range(0xAC00, 0xD7A4)
}
targets.update({ord(c): 1 for c in "ㅎㄶㅀ"})
targets = {c: n for c, n in targets.items() if n}


def find_stems(glyph, c):
    rects = []
    start = 0
    for end in glyph.endPtsOfContours:
        points = glyph.coordinates[start : end + 1]
        xs, ys = zip(*points)
        if len(points) == 4 and len(set(xs)) == len(set(ys)) == 2:
            rects.append(
                (start, (min(xs) + max(xs)) / 2, max(xs) - min(xs), min(ys), max(ys))
            )
        start = end + 1
    # Match the upright cap to its crossbar. Exclude the wider ㅗ bar
    # and the cap on ㅊ in syllables with a final ㅎ.
    matches = {}
    for start, center, width, bottom, top in rects:
        for _, mid, bar, low, high in rects:
            if (
                width < 110
                and 200 <= bar < 800
                and abs(mid - center) < 14
                and low - 10 <= bottom <= high
                and 30 <= top - high <= 160
                and (
                    c < 0xAC00
                    or (top > 720 and c >= 0xD558)
                    or (top < 455 and (c - 0xAC00) % 28 in (6, 15, 27))
                )
            ):
                matches.setdefault(high, []).append(
                    (abs(mid - center), start, mid, bar, high, top)
                )
    for candidates in matches.values():
        yield min(candidates)[1:]


for cp, count in targets.items():
    glyph = font["glyf"][cmap[cp]]
    stems = list(find_stems(glyph, cp))
    assert len(stems) == count, (chr(cp), stems)
    for start, center, width, high, top in stems:
        left = round(center - width * 0.23)
        right = round(center + width * 0.23)
        bottom = top - min(65, round((top - high) * 0.54))
        assert bottom > high
        for i in range(start, start + 4):
            x, y = glyph.coordinates[i]
            glyph.coordinates[i] = (
                left if x < center else right,
                top if y == top else bottom,
            )

options = subset.Options()
options.layout_features = []
options.hinting = False
sub = subset.Subsetter(options)
sub.populate(unicodes=targets.keys())
sub.subset(font)
for record in font["name"].names:
    names = {
        1: "Georeum Study",
        2: "Regular",
        3: "GeoreumStudy-Regular-1.0",
        4: "Georeum Study Regular",
        5: "Version 1.0",
        6: "GeoreumStudy-Regular",
        13: "Modified from Noto Sans KR for Han Georeum under the SIL Open Font License, Version 1.1.",
    }
    if record.nameID in names:
        record.string = names[record.nameID].encode(record.getEncoding())
out = Path("src/georeum-study.woff2")
font.save(out)
assert set(TTFont(out).getBestCmap()) == set(targets)
print(len(targets), "glyphs,", out.stat().st_size, "bytes")
