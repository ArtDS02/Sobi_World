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
import { paintF01 } from './sceneF01';
import { paintF02 } from './sceneF02';
import { paintF03 } from './sceneF03';
import { paintF04 } from './sceneF04';
import { paintF05 } from './sceneF05';
import { paintF06 } from './sceneF06';
import { paintF07 } from './sceneF07';
import { paintF08 } from './sceneF08';
import { paintG01 } from './sceneG01';
import { paintG02 } from './sceneG02';
import { paintG03 } from './sceneG03';
import { paintG04 } from './sceneG04';
import { paintG05 } from './sceneG05';
import { paintG06 } from './sceneG06';
import { paintG07 } from './sceneG07';
import { paintG08 } from './sceneG08';
import { paintH01 } from './sceneH01';

export const FILMS: Readonly<Record<string, MakePainter>> = {
  A01: paintA01, B01: paintB01, B02: paintB02, B03: paintB03, B04: paintB04, C01: paintC01,
  D01: paintD01, D02: paintD02, D03: paintD03, D04: paintD04, D05: paintD05, D06: paintD06, D07: paintD07, D08: paintD08,
  E01: paintE01, E02: paintE02, E03: paintE03, E04: paintE04, E05: paintE05, E06: paintE06, E07: paintE07, E08: paintE08,
  F01: paintF01, F02: paintF02, F03: paintF03, F04: paintF04, F05: paintF05, F06: paintF06, F07: paintF07, F08: paintF08,
  G01: paintG01, G02: paintG02, G03: paintG03, G04: paintG04, G05: paintG05, G06: paintG06, G07: paintG07, G08: paintG08,
  H01: paintH01,
};
