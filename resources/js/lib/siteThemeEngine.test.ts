import test from 'node:test';
import assert from 'node:assert/strict';
import {
    DEFAULT_SITE_THEME_CONFIG,
    SITE_THEME_PRESETS,
    deriveCompleteThemePalette,
    ensureSurfaceReadableInk,
    isLightHexColor,
    isPublicCatalogPath,
    normalizeHexColor,
    resolvePublicCatalogPolarity,
    sanitizeLegacyThemeConfig,
    toggleThemePolarity,
} from './siteThemeEngine';

test('DEFAULT_SITE_THEME_CONFIG uses refined non-neon architectural palette', () => {
    assert.equal(DEFAULT_SITE_THEME_CONFIG.presetId, 'emerald_studio');
    assert.equal(DEFAULT_SITE_THEME_CONFIG.bgHex, '#0E1512');
    assert.equal(DEFAULT_SITE_THEME_CONFIG.primaryHex, '#84B596');
    assert.equal(DEFAULT_SITE_THEME_CONFIG.accentHex, '#C7A35A');
    assert.equal(isLightHexColor(DEFAULT_SITE_THEME_CONFIG.bgHex), false);
});

test('deriveCompleteThemePalette exposes contrast-safe foreground inks for both light and dark modes', () => {
    const darkDerived = deriveCompleteThemePalette(SITE_THEME_PRESETS[0].config);
    assert.equal(darkDerived.isLightBackground, false);
    assert.equal(isLightHexColor(darkDerived.vars['--site-primary-ink']), true);

    const lightDerived = deriveCompleteThemePalette(SITE_THEME_PRESETS[1].config);
    assert.equal(lightDerived.isLightBackground, true);
    assert.equal(isLightHexColor(lightDerived.vars['--site-primary-ink']), false);
    assert.equal(lightDerived.vars['--site-bg'], '#F6F4EF');
});

test('ensureSurfaceReadableInk adapts bright tones on light surfaces and deep tones on dark surfaces', () => {
    const adaptedOnLight = ensureSurfaceReadableInk('#84B596', true);
    assert.equal(isLightHexColor(adaptedOnLight), false);

    const adaptedOnDark = ensureSurfaceReadableInk('#1F4D3D', false);
    assert.equal(isLightHexColor(adaptedOnDark), true);
});

test('toggleThemePolarity flips smoothly between Light and Dark modes while keeping contrast valid', () => {
    const switchedToLight = toggleThemePolarity(DEFAULT_SITE_THEME_CONFIG);
    assert.equal(isLightHexColor(switchedToLight.bgHex), true);
    assert.equal(isLightHexColor(switchedToLight.primaryHex), false);
    assert.equal(switchedToLight.textHex, '#18201D');

    const switchedBackToDark = toggleThemePolarity(switchedToLight);
    assert.equal(isLightHexColor(switchedBackToDark.bgHex), false);
    assert.equal(isLightHexColor(switchedBackToDark.primaryHex), true);
    assert.equal(switchedBackToDark.textHex, '#F3F1EC');
});

test('sanitizeLegacyThemeConfig upgrades uncustomized legacy neon defaults while preserving custom themes', () => {
    const upgraded = sanitizeLegacyThemeConfig({
        primaryHex: '#B5E48C',
        bgHex: '#030B08',
        unifiedPanels: false,
    });
    assert.equal(upgraded.bgHex, DEFAULT_SITE_THEME_CONFIG.bgHex);
    assert.equal(upgraded.primaryHex, DEFAULT_SITE_THEME_CONFIG.primaryHex);
    assert.equal(upgraded.unifiedPanels, false);

    const preserved = sanitizeLegacyThemeConfig({
        presetId: 'custom',
        primaryHex: '#2563EB',
        bgHex: '#0F172A',
    });
    assert.equal(preserved.primaryHex, '#2563EB');
    assert.equal(preserved.bgHex, '#0F172A');
});

test('normalizeHexColor expands 3-char hex and rejects invalid strings cleanly', () => {
    assert.equal(normalizeHexColor('abc'), '#AABBCC');
    assert.equal(normalizeHexColor('invalid', '#1F4D3D'), '#1F4D3D');
});

test('public catalog polarity stays light by default regardless of unset/global values unless explicitly dark', () => {
    assert.equal(resolvePublicCatalogPolarity(null), 'light');
    assert.equal(resolvePublicCatalogPolarity(undefined), 'light');
    assert.equal(resolvePublicCatalogPolarity('light'), 'light');
    assert.equal(resolvePublicCatalogPolarity('invalid'), 'light');
    assert.equal(resolvePublicCatalogPolarity('dark'), 'dark');
});

test('isPublicCatalogPath distinguishes public catalog pages from operational panels', () => {
    assert.equal(isPublicCatalogPath('/'), true);
    assert.equal(isPublicCatalogPath('/discover'), true);
    assert.equal(isPublicCatalogPath('/events/teen-growth'), true);
    assert.equal(isPublicCatalogPath('/admin'), false);
    assert.equal(isPublicCatalogPath('/admin/leads'), false);
    assert.equal(isPublicCatalogPath('/dashboard'), false);
    assert.equal(isPublicCatalogPath('/panel/parent'), false);
    assert.equal(isPublicCatalogPath('/panel/coach'), false);
});
