# Monster import

Puts the approved corrupted drawings (`art_inbox/.codex/monsters/ket-qua/`, not tracked by git) into the game under the same art ids: rig parts, rig JSON, the six battle frames, the world-map picture.

```
python scripts/art/monsters/import_monsters.py --check KEY...
python scripts/art/monsters/import_monsters.py KEY...
```

Add one entry per monster to `monsters.json` (fields: docstring of the script). Battle size is not set here: `content/adventure/battle_fx.json` → `creatures.<art>.battleScale`, chosen after looking at a battle in game.

Not covered: a new art id still needs its manifest rows and sizes first. The forest mimic is one: the four zones' mimics share `enemy_mimic`, which has no rig.
