from newmaps_necks import WALK
from widen_water import WATER, Water

# Positions of rectangular crossings between flat landing pads. Axis is the direction of travel.
SPANS = {
    "mountain_foot": [(39, 6, "x", 1), (26, 23, "x", 1)],
    "mountain_mine": [(40, 4, "x", 5), (38, 18, "x", 4)],
    "mountain_peak": [(20, 17, "y", 1)],
    "forest_hollow": [(23, 17, "x", 4)],
    "forest_falls": [(37, 6, "x", 2), (39, 24, "x", 2)],
    "mountain_pass": [(34, 12, "x", 2), (33, 24, "x", 4)],
    "coast_reef": [(13, 12, "x", 4), (15, 24, "x", 3), (32, 12, "x", 2), (48, 22, "x", 4)],
    "darklamp_clock": [(x, 19, "y", 3) for x in (10, 28, 38)],
    "darklamp_fountain": [(15, 2, "x", 6, 4)],
    "darklamp_citadel": [(24, 8, "x", 4)],
    "darklamp_library": [(50, 12, "y", 5), (50, 27, "y", 4), (39, 22, "x", 6), (56, 22, "x", 6), (56, 7, "x", 6)],
    "coast_whirl": [(34, 24, "y", 6)],
    "ruins_workshop": [(38, 20, "y", 2), (60, 20, "y", 2)],
    "sleepless_gate": [(27, 15, "x", 6), (34, 4, "x", 6)],
    "sleepless_loom": [(30, 19, "y", 6)],
    "sleepless_village": [(34, 16, "y", 4), (11, 25, "x", 5), (26, 22, "x", 6), (41, 23, "x", 6)],
    "sleepless_shade": [(38, 16, "x", 5), (36, 31, "x", 6)],
    "storm_landing": [(41, 20, "x", 6), (41, 30, "x", 6)],
    "storm_isles": [(19, 20, "x", 6), (22, 4, "x", 5), (32, 10, "y", 1), (39, 17, "x", 3),
                    (48, 9, "y", 4), (53, 15, "x", 4), (48, 22, "y", 4)],
    "storm_nest": [(65, 6, "x", 2)],
    "turtle_shore": [(16, 15, "x", 5), (40, 8, "x", 5)],
    "turtle_slide": [(41, 22, "x", 5)],
}

# Local constraints on the atlas draft only. Gate identities, locks and rewards never change.
# Each rectangle spans the new throat, so widening the floor does not create a way round a closed gate.

GATES = {
    "forest_heart": [(7, 18, 5, 1)],
    "forest_hollow": [(52, 27, 5, 1)],
    "forest_falls": [(7, 29, 5, 1)],
    "mountain_foot": [(6, 5, 1, 5)],
    "mountain_mine": [(54, 30, 5, 1), (10, 22, 5, 1)],
    "mountain_pass": [(58, 9, 1, 4)],
    "mountain_peak": [(20, 16, 5, 1)],
    "mountain_tunnels": [(54, 26, 5, 1), (56, 12, 1, 5)],
    "ruins_hall": [(38, 13, 5, 1), (10, 25, 5, 1)],
    "ruins_sanctum": [(4, 5, 4, 1)],
    "coast_beach": [(61, 22, 8, 1)],
    "coast_reef": [(48, 22, 1, 5)],
    "darklamp_clock": [(51, 6, 4, 1)],
    "darklamp_fountain": [(54, 26, 5, 2)],
    "sleepless_gate": [(51, 28, 5, 2)],
    "sleepless_village": [(34, 27, 5, 1)],
    "turtle_fossil": [(46, 25, 5, 1)],
    "turtle_shore": [(30, 28, 5, 1)],
    "turtle_ridge": [(3, 23, 5, 1)],
}

# x, y, width, height, material. A plus fills only missing ground.
PADS = {
    "forest_heart": [(7, 16, 5, 5, "+")],
    "forest_hollow": [(52, 25, 5, 5, "+")],
    "forest_falls": [(7, 25, 5, 5, "+")],
    "mountain_foot": [(3, 5, 5, 5, "+")],
    "mountain_mine": [(54, 24, 5, 9, "+"), (10, 16, 5, 9, "+")],
    # Continue the landing opposite the mine stairs on the west side of the peak.
    "mountain_pass": [(60, 25, 12, 5, "+")],
    "mountain_peak": [(20, 14, 5, 5, "+")],
    "mountain_tunnels": [(54, 24, 5, 5, "+"), (52, 12, 5, 5, "+")],
    "ruins_hall": [(38, 11, 5, 5, "+"), (10, 23, 5, 5, "+")],
    "ruins_workshop": [(55, 0, 5, 5, "+")],
    "coast_cove": [(10, 28, 5, 5, "+")],
    "coast_beach": [(63, 17, 1, 1, "#"), (61, 18, 7, 1, "#"), (61, 19, 8, 4, "+"), (68, 18, 1, 1, "~"), (69, 19, 1, 1, "~"), (69, 20, 1, 3, "#")],
    "coast_reef": [(44, 22, 9, 5, "+")],
    "sleepless_gate": [(51, 26, 5, 5, "+")],
    "sleepless_village": [(34, 25, 5, 5, "+")],
    "turtle_ridge": [(3, 21, 5, 5, "+")],
    "turtle_fossil": [(46, 23, 5, 5, "+")],
    # Four tiles facing the locked stairs of Deep Forest, not an extra link.
    "storm_nest": [(67, 0, 4, 6, "."), (27, 31, 1, 1, "~"), (25, 26, 5, 5, "+")],
    # Keep the tower courts small and separate the barracks from the parade ground.
    "darklamp_clock": [(47, 1, 4, 4, "#"), (22, 2, 3, 4, "#"), (50, 30, 5, 4, "#")],
    "darklamp_fountain": [(46, 27, 5, 8, "#"), (57, 1, 3, 5, "#"), (13, 22, 6, 4, "#")],
    "darklamp_citadel": [(44, 6, 3, 15, "#"), (6, 5, 4, 3, "#"), (14, 5, 4, 3, "#")],
}


CHANNELS = {
    "forest_falls": [(37, 19, 3, 1), (39, 23, 1, 1), (40, 29, 1, 1)],
    "mountain_foot": [(26, 22, 3, 1), (26, 28, 1, 1), (25, 28, 1, 1)],
    "mountain_peak": [(19, 17, 1, 1)],
    "mountain_pass": [(33, 29, 5, 2)],
    "coast_reef": [(15, 17, 3, 1), (15, 18, 3, 6), (15, 29, 3, 1), (32, 10, 2, 2), (32, 17, 2, 1)],
    "storm_nest": [(65, 11, 2, 3)],
}


def finish(m):
    key = m["id"].removeprefix("map_")
    grid = [list(row) for row in m["terrain"]]

    def fill(x, y, width, height, material="+"):
        for j in range(y, y + height):
            for i in range(x, x + width):
                c = grid[j][i]
                if material != "+":
                    grid[j][i] = material
                elif c not in WALK:
                    grid[j][i] = {"~": "=", "F": "s", "#": "."}[c]

    for pad in PADS.get(key, ()):
        fill(*pad)
    if key in GATES:
        gates = []
        for g, rect in zip(m["gates"], GATES[key], strict=True):
            x, y, w, h = rect
            assert max(abs(g["x"] - x), abs(g["y"] - y)) <= 2
            gates.append(dict(g, x=x, y=y, w=w, h=h))
            fill(*rect)
        m["gates"] = gates

    if key in SPANS:
        # Old jagged plank edges become the flat banks of the actual crossing.
        for row in grid:
            for x, c in enumerate(row):
                if c == "=":
                    row[x] = "," if key == "darklamp_library" else "."
        for x, y, axis, length, *width in SPANS[key]:
            k = width[0] if width else 5
            for i in range(-k, length + k):
                for j in range(k):
                    a, b = (x + i, y + j) if axis == "x" else (x + j, y + i)
                    if 0 <= i < length:
                        grid[b][a] = "="
                    elif grid[b][a] not in WALK:
                        grid[b][a] = "."

    # Preserve open channels immediately above and below the decks.
    for rect in CHANNELS.get(key, ()):
        fill(*rect, "~")
    m["terrain"] = ["".join(row) for row in grid]


def verify_water(mid, source, result):
    """Audit all losses together, including those at exit funnels and shared edges."""
    bodies = Water(source)
    changes = [(x, y, result[y][x]) for x, y in bodies.body if result[y][x] not in WATER]
    if not bodies.ok(source, changes):
        return [f"{mid}: water retention, bridge run or clear reach failed at {changes}"]
    return []
