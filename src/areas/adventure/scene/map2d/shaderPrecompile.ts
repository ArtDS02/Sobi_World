// The painted map's own shaders take the graphics driver 3 to 5 seconds the first time (measured on Rạn San Hô, 2026-12-25), and
// Phaser waits for each one with the whole game standing still. This hands the same sources to the driver ahead of time, as soon as
// the Adventure opens, and only asks whether it is done (KHR_parallel_shader_compile), which never blocks. When Phaser then
// makes its pipelines, the browser has the finished programs in its cache.
import * as Phaser from 'phaser';
import { COVER_FRAG } from './coverPipeline';
import { FX_FRAG } from './fxGlsl';
import { MIST_FRAG } from './mistFx';
import { WATER_FRAG } from './waterPipeline';

const POLL_MS = 25;
/** A driver that never answers must not keep the map away: Phaser then compiles them itself, as before. */
const GIVE_UP_MS = 15_000;

type Compiled = { shaders: { program: { vertexSource: string } }[] };

let done: Promise<void> | null = null;

async function compile(renderer: Phaser.Renderer.WebGL.WebGLRenderer): Promise<void> {
  const gl = renderer.gl;
  const parallel = gl.getExtension('KHR_parallel_shader_compile') as { COMPLETION_STATUS_KHR: number } | null;
  const vertex = (renderer.pipelines.get(Phaser.Renderer.WebGL.Pipelines.SINGLE_PIPELINE) as unknown as Compiled | undefined)?.shaders[0]?.program.vertexSource;
  if (!parallel || !vertex) return;
  const programs = [COVER_FRAG, FX_FRAG, MIST_FRAG, WATER_FRAG].map((fragment) => {
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    return program;
  });
  const until = performance.now() + GIVE_UP_MS;
  const busy = () => !gl.isContextLost() && programs.some((p) => !gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR));
  while (performance.now() < until && busy()) await new Promise((next) => setTimeout(next, POLL_MS));
}

/** Resolves when the painted map's shaders can be made without a stop (once per session; at once when the device cannot tell). */
export function precompileShaders(game: Phaser.Game): Promise<void> {
  const renderer = game.renderer;
  if (!(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return Promise.resolve();
  done ??= compile(renderer).catch(() => undefined);
  return done;
}
