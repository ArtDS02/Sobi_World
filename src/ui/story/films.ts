// The drawing code of each film, by scene id (content/story/cutscenes.json); tests check that none is missing.
import type { MakePainter } from './painter';
import { paintA01 } from './sceneA01';
import { paintB01 } from './sceneB01';
import { paintB02 } from './sceneB02';
import { paintB03 } from './sceneB03';
import { paintB04 } from './sceneB04';
import { paintC01 } from './sceneC01';
import { paintD01 } from './sceneD01';
import { paintD02 } from './sceneD02';
import { paintD03 } from './sceneD03';
import { paintD04 } from './sceneD04';
import { paintD05 } from './sceneD05';
import { paintD06 } from './sceneD06';
import { paintD07 } from './sceneD07';
import { paintD08 } from './sceneD08';
import { paintE01 } from './sceneE01';
import { paintE02 } from './sceneE02';
import { paintE03 } from './sceneE03';
import { paintE04 } from './sceneE04';
import { paintE05 } from './sceneE05';
import { paintE06 } from './sceneE06';
import { paintE07 } from './sceneE07';
import { paintE08 } from './sceneE08';

export const FILMS: Readonly<Record<string, MakePainter>> = {
  A01: paintA01, B01: paintB01, B02: paintB02, B03: paintB03, B04: paintB04, C01: paintC01,
  D01: paintD01, D02: paintD02, D03: paintD03, D04: paintD04, D05: paintD05, D06: paintD06, D07: paintD07, D08: paintD08,
  E01: paintE01, E02: paintE02, E03: paintE03, E04: paintE04, E05: paintE05, E06: paintE06, E07: paintE07, E08: paintE08,
};
