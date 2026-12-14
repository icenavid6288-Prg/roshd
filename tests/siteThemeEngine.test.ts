import test from 'node:test';
import assert from 'node:assert/strict';
import {
    DEFAULT_SITE_THEME_CONFIG,
    SITE_THEME_PRESETS,
    deriveCompleteThemePalette,
    getContrastTextHex,
    isValidHexInput,
    mixHexColors,
    normalizeHexColor,
} from '../resources/js/lib/siteThemeEngine';

test('normalizeHexColor handles 3-digit, 6-digit, missing hash, and invalid inputs', () => {
    assert.equal(normalizeHexColor('38bdf8'), '#38BDF8');
    assert.equal(normalizeHexColor('#a855f7'), '#A855F7');
    assert.equal(normalizeHexColor('#f0a'), '#FF00AA');
    assert.equal(normalizeHexColor('invalid-color', '#10B981'), '#10B981');
    assert.equal(isValidHexInput('#38BDF8'), true);
    assert.equal(isValidHexInput('38BDF8'), true);
    assert.equal(isValidHexInput('xyz123'), false);
});

test('deriveCompleteThemePalette computes CSS variables for custom hex color codes', () => {
    const custom = deriveCompleteThemePalette({
        presetId: 'custom',
        primaryHex: '38bdf8',
        accentHex: '#f472b6',
        bgHex: '#040B16',
        surfaceHex: '#0A192F',
        textHex: '#F8FAFC',
        unifiedPanels: true,
    });

    assert.equal(custom.isLightBackground, false);
    assert.equal(custom.vars['--site-primary'], '#38BDF8');
    assert.equal(custom.vars['--site-accent'], '#F472B6');
    assert.equal(custom.vars['--site-bg'], '#040B16');
    assert.equal(custom.vars['--site-surface'], '#0A192F');
    assert.equal(custom.vars['--color-brand-500'], '#38BDF8');
    assert.equal(custom.vars['--color-gold'], '#F472B6');
});

test('deriveCompleteThemePalette detects light backgrounds and adjusts contrast text', () => {
    const pearlPreset = SITE_THEME_PRESETS.find((p) => p.id === 'pearl_light');
    assert.ok(pearlPreset);

    const derived = deriveCompleteThemePalette(pearlPreset.config);
    assert.equal(derived.isLightBackground, true);
    assert.equal(getContrastTextHex('#F4F7F6'), '#121916');
    assert.equal(getContrastTextHex('#030B08'), '#F6F4EF');
});

test('mixHexColors blends two hex codes deterministically', () => {
    assert.equal(mixHexColors('#FFFFFF', '#000000', 0.5), '#808080');
    assert.equal(DEFAULT_SITE_THEME_CONFIG.primaryHex, '#84B596');
});
