# Monster import

Puts the approved corrupted drawings (`art_inbox/.codex/monsters/ket-qua/`, not tracked by git) into the game under the same art ids: rig parts, rig JSON, the six battle frames, the world-map picture.

```
python scripts/art/monsters/import_monsters.py --check KEY...
python scripts/art/monsters/import_monsters.py KEY...
```

Add one entry per monster to `monsters.json` (fields: docstring of the script). Size is not set per monster: it comes from the rank of the enemy group (decision 090). The import measures the new pictures into `content/adventure/art_extents.json` (`npx tsx scripts/assets/extents.ts`).

The forest, mountain and coast mimics have their own art ids (`enemy_mimic_forest` rig copied from the boar, the other two from the forest mimic); only the ruins mimic still uses `enemy_mimic`.

The Sea monsters have no rigs of their own: each borrows one (`rigFrom`) from the rock beetle, gale sparrow, tide wraith, forest mimic or old treant.

Not covered: a new art id needs its manifest rows, size and rig import (`src/systems/animation/rigs.ts`) first.

`moves` names extra rig poses (the cliff hawk's flying cycle `move1`–`move3`). The import stops if the rig has a pose the entry does not cover, so no old drawing is left behind.
