import { describe, expect, it } from 'vitest';
import pkgJson from '../package.json?raw';

describe('Tailwind entry for consumers (v0.5.1)', () => {
  // Isi CSS (`@custom-variant dark`) diverifikasi di aplikasi konsumen: Vitest tidak memuat CSS.
  it('exports and publishes the Tailwind entry next to the tokens', () => {
    const pkg = JSON.parse(pkgJson) as { exports: Record<string, string>; files: string[] };
    expect(pkg.exports['./tailwind.css']).toBe('./src/theme/tailwind.css');
    expect(pkg.exports['./tokens.css']).toBe('./src/theme/tokens.css');
    expect(pkg.files).toEqual(expect.arrayContaining(['src/theme/tokens.css', 'src/theme/tailwind.css']));
  });
});
