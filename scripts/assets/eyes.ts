// Eye boxes for species the auto detector of eyelids.ts cannot read (glasses, masks, visors,
// costume eyes, eyes already drawn closed). Pixel boxes on the 512² idle frame, near eye first.
// `wakeIsIdle`: the idle has closed happy / crying eyes, so the wake frame is the idle.
// A species not listed here uses detectEyes(); `extra` adds boxes to what the detector found and
// `drop` removes detected boxes whose top-left lies inside the given box (false positives).
import type { Box, EyeSpec } from './eyelids';

export interface EyeOverride {
  eyes?: readonly EyeSpec[];
  extra?: readonly EyeSpec[];
  drop?: readonly Box[];
  wakeIsIdle?: boolean;
  /** No visible eye shape to replace, for example closed lids or opaque lenses. */
  closedInIdle?: boolean;
}

const mask = (...box: Box): EyeSpec => ({ box, mode: 'mask' });
const oval = (...box: Box): EyeSpec => ({ box, mode: 'oval' });

export const EYE_OVERRIDES: Record<string, EyeOverride> = {
  // The pale lower iris on the repainted near eyes falls outside the dark-pupil detector.
  pig_knight: { eyes: [oval(289, 218, 332, 264), mask(363, 211, 381, 239)] },
  pig_watermelon: { eyes: [oval(307, 188, 365, 247), mask(406, 181, 428, 218)] },
  pig_pumpkin: { closedInIdle: true },
  pig_ong_dia: { closedInIdle: true },
  // A shadow on the fishing vest can read as a third eye beside the two on the face.
  pig_fisherman: { drop: [[175, 261, 228, 320]] },
  pig_coffee: { drop: [[300, 280, 400, 360]] },
  pig_snowman: { eyes: [
    mask(301, 148, 353, 204),
    { ...oval(394, 135, 421, 179), grow: 1, skinAt: [385, 140] },
  ] },
  pig_crybaby: { closedInIdle: true },
  // The curl of the tail and the tip of the ear read as eyes.
  pig_crystal: { drop: [[80, 130, 180, 220], [410, 80, 490, 180]] },
  pig_party: { closedInIdle: true },
  pig_teacher: { eyes: [
    { ...oval(278, 214, 325, 259), grow: 1 },
    { ...oval(355, 211, 384, 246), grow: 1 },
  ] },
  pig_business: { eyes: [oval(303, 190, 359, 246), mask(400, 183, 423, 219)] },
  pig_grandpa: { closedInIdle: true },
  pig_tet: { eyes: [
    { ...oval(299, 205, 343, 255), grow: 1, skinAt: [348, 218] },
    { ...oval(369, 197, 397, 242), grow: 1, skinAt: [359, 210] },
  ] },
  pig_lan: { eyes: [
    { ...oval(308, 222, 352, 285), grow: 1, skinAt: [354, 242] },
    { ...oval(383, 220, 407, 258), grow: 1, skinAt: [378, 242] },
  ] },
  pig_banh_chung: { drop: [[263, 212, 295, 252]] },
  pig_ghost: { eyes: [
    { ...oval(272, 169, 326, 241), grow: 1, skinAt: [329, 205] },
    mask(359, 172, 378, 202),
  ] },
  pig_lazy: { eyes: [oval(282, 186, 335, 237), mask(373, 179, 397, 208)] },
  pig_pirate: { eyes: [oval(278, 240, 321, 283), mask(349, 235, 366, 264)] },
  pig_ninja: { eyes: [
    { ...oval(286, 187, 337, 230), grow: 1 },
    { ...oval(376, 177, 400, 211), grow: 1 },
  ] },
  pig_surfer: { eyes: [
    { ...oval(294, 182, 346, 229), grow: 1, skinAt: [353, 197] },
    { ...oval(385, 172, 409, 211), grow: 1, skinAt: [380, 188] },
  ] },
  pig_diver: { eyes: [
    { ...oval(302, 184, 345, 235), grow: 1, skinAt: [353, 195] },
    { ...oval(382, 184, 414, 231), grow: 1, skinAt: [369, 198] },
  ] },
  pig_mecha: { eyes: [
    { ...oval(329, 208, 366, 246), grow: 1, skinAt: [322, 205] },
    { ...oval(415, 204, 437, 236), grow: 1, skinAt: [405, 204] },
  ] },
  // The mechanical lens remains visible when the organic eye closes.
  pig_cyborg: { eyes: [{ ...oval(398, 185, 422, 222), grow: 1 }] },
  pig_rich: { closedInIdle: true },
  pig_warbot: { eyes: [
    { ...oval(237, 198, 290, 260), grow: 1, skinAt: [300, 212] },
    { ...oval(317, 198, 371, 261), grow: 1, skinAt: [308, 201] },
  ] },
  pig_robot: { eyes: [
    { ...oval(286, 220, 337, 270), grow: 1, skinAt: [345, 223] },
    { ...oval(375, 222, 414, 270), grow: 1, skinAt: [370, 222] },
  ] },
  pig_ufo: { eyes: [mask(258, 214, 276, 238), mask(298, 196, 314, 218)] },
  pig_sleepy: { closedInIdle: true },
  pig_angry: { eyes: [
    { ...oval(270, 230, 315, 275), grow: 1 },
    { ...oval(344, 221, 366, 251), grow: 1 },
  ] },
  pig_oni: { eyes: [
    { ...oval(292, 197, 344, 252), grow: 1 },
    { ...oval(379, 189, 405, 229), grow: 1 },
  ] },
  pig_zombie: { drop: [[99, 272, 130, 308]] },
  pig_galaxy: { eyes: [
    { ...oval(291, 184, 346, 246), grow: 1, skinAt: [359, 187] },
    { ...oval(386, 171, 415, 219), grow: 1, skinAt: [374, 185] },
  ] },
  pig_bee: { drop: [[140, 180, 220, 270]] },
  pig_penguin: { eyes: [
    mask(294, 186, 349, 244),
    { ...oval(389, 172, 420, 220), grow: 1, skinAt: [382, 181] },
  ] },
  pig_tiger: { eyes: [
    { ...oval(298, 188, 353, 250), grow: 1, skinAt: [362, 192] },
    { ...oval(393, 174, 420, 220), grow: 1 },
  ] },
  pig_panda: { eyes: [
    { ...oval(297, 187, 356, 250), grow: 1, skinAt: [358, 229], lightInk: true },
    mask(397, 175, 423, 218),
  ] },
};
