"""
Gera `src/components/map/pin-font-assets.ts` com um SUBSET da fonte
MaterialCommunityIcons contendo apenas os glyphs usados nos pins do mapa
(barley-off, cup-off, cow-off, leaf), embutido como base64 (WOFF).

Assim o símbolo dentro do balão do mapa (WebView/Leaflet) é EXATAMENTE o mesmo
da legenda (que usa @expo/vector-icons), sem embutir a fonte inteira (~1.3MB).

Rode após atualizar @expo/vector-icons:
    python scripts/gen-pin-font.py
"""
import base64
import json
import os
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = os.path.join(
    ROOT,
    "node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons"
    "/Fonts/MaterialCommunityIcons.ttf",
)
GLYPHMAP = os.path.join(
    ROOT,
    "node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons"
    "/glyphmaps/MaterialCommunityIcons.json",
)

# Mantenha em sincronia com DIETARY_META.icon (src/constants/dietary.ts).
ICONS = {
    "gluten_free": "barley-off",
    "lactose_free": "cup-off",
    "dairy_free": "cow-off",
    "vegan": "leaf",
}

with open(GLYPHMAP, encoding="utf-8") as fh:
    glyphs = json.load(fh)

codepoints = {key: glyphs[name] for key, name in ICONS.items()}
unicodes = ",".join("U+%04x" % cp for cp in codepoints.values())

tmp = tempfile.NamedTemporaryFile(suffix=".woff", delete=False)
tmp.close()
subprocess.run(
    [
        sys.executable, "-m", "fontTools.subset", FONT,
        "--unicodes=" + unicodes,
        "--flavor=woff",
        "--output-file=" + tmp.name,
        "--no-hinting",
        "--desubroutinize",
    ],
    check=True,
)

with open(tmp.name, "rb") as fh:
    woff_b64 = base64.b64encode(fh.read()).decode("ascii")
os.unlink(tmp.name)

# Mapa key -> caractere (string com o codepoint) para usar como conteúdo do pin.
chars = {key: chr(cp) for key, cp in codepoints.items()}

out = (
    "/**\n"
    " * Subset da fonte MaterialCommunityIcons (apenas os 4 ícones de restrição)\n"
    " * embutido como base64 WOFF, para que o símbolo dentro do balão do mapa\n"
    " * seja IDÊNTICO ao da legenda.\n"
    " *\n"
    " * GERADO automaticamente — NÃO editar à mão. Regenerar com:\n"
    " *   python scripts/gen-pin-font.py\n"
    " */\n"
    "/* eslint-disable */\n"
    "import type { DietaryOption } from '@/types/establishment.types';\n\n"
    "export const PIN_FONT_WOFF_BASE64 = " + json.dumps(woff_b64) + ";\n\n"
    "/** Caractere (codepoint) de cada restrição na fonte de ícones. */\n"
    "export const PIN_ICON_CHAR: Record<DietaryOption, string> = "
    + json.dumps(chars, ensure_ascii=False) + ";\n"
)

dest = os.path.join(ROOT, "src/components/map/pin-font-assets.ts")
with open(dest, "w", encoding="utf-8") as fh:
    fh.write(out)

size_kb = len(woff_b64) * 3 // 4 // 1024
print("wrote src/components/map/pin-font-assets.ts (woff %d KB)" % size_kb)
