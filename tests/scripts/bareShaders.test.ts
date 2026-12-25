import { describe, expect, it } from 'vitest';
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js';
import { withoutLinkComments } from '../../scripts/build/bareShaders';

describe('the player build holds no web address', () => {
  it('drops the link comments of a shader and nothing else', () => {
    expect(withoutLinkComments('a;\n\t// https://x.org/a.pdf\nb; // see c\n')).toBe('a;\nb; // see c\n');
    const bare = withoutLinkComments(FXAAShader.fragmentShader);
    expect(bare).not.toMatch(/https?:/);
    expect(bare).toContain('void main()');
  });
});
