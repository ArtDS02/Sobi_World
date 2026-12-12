import sys
sys.path.insert(0, "art_inbox/agent-loop/new-map-layouts/U5b/v1")
def sub(path, pairs):
    s = open(path, encoding="utf8", newline="").read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, a, s.count(a))
        s = s.replace(a, b)
    open(path, "w", encoding="utf8", newline="").write(s)
P = "docs/maps/atlas/plans/"
sub(P + "zone_sleepless.json", [
 # 7 village: lake grows south / sideways
 ('{"t":"ellipse","c":"~","cx":36,"cy":27,"rx":32,"ry":13}', '{"t":"ellipse","c":"~","cx":36,"cy":27,"rx":33,"ry":14}'),
 # 8 hill: off-centre, uneven tiers with a crown-shaped top and an arc of stairs
 ('{"t":"plateau","rim8":true,"regs":[{"t":"rect","x":16,"y":2,"w":21,"h":22},{"t":"ellipse","cx":16,"cy":13,"rx":8,"ry":10},{"t":"ellipse","cx":36,"cy":13,"rx":8,"ry":10}]},',
  '{"t":"plateau","rim8":true,"regs":[{"t":"rect","x":16,"y":7,"w":21,"h":14},{"t":"ellipse","cx":26,"cy":11,"rx":11,"ry":9},{"t":"ellipse","cx":16,"cy":13,"rx":8,"ry":10},{"t":"ellipse","cx":36,"cy":13,"rx":8,"ry":10},{"t":"ellipse","cx":26,"cy":20,"rx":10,"ry":3}]},'),
 ('{"t":"plateau","rim8":true,"regs":[{"t":"rect","x":22,"y":8,"w":13,"h":14},{"t":"ellipse","cx":22,"cy":15,"rx":6,"ry":6},{"t":"ellipse","cx":34,"cy":15,"rx":6,"ry":6}]},',
  '{"t":"plateau","rim8":true,"regs":[{"t":"rect","x":22,"y":13,"w":13,"h":9},{"t":"ellipse","cx":28,"cy":13,"rx":7,"ry":5},{"t":"ellipse","cx":21,"cy":16,"rx":5,"ry":5},{"t":"ellipse","cx":35,"cy":16,"rx":5,"ry":5}]},'),
 ('{"t":"steps","x":28,"y":6,"dir":"S","w":9,"d":3},',
  '{"t":"steps","x":28,"y":6,"dir":"S","w":5,"d":4},{"t":"steps","x":24,"y":8,"dir":"S","w":3,"d":3},{"t":"steps","x":32,"y":8,"dir":"S","w":3,"d":3},'),
 # 9 shade: a clearing with a lane, and a pond, in the empty pockets
 (' {"t":"ellipse","c":"~","cx":17,"cy":10,"rx":6,"ry":4},',
  ' {"t":"ellipse","c":"~","cx":17,"cy":10,"rx":6,"ry":4},\n {"t":"ellipse","c":".","cx":23,"cy":26,"rx":4,"ry":3},\n {"t":"road","pts":[[14,26],[20,26]],"w":5},\n {"t":"ellipse","c":"~","cx":45,"cy":26,"rx":2,"ry":2},'),
])
sub(P + "zone_darklamp.json", [
 # 10 fountain: the north-east avenue leaves the disc; house block between them; the disc's north tip is cut
 (' {"t":"road","pts":[[37,8],[44,2]],"w":5},', ' {"t":"road","pts":[[47,14],[47,3]],"w":5},\n {"t":"rect","c":"#","x":36,"y":6,"w":9,"h":6},\n {"t":"rect","c":"#","x":30,"y":5,"w":7,"h":3},'),
 ('{"id":"b","x":38,"y":10,"k":"normal"', '{"id":"b","x":34,"y":10,"k":"normal"'),
 ('{"id":"e","x":40,"y":4,"k":"normal","e":["glass_moth","lamp_post_stork"]}', '{"id":"e","x":47,"y":5,"k":"normal","e":["glass_moth","lamp_post_stork"]}'),
 ('{"id":"n","x":42,"y":6,"k":"normal"', '{"id":"n","x":47,"y":9,"k":"normal"'),
 # 11 clock: brighter ring round the tower, a wide diagonal street, the east street bends
 (' {"t":"rect","c":".","x":24,"y":8,"w":14,"h":9},', ' {"t":"rect","c":",","x":24,"y":8,"w":14,"h":9},'),
 (' {"t":"road","pts":[[16,32],[24,27]],"w":3}],', ' {"t":"road","pts":[[16,32],[24,27]],"w":5}],'),
 (' {"t":"road","pts":[[40,1],[40,34]],"w":5},', ' {"t":"road","pts":[[40,1],[40,26],[44,30],[44,34]],"w":5},'),
 ('{"id":"m","x":40,"y":29,"k":"normal"', '{"id":"m","x":44,"y":29,"k":"normal"'),
])
sub(P + "zone_oldnew.json", [
 # 13 workshop: rough unhewn blocks and ridges in the big blocked areas, a short ramp at the entrance
 (' {"t":"rect","c":".","x":58,"y":14,"w":9,"h":6},',
  ' {"t":"rect","c":".","x":58,"y":14,"w":9,"h":6},\n {"t":"outline","c":"F","x":9,"y":15,"w":9,"h":4,"th":1},\n {"t":"rect","c":"F","x":21,"y":16,"w":5,"h":3},\n {"t":"outline","c":"F","x":28,"y":15,"w":6,"h":4,"th":1},\n {"t":"rect","c":"F","x":4,"y":22,"w":10,"h":1},\n {"t":"outline","c":"F","x":45,"y":15,"w":5,"h":4,"th":1},\n {"t":"rect","c":"F","x":46,"y":23,"w":4,"h":3},\n {"t":"rect","c":"F","x":44,"y":27,"w":6,"h":1},'),
 (' {"t":"steps","x":33,"y":11,"dir":"E","w":5,"d":5},', ' {"t":"steps","x":33,"y":1,"dir":"S","w":5,"d":3},\n {"t":"steps","x":33,"y":11,"dir":"E","w":5,"d":5},'),
 # 14 whirl: the two west bays shrink to small niches with a chest
 (' {"t":"ellipse","c":".","cx":11,"cy":8,"rx":7,"ry":5},', ' {"t":"ellipse","c":".","cx":12,"cy":8,"rx":5,"ry":4},'),
 (' {"t":"ellipse","c":".","cx":11,"cy":33,"rx":7,"ry":5},', ' {"t":"ellipse","c":".","cx":12,"cy":33,"rx":5,"ry":4},'),
 ('{"id":"j","x":8,"y":11,"k":"normal"', '{"id":"j","x":10,"y":11,"k":"normal"'),
 ('{"id":"k","x":8,"y":30,"k":"normal"', '{"id":"k","x":10,"y":30,"k":"normal"'),
 ('{"id":"b","x":6,"y":6,"type":"wood"},{"id":"c","x":6,"y":34,"type":"wood"}', '{"id":"b","x":8,"y":6,"type":"wood"},{"id":"c","x":8,"y":34,"type":"wood"}'),
 ('{"id":"a","x":5,"y":5,"w":6,"h":3,"look":"rock"},{"id":"b","x":5,"y":33,"w":6,"h":3,"look":"rock"}', '{"id":"a","x":11,"y":5,"w":5,"h":3,"look":"rock"},{"id":"b","x":11,"y":32,"w":5,"h":3,"look":"rock"}'),
 # 15 sunken: uneven yards, breached walls; 16 reef: the exit meets the reef's east patch
 ('{"id":"w","to":"map_coast_reef","side":"W","at":20,', '{"id":"w","to":"map_coast_reef","side":"W","at":15,'),
 (' {"t":"outline","c":"F","x":26,"y":10,"w":10,"h":8,"th":1},\n {"t":"rect","c":"~","x":27,"y":11,"w":8,"h":6},',
  ' {"t":"outline","c":"F","x":26,"y":10,"w":10,"h":7,"th":1},\n {"t":"rect","c":"~","x":27,"y":11,"w":8,"h":5},'),
 (' {"t":"outline","c":"F","x":51,"y":23,"w":10,"h":8,"th":1},\n {"t":"rect","c":".","x":52,"y":24,"w":8,"h":6},',
  ' {"t":"outline","c":"F","x":51,"y":23,"w":9,"h":8,"th":1},\n {"t":"rect","c":".","x":52,"y":24,"w":7,"h":6},'),
 (' {"t":"rect","c":".","x":60,"y":25,"w":2,"h":5}],', ' {"t":"rect","c":".","x":59,"y":25,"w":3,"h":5},\n {"t":"rect","c":".","x":25,"y":5,"w":2,"h":2},\n {"t":"rect","c":".","x":50,"y":13,"w":2,"h":2},\n {"t":"rect","c":".","x":15,"y":26,"w":2,"h":2}],'),
 (' {"t":"outline","c":"F","x":41,"y":2,"w":10,"h":8,"th":1},\n {"t":"rect","c":".","x":42,"y":3,"w":8,"h":6},',
  ' {"t":"outline","c":"F","x":41,"y":2,"w":10,"h":7,"th":1},\n {"t":"rect","c":".","x":42,"y":3,"w":8,"h":5},'),
 (' {"t":"rect","c":".","x":43,"y":9,"w":5,"h":2},', ' {"t":"rect","c":".","x":43,"y":8,"w":5,"h":3},'),
])
