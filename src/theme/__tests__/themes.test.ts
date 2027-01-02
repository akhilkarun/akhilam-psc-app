import {
  DEFAULT_THEME_ID,
  THEME_DEFINITIONS,
  THEME_IDS,
  isValidThemeId,
  resolveThemeId,
} from '../themes';

describe('Multi-Theme Personalisation System', () => {
  it('defaults to akhilam_logo and exposes all six themes', () => {
    expect(DEFAULT_THEME_ID).toBe('akhilam_logo');
    expect(THEME_IDS).toEqual([
      'akhilam_logo',
      'deep_academic_blue',
      'clean_white_orange',
      'malabar_teal',
      'academic_navy',
      'kerala_forest',
    ]);
  });

  it('defines exact brand hex colours for all three themes', () => {
    expect(THEME_DEFINITIONS.malabar_teal.light.primary).toBe('#0F4C5C');
    expect(THEME_DEFINITIONS.malabar_teal.light.accent).toBe('#B87A14');
    expect(THEME_DEFINITIONS.malabar_teal.light.canvas).toBe('#FAF8F4');
    expect(THEME_DEFINITIONS.malabar_teal.light.secondaryBrand).toBe('#2BA7A4');
    expect(THEME_DEFINITIONS.malabar_teal.light.surface).toBe('#FFFFFF');

    expect(THEME_DEFINITIONS.academic_navy.light.primary).toBe('#1B365D');
    expect(THEME_DEFINITIONS.academic_navy.light.accent).toBe('#B45309');
    expect(THEME_DEFINITIONS.academic_navy.light.canvas).toBe('#F9F9F7');
    expect(THEME_DEFINITIONS.academic_navy.light.secondaryBrand).toBe('#4B83D4');
    expect(THEME_DEFINITIONS.academic_navy.light.surface).toBe('#FFFFFF');

    expect(THEME_DEFINITIONS.kerala_forest.light.primary).toBe('#1F4D3A');
    expect(THEME_DEFINITIONS.kerala_forest.light.accent).toBe('#C07A28');
    expect(THEME_DEFINITIONS.kerala_forest.light.canvas).toBe('#FAF8F2');
    expect(THEME_DEFINITIONS.kerala_forest.light.secondaryBrand).toBe('#8EAF82');
    expect(THEME_DEFINITIONS.kerala_forest.light.surface).toBe('#FFFFFF');
  });

  it('safely validates and falls back invalid or missing theme IDs', () => {
    expect(isValidThemeId('malabar_teal')).toBe(true);
    expect(isValidThemeId('academic_navy')).toBe(true);
    expect(isValidThemeId('kerala_forest')).toBe(true);
    expect(isValidThemeId('unknown_theme')).toBe(false);
    expect(isValidThemeId(null)).toBe(false);
    expect(isValidThemeId(undefined)).toBe(false);

    expect(resolveThemeId('academic_navy')).toBe('academic_navy');
    expect(resolveThemeId('kerala_forest')).toBe('kerala_forest');
    expect(resolveThemeId('invalid')).toBe('akhilam_logo');
    expect(resolveThemeId(undefined)).toBe('akhilam_logo');
    expect(resolveThemeId(null)).toBe('akhilam_logo');
  });

  it('ensures light and dark palettes share the exact same semantic keys', () => {
    const referenceKeys = Object.keys(THEME_DEFINITIONS.malabar_teal.light).sort();
    for (const id of THEME_IDS) {
      const def = THEME_DEFINITIONS[id];
      expect(Object.keys(def.light).sort()).toEqual(referenceKeys);
      expect(Object.keys(def.dark).sort()).toEqual(referenceKeys);
      expect(def.light.statusBarStyle).toBe('dark');
      expect(def.dark.statusBarStyle).toBe('light');
    }
  });
});
