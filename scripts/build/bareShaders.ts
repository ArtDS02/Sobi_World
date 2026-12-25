// The player build holds no web address (spec §13.2, checks.ts). three's FXAA shader keeps two reading links in its comments, and a
// shader is a string the minifier leaves alone: drop those comment lines.
import type { Plugin } from 'vite';

export const withoutLinkComments = (code: string): string => code.replace(/^[ \t]*\/\/[ \t]*https?:\/\/\S*[ \t]*\r?\n/gm, '');

export const bareShaders = (): Plugin => ({
  name: 'bare-shaders',
  apply: 'build',
  transform: (code, id) => (/three[\\/]examples[\\/]jsm[\\/]shaders[\\/]/.test(id) ? { code: withoutLinkComments(code), map: null } : null),
});
