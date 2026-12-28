"""Run from the repository root with fonttools and brotli. Sources in .cache/."""
import json
from pathlib import Path
from shutil import copyfile
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

cache = Path(".cache")
target = Path("app/fonts")
target.mkdir(exist_ok=True)
cards = []
for stem in ("card-data", "spell-cards", "general-cards"):
    cards.extend(json.loads(Path(f"app/{stem}.json").read_text(encoding="utf-8-sig")))

for lang, source in (("zh", "sc.otf"), ("ja", "jp.otf"), ("en", "latin.ttf")):
    font = TTFont(cache / source)
    if "fvar" in font:
        font = instantiateVariableFont(font, {"wght": 400, "wdth": 100})
    letters = "".join(card[lang]["effect"] for card in cards)
    print(lang, "fallback:", "".join(sorted(set(letters) - set(map(chr, font.getBestCmap())))))
    sub = subset.Subsetter()
    sub.populate(text=letters)
    sub.subset(font)
    family = "Binder " + lang.upper()
    for record in font["name"].names:
        if record.nameID in (1, 3, 4, 6, 16):
            record.string = (family.replace(" ", "") if record.nameID == 6 else family).encode(record.getEncoding())
    if "CFF " in font:
        cff = font["CFF "].cff
        cff.fontNames = [family.replace(" ", "")]
        cff.topDictIndex[0].FamilyName = family
        cff.topDictIndex[0].FullName = family
    font.flavor = "woff2"
    font.save(target / f"{lang}.woff2")
for license_name in ("han-license.txt", "latin-license.txt"):
    copyfile(cache / license_name, Path("public") / license_name)
