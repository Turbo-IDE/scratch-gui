import isTrustedExtensionUrl, {isGalleryExtensionUrl} from '../../../src/lib/trusted-extension.js';

describe('trusted extension urls', () => {
    test('trusts the TurboWarp and Mistium galleries', () => {
        expect(isGalleryExtensionUrl('https://extensions.turbowarp.org/runtime-options.js')).toBe(true);
        expect(isGalleryExtensionUrl('https://extensions.mistium.com/featured/widget.js')).toBe(true);
    });

    test('trusts SharkPool extension code under its repo path only', () => {
        expect(isGalleryExtensionUrl(
            'https://sharkpool-sp.github.io/SharkPools-Extensions/extension-code/Sharktilities.js'
        )).toBe(true);
        expect(isTrustedExtensionUrl(
            'https://sharkpool-sp.github.io/SharkPools-Extensions/extension-code/Sharktilities.js'
        )).toBe(true);
        expect(isGalleryExtensionUrl(
            'https://sharkpool-sp.github.io/SharkPools-Extensions/extension-thumbs/Sharktilities.svg'
        )).toBe(false);
        expect(isGalleryExtensionUrl('https://sharkpool-sp.github.io/someone-else/extension.js')).toBe(false);
        expect(isGalleryExtensionUrl('https://sharkpool-sp.github.io/SharkPools-Extensions-Evil/x.js')).toBe(false);
    });

    test('rejects non-string urls', () => {
        expect(isGalleryExtensionUrl(null)).toBe(false);
        expect(isGalleryExtensionUrl(undefined)).toBe(false);
        expect(isGalleryExtensionUrl(42)).toBe(false);
    });
});
