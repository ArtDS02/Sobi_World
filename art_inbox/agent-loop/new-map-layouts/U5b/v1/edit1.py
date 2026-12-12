import sys
def sub(path, pairs):
    s = open(path, encoding="utf8", newline="").read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, a, s.count(a))
        s = s.replace(a, b)
    open(path, "w", encoding="utf8", newline="").write(s)

P = "docs/maps/atlas/plans/"
# --- turtle
sub(P + "zone_turtle.json", [
 # 1 slide: NE shelf with a short branch road and chest, a pond and a rock mound east of the chasm
 ('''  {"t":"ellipse","c":".","cx":58,"cy":21,"rx":12,"ry":16},
  {"t":"plateau","reg":{"t":"ellipse","cx":11,"cy":6,"rx":9,"ry":4}},''',
  '''  {"t":"ellipse","c":".","cx":58,"cy":21,"rx":12,"ry":16},
  {"t":"ellipse","c":".","cx":63,"cy":6,"rx":5,"ry":3},
  {"t":"ellipse","c":"~","cx":52,"cy":17,"rx":3,"ry":2},
  {"t":"plateau","reg":{"t":"ellipse","cx":66,"cy":15,"rx":2,"ry":2}},
  {"t":"plateau","reg":{"t":"ellipse","cx":11,"cy":6,"rx":9,"ry":4}},'''),
 ('''  {"t":"road","pts":[[46,24],[52,24],[55,28],[60,28]],"w":5},''',
  '''  {"t":"road","pts":[[46,24],[52,24],[55,28],[60,28]],"w":5},
  {"t":"road","pts":[[58,16],[61,10],[63,7]],"w":5},'''),
 ('''   {"id":"gold","x":64,"y":29,"type":"gold"}],''',
  '''   {"id":"gold","x":64,"y":29,"type":"gold"},
   {"id":"d","x":63,"y":5,"type":"wood"}],'''),
 # 2 shore: a small side loop through the middle patch
 ('''  {"t":"road","pts":[[24,17],[26,25],[31,25],[36,24],[37,17]],"w":5},''',
  '''  {"t":"road","pts":[[24,17],[26,25],[31,25],[36,24],[37,17]],"w":5},
  {"t":"road","pts":[[26,16],[26,12],[33,12],[37,14]],"w":5},'''),
 # 3 ridge: three notches on the spine's edge
 ('''{"t":"ellipse","cx":30,"cy":11,"rx":3,"ry":2},{"t":"ellipse","cx":40,"cy":22,"rx":3,"ry":2}]},''',
  '''{"t":"ellipse","cx":30,"cy":11,"rx":3,"ry":2},{"t":"ellipse","cx":40,"cy":22,"rx":3,"ry":2}]},
  {"t":"ellipse","c":"F","cx":22,"cy":14,"rx":2,"ry":1},
  {"t":"ellipse","c":"F","cx":37,"cy":21,"rx":2,"ry":1},
  {"t":"ellipse","c":"F","cx":52,"cy":14,"rx":2,"ry":1},'''),
])
# --- storm
def bevel():
    tl = [(1,1,4),(1,2,2),(1,3,1),(1,4,1)]
    out = []
    for x, y, w in tl: out.append((x, y, w))
    for x, y, w in tl: out.append((24 - x - w + 0, y, w))   # mirror to the right edge (x range 1..23)
    for x, y, w in tl: out.append((x, 24 - y, w))
    for x, y, w in tl: out.append((24 - x - w, 24 - y, w))
    return "".join(f'\n {{"t":"rect","c":"F","x":{x},"y":{y},"w":{w},"h":1}},' for x, y, w in out)
sub(P + "zone_storm.json", [
 # 4 eyrie: rounded corners of the ring road
 (''' {"t":"outline","c":"F","x":6,"y":6,"w":13,"h":13,"th":1},
 {"t":"rect","c":"F","x":19,"y":14,"w":5,"h":5},''',
  ''' {"t":"outline","c":"F","x":6,"y":6,"w":13,"h":13,"th":1},
 {"t":"rect","c":"F","x":19,"y":14,"w":5,"h":5},''' + bevel()),
 ('{"id":"hidden","x":2,"y":22,"type":"hidden"}', '{"id":"hidden","x":4,"y":21,"type":"hidden"}'),
 # 5 landing: bridges further apart, a headland and a rock in the empty sea corner
 (''' {"t":"road","pts":[[54,22],[54,30],[34,30]],"w":5},''', ''' {"t":"road","pts":[[54,22],[54,32],[34,32]],"w":5},'''),
 (''' {"t":"rect","c":"=","x":41,"y":28,"w":6,"h":5}],''', ''' {"t":"rect","c":"=","x":41,"y":30,"w":6,"h":5},
 {"t":"ellipse","c":".","cx":22,"cy":28,"rx":5,"ry":3},
 {"t":"ellipse","c":"F","cx":17,"cy":31,"rx":1,"ry":1}],'''),
 # 6 rods: the south and east spokes jog off the straight axes
 (''' {"t":"road","pts":[[36,9],[36,34]],"w":5},
 {"t":"road","pts":[[18,21],[54,21]],"w":5},''',
  ''' {"t":"road","pts":[[36,9],[36,26],[37,30],[37,34]],"w":5},
 {"t":"road","pts":[[18,21],[44,21],[48,22],[54,22]],"w":5},'''),
])
