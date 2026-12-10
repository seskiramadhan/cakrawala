#!/usr/bin/env python3
"""Make game backdrops from the concept art.

assets/backgrounds/cloud-kingdom.svg  concept/cloud-kingdom.svg wrapped in an <svg> root
assets/backgrounds/village-sky.svg    same sky without the storm puffs (the village is safe)

    python3 tools/backdrops.py
"""
import os, re
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SVG = '{http://www.w3.org/2000/svg}'
PUFF = '#8f8fb8'  # storm puff body colour in the concept art

frag = open(os.path.join(ROOT, 'art/concept/cloud-kingdom.svg')).read()
full = f'<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">{frag}</svg>\n'
out = os.path.join(ROOT, 'assets/backgrounds')
open(os.path.join(out, 'cloud-kingdom.svg'), 'w').write(full)

ET.register_namespace('', 'http://www.w3.org/2000/svg')
tree = ET.ElementTree(ET.fromstring(full))
removed = 0

def is_puff(g):
    return any(ch.get('fill') == PUFF for ch in g)

def strip(parent):
    global removed
    for ch in list(parent):
        if ch.tag == SVG + 'g' and is_puff(ch):
            parent.remove(ch); removed += 1
        else:
            strip(ch)

strip(tree.getroot())
tree.write(os.path.join(out, 'village-sky.svg'), encoding='unicode')
print(f'backdrops written; removed {removed} storm puffs from the village sky')
