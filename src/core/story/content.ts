// content/story/cutscenes.json, validated once when first imported.
import raw from '../../../content/story/cutscenes.json';
import { cutscenesFileSchema, type Cutscene } from '../../../content/schemas/story/cutscenes';
import { loadContent } from '../content/load';

export type { Cutscene } from '../../../content/schemas/story/cutscenes';

export const CUTSCENES: readonly Cutscene[] = loadContent('story/cutscenes.json', cutscenesFileSchema, raw).scenes;
