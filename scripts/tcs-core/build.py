"""Lay out the TCS core circle (algorithms + complexity) inside the existing cosmos.

Input:  src/data/tcs-core/source.json   core dataset (v0.3 from the star-catalogue thread, with lore)
        scripts/tcs-core/aliases.json   core id -> existing cosmos id (same concept, keep the old star)
        node scripts/tcs-core/dump-sky.mjs   positions of the hand-placed sky
Output: src/data/tcs-core/layout.json   scene coordinates (x right, y up, z toward the camera)

Run:    python3 scripts/tcs-core/build.py
"""
import collections, json, math, random, subprocess
from pathlib import Path

root = Path(__file__).resolve().parents[2]
data = json.loads((root / "src/data/tcs-core/source.json").read_text())
aliases = json.loads((root / "scripts/tcs-core/aliases.json").read_text())
sky = json.loads(subprocess.check_output(["node", str(root / "scripts/tcs-core/dump-sky.mjs")]))
rng = random.Random(7)

nodes = {n["id"]: n for n in data["nodes"]}
# Decisions on top of v0.2: these return to being stars, one each for strings and geometry.
for i in ("string.kmp", "geom.voronoi"):
    nodes[i]["tier"] = "S"
# Orbits: a planet circles the nearest star among its same-subfield prerequisites, else the field.
for n in nodes.values():
    if n["kind"] == "field":
        n["orbit"] = None
        continue
    if n["tier"] == "S":
        n["orbit"] = n["subfield"]
        continue
    seen, queue, orbit = {n["id"]}, collections.deque(n["deps"]), None
    while queue:
        d = queue.popleft()
        if d in seen:
            continue
        seen.add(d)
        m = nodes[d]
        if m["subfield"] != n["subfield"]:
            continue
        if m["tier"] == "S":
            orbit = d
            break
        queue.extend(m["deps"])
    n["orbit"] = orbit or n["subfield"]

# Field centres in scene units. Complexity rises above the centre of the sky, algorithms
# settle below it; a field whose star already exists in the sky is centred on that star.
centres = {
    # complexity
    "comp": (-690, 60, -330), "tcl": (-430, 300, -150), "npc": None, "ph": (-200, 520, -90),
    "circ": None, "derand": (700, 470, -300), "pcp": (60, 560, -40), "count": (-470, 600, -220),
    "cc": None, "proof": (-470, -160, -150), "fourier": (390, 650, -200), "alg": (-780, 430, -320),
    "query": (450, 110, 40), "fg": (330, 260, -160), "avg": (880, -190, -320),
    # algorithms
    "found": (-260, -300, 200), "ds": (-520, -520, 20), "sort": (-190, -580, 60),
    "paradigm": (40, -400, 70), "graph": (300, -580, 40), "flow": (430, -330, 60),
    "lp": (640, -540, -40), "rand": None, "approx": (520, -740, -60),
    "string": (-780, -660, -200), "geom": (-960, -420, -300), "numalg": (880, 270, -260),
    "online": (-1000, -130, -380), "param": (-20, -770, 0), "spectral": (870, -470, -140),
}
# Pull the hand-set centres in a little, so the whole circle fits the opening view.
centres = {k: v and (v[0] * 0.92, v[1] * 0.8, v[2]) for k, v in centres.items()}
fixed = {}  # core id -> existing position
for core, old in aliases.items():
    p = sky[old]
    fixed[core] = (p["x"], p["y"], p["z"])
for sub, c in centres.items():
    if c is None:
        centres[sub] = fixed[sub]

pos = {}
for sub, c in centres.items():
    pos[sub] = fixed.get(sub, c)
by_sub = collections.defaultdict(list)
for n in nodes.values():
    if n["kind"] != "field":
        by_sub[n["subfield"]].append(n)
radius = {s: 18 * math.sqrt(len(v) + 1) + 25 for s, v in by_sub.items()}

# Stars on a ring around their field, deepest prerequisites first.
for sub, members in by_sub.items():
    cx, cy, cz = pos[sub]
    stars = sorted((n for n in members if n["tier"] == "S"), key=lambda n: (n["depth"], n["id"]))
    turn = rng.random() * math.tau
    for k, n in enumerate(stars):
        if n["id"] in fixed:
            pos[n["id"]] = fixed[n["id"]]
            continue
        a = turn + k * math.tau / max(1, len(stars))
        r = radius[sub] * (0.55 + 0.1 * rng.random())
        pos[n["id"]] = (cx + r * math.cos(a), cy + r * math.sin(a) * 0.8, cz + rng.uniform(-40, 40))

# Planets on a golden-angle spiral around the star they orbit.
golden = math.pi * (3 - math.sqrt(5))
orbiting = collections.defaultdict(list)
for n in nodes.values():
    if n["tier"] == "P":
        orbiting[n["orbit"]].append(n)
for star, ps in orbiting.items():
    sx, sy, sz = pos[star]
    start = 46 if nodes[star]["kind"] == "field" else 26
    turn = rng.random() * math.tau
    for k, n in enumerate(sorted(ps, key=lambda n: (n["depth"], n["id"]))):
        if n["id"] in fixed:
            pos[n["id"]] = fixed[n["id"]]
            continue
        a, r = turn + k * golden, start + 12 * math.sqrt(k)
        pos[n["id"]] = (sx + r * math.cos(a), sy + r * math.sin(a), sz + rng.uniform(-28, 28))

# Relax: keep bodies apart (in the picture plane) and close to their star.
obstacles = [(p["x"], p["y"]) for p in sky.values() if p["kind"] != "field"]
movable = [i for i in pos if i not in fixed and nodes[i]["kind"] != "field"]
anchor = {i: pos[nodes[i]["orbit"]] for i in movable}
home = {i: pos[i] for i in movable}
gap = lambda i: 34 if nodes[i]["tier"] == "S" else 17
for step in range(160):
    xy = {i: [pos[i][0], pos[i][1]] for i in pos}
    grid = collections.defaultdict(list)
    for i in pos:
        grid[(int(xy[i][0] // 40), int(xy[i][1] // 40))].append(i)
    for i in movable:
        x, y = xy[i]
        fx = fy = 0.0
        gx, gy = int(x // 40), int(y // 40)
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for j in grid[(gx + dx, gy + dy)]:
                    if j == i:
                        continue
                    ux, uy = x - xy[j][0], y - xy[j][1]
                    d = math.hypot(ux, uy) or 0.01
                    want = max(gap(i), gap(j)) if nodes.get(j, {}).get("kind") != "field" else 40
                    if d < want:
                        push = (want - d) / d * 0.5
                        fx += ux * push
                        fy += uy * push
        for ox, oy in obstacles:
            ux, uy = x - ox, y - oy
            d = math.hypot(ux, uy) or 0.01
            if d < 30:
                fx += ux * (30 - d) / d * 0.5
                fy += uy * (30 - d) / d * 0.5
        hx, hy, _ = home[i]
        fx += (hx - x) * 0.03
        fy += (hy - y) * 0.03
        pos[i] = (x + fx, y + fy, pos[i][2])

# Colour by the half of the sky: algorithms teal-gold, complexity blue-violet.
palette = {"算法": [(110, 175, 160), (140, 180, 130), (170, 165, 120)],
           "复杂性": [(120, 150, 200), (150, 135, 195), (120, 170, 195)]}
subfields = []
for k, s in enumerate(data["subfields"]):
    sid = s["id"]
    x, y, z = pos[sid]
    subfields.append({
        "id": sid, "zh": s["name_zh"], "en": s["name_en"], "domain": "alg" if s["domain"] == "算法" else "cx",
        "x": round(x), "y": round(y), "z": round(z), "r": round(radius[sid]),
        "color": palette[s["domain"]][k % 3],
    })
out_nodes = []
for n in data["nodes"]:
    x, y, z = pos[n["id"]]
    row = {
        "id": n["id"], "zh": n["name_zh"], "en": n["name_en"], "tier": n["tier"], "kind": n["kind"],
        "sub": n["subfield"], "deps": n["deps"], "orbit": n["orbit"], "depth": n["depth"],
        "dependents": n["dependents"], "desc": n["desc_zh"], "source": n["source"],
        "x": round(x, 1), "y": round(y, 1), "z": round(z, 1),
    }
    if n.get("year"):
        row["year"] = n["year"]
    if n["kind"] == "conj" or (n.get("lore") or {}).get("status") in ("开放", "猜想", "假设"):
        row["open"] = True
    typed = [e for e in n.get("edges_typed") or [] if e["type"] != "prereq"]
    if typed:
        row["typed"] = [[e["to"], e["type"]] for e in typed]
    if n["id"] in aliases:
        row["alias"] = aliases[n["id"]]
    out_nodes.append(row)
links = [{"a": l["source"], "b": l["target"], "w": l["weight"]} for l in data["subfield_links"]]
tours = [
    {"id": t["id"], "zh": t["title_zh"], "sub": t.get("subtitle_zh", ""),
     "stops": [[s["id"], s.get("narration_zh", "")] for s in t["stops"] if s["id"] in nodes]}
    for t in data.get("tours", [])
]
out = {"version": data["meta"]["version"] + "+kmp-voronoi", "subfields": subfields, "links": links,
       "tours": tours, "nodes": out_nodes}
(root / "src/data/tcs-core/layout.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
# Lore (history, statements, proofs, exercises) goes to its own file, loaded with the reader.
# v0.3 lore: proof_oneline / proof_sketch / proof_full are the three depths; empty fields are dropped.
lore = {}
for n in data["nodes"]:
    raw = n.get("lore")
    if not raw:
        continue
    entry = {k: v for k, v in raw.items() if v not in ("", None, [], {}) and k not in ("todo", "level", "proof_idea")}
    if raw.get("proof_oneline"):
        entry["proof_idea"] = entry.pop("proof_oneline")
    elif raw.get("proof_idea") and raw.get("proof_idea") != raw.get("proof_sketch"):
        entry["proof_idea"] = raw["proof_idea"]
    if n.get("year"):
        entry["year"] = n["year"]
    lore[n["id"]] = entry
(root / "src/data/tcs-core/lore.json").write_text(json.dumps(lore, ensure_ascii=False, separators=(",", ":")))
print(len(lore), "lore entries")
print(len(out_nodes), "nodes;", sum(n["tier"] == "S" for n in out_nodes), "stars;", len(aliases), "aliases")
