// The drawing code of each film, by scene id (content/story/cutscenes.json); tests check that none is missing.
import type { MakePainter } from './painter';
import { paintA01 } from './sceneA01';
import { paintB01 } from './sceneB01';
import { paintC01 } from './sceneC01';

export const FILMS: Readonly<Record<string, MakePainter>> = { A01: paintA01, B01: paintB01, C01: paintC01 };
