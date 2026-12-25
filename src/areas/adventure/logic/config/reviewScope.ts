// The disposable play-through of the Admin review page (decision 101): the shell names a map before the game starts, and the world is
// then a throw-away party standing on it. Since decision 107 every map is in the released game, so this no longer changes the content.
let trial: string | undefined;
export function selectTrial(mapId: string) {
  trial = mapId;
}
export const trialMap = () => trial;
