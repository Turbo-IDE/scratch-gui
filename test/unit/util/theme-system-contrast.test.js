describe('system contrast preferences', () => {
    const originalMatchMedia = window.matchMedia;
    afterEach(() => {
        window.matchMedia = originalMatchMedia;
        localStorage.clear();
    });

    test.each([false, true])('high contrast with browser dark preference %s keeps the default light theme', dark => {
        jest.resetModules();
        window.matchMedia = query => ({matches: query.includes('contrast') || dark});
        const {detectTheme, applyThemeVisuals} = require('../../../src/lib/themes/themePersistance');
        const theme = detectTheme();
        expect(theme.gui).toBe('light');
        expect(theme.blocks).toBe('high-contrast');
        expect(() => applyThemeVisuals(theme)).not.toThrow();
    });
});
