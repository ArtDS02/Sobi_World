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

export const FILMS: Readonly<Record<string, MakePainter>> = {
  A01: paintA01, B01: paintB01, B02: paintB02, B03: paintB03, B04: paintB04,
  C01: paintC01, D01: paintD01, D02: paintD02, D03: paintD03, D04: paintD04,
};
