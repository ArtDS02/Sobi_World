def sub(path, pairs):
    s = open(path, encoding="utf8", newline="").read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, a, s.count(a))
        s = s.replace(a, b)
    open(path, "w", encoding="utf8", newline="").write(s)
P = "docs/maps/atlas/plans/"
sub(P + "zone_turtle.json", [
 ('{"id":"b","x":7,"y":22,"type":"wood"},', '{"id":"b","x":63,"y":5,"type":"wood"},'),
 (',\n   {"id":"d","x":63,"y":5,"type":"wood"}],', '],'),
])
sub(P + "zone_darklamp.json", [
 ('{"t":"rect","c":".","x":47,"y":2,"w":12,"h":3}', '{"t":"rect","c":".","x":47,"y":2,"w":9,"h":3}'),
 ('{"t":"rect","c":".","x":50,"y":30,"w":11,"h":4}', '{"t":"rect","c":".","x":50,"y":30,"w":9,"h":4}'),
])
sub(P + "zone_storm.json", [
 ('{"t":"ellipse","c":".","cx":22,"cy":28,"rx":5,"ry":3}', '{"t":"ellipse","c":".","cx":22,"cy":28,"rx":4,"ry":2}'),
 (' {"t":"outline","c":"F","x":6,"y":6,"w":13,"h":13,"th":1},', ' {"t":"rect","c":",","x":6,"y":6,"w":13,"h":13},'),
])
sub(P + "zone_sleepless.json", [
 ('{"t":"steps","x":24,"y":8,"dir":"S","w":3,"d":3},{"t":"steps","x":32,"y":8,"dir":"S","w":3,"d":3},', '{"t":"steps","x":23,"y":8,"dir":"S","w":5,"d":3},{"t":"steps","x":33,"y":8,"dir":"S","w":5,"d":3},'),
])

sub(P + "zone_sleepless.json", [('"cx":36,"cy":27,"rx":33,"ry":14', '"cx":36,"cy":28,"rx":33,"ry":14')])
