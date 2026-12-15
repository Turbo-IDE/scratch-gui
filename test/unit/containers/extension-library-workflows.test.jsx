import {
    ExtensionLibrary,
    fetchLibrary,
    fetchMarketplaceLibrary
} from '../../../src/containers/extension-library.jsx';

const response = (ok, data, status = 200) => ({
    ok,
    status,
    json: () => Promise.resolve(data)
});

const sharkpoolCatalog = {
    'extensions': {
        'Sharktilities': {
            desc: 'Various utility blocks',
            creator: 'SharkPool',
            url: 'Sharktilities.js',
            banner: 'Sharktilities.svg',
            tags: ['Utility', 'Math']
        },
        'Tune-Shark-V3': {
            desc: 'Advanced Audio Engine',
            creator: 'SharkPool',
            url: 'Tune-Shark-V3.js',
            banner: 'Tune-Shark-V3.svg',
            tags: ['Sound']
        },
        'Example': {
            desc: '',
            creator: 'SharkPool',
            url: 'Example.js',
            banner: 'Example.svg',
            tags: ['All']
        },
        'Old-Extension': {
            desc: 'Deprecated',
            creator: 'SharkPool',
            url: 'Old-Extension.js',
            banner: 'Old-Extension.svg',
            tags: ['Utility'],
            isDeprecated: true
        },
        'Penguin-Only': {
            desc: 'PenguinMod only',
            creator: 'SharkPool',
            url: 'Penguin-Only.js',
            banner: 'Penguin-Only.svg',
            tags: ['PenguinMod Only']
        }
    },
    'extension-tags': ['Utility', 'Sound'],
    'site': {'is up': true}
};

const dispatchFetch = overrides => jest.fn(url => {
    const source = String(url);
    if (source.includes('extensions.turbowarp.org')) {
        return Promise.resolve(overrides.turbowarp || response(true, {
            extensions: [{id: 'tw-test', name: 'TW Test', slug: 'tw-test'}]
        }));
    }
    if (source.includes('extensions.mistium.com')) {
        return Promise.resolve(overrides.mistium || response(true, {extensions: []}));
    }
    if (source.includes('Extension-Keys')) {
        return Promise.resolve(overrides.sharkpool || response(true, sharkpoolCatalog));
    }
    return Promise.resolve(overrides.marketplace || response(true, {ok: true, extensions: []}));
});

describe('extension gallery loading', () => {
    afterEach(() => {
        global.fetch.mockRestore();
    });

    test('keeps TurboWarp extensions when the Mistium catalog fails', async () => {
        global.fetch = dispatchFetch({mistium: response(false, null, 503)});

        const gallery = await fetchLibrary();

        expect(gallery.map(item => item.extensionId)).toContain('tw-test');
    });

    test('reports an error only when every remote catalog fails', async () => {
        const failed = () => response(false, null, 500);
        global.fetch = dispatchFetch({
            turbowarp: failed(),
            mistium: failed(),
            sharkpool: failed(),
            marketplace: failed()
        });

        await expect(fetchLibrary()).rejects.toThrow('TurboWarp extensions');
    });

    test('uses the marketplace author as the extension credit', async () => {
        global.fetch = dispatchFetch({
            marketplace: response(true, {
                ok: true,
                extensions: [{
                    extensionId: 'community-test',
                    name: 'Community Test',
                    author: 'Example Author',
                    extensionURL: 'https://example.com/community-test.js'
                }]
            })
        });

        const gallery = await fetchLibrary();

        expect(gallery.find(item => item.extensionId === 'community-test').credits)
            .toEqual(['Example Author']);
    });

    test('maps the SharkPool catalog and filters example, deprecated and PenguinMod-only entries', async () => {
        global.fetch = dispatchFetch({});

        const gallery = await fetchLibrary();
        const sharkpool = gallery.filter(item => item.source === 'sharkpool');

        expect(sharkpool.map(item => item.extensionId)).toEqual(['Sharktilities', 'Tune-Shark-V3']);
        expect(sharkpool[0]).toMatchObject({
            name: 'Sharktilities',
            nameTranslations: {},
            description: 'Various utility blocks',
            descriptionTranslations: {},
            extensionURL: 'https://sharkpool-sp.github.io/SharkPools-Extensions/extension-code/Sharktilities.js',
            iconURL: 'https://sharkpool-sp.github.io/SharkPools-Extensions/extension-thumbs/Sharktilities.svg',
            credits: ['SharkPool']
        });
        expect(sharkpool[0].tags).toEqual(['sharkpool', 'Utility', 'Math']);
        expect(sharkpool[1].name).toBe('Tune Shark V3');
    });

    test('keeps the other galleries when the SharkPool catalog fails', async () => {
        global.fetch = dispatchFetch({sharkpool: response(false, null, 503)});

        const gallery = await fetchLibrary();

        expect(gallery.map(item => item.extensionId)).toContain('tw-test');
        expect(gallery.filter(item => item.source === 'sharkpool')).toEqual([]);
    });

    test('loads the store catalog without waiting for the other extension galleries', async () => {
        global.fetch = jest.fn().mockResolvedValue(response(true, {
            ok: true,
            extensions: [{
                extensionId: 'community-test',
                name: 'Community Test',
                author: 'Example Author',
                extensionURL: 'https://turboshare.org.uk/api/extensions/marketplace/source/example'
            }]
        }));

        const gallery = await fetchMarketplaceLibrary();

        expect(global.fetch).toHaveBeenCalledTimes(1);
        expect(global.fetch.mock.calls[0][0]).toBe('https://turboshare.org.uk/api/extensions/marketplace');
        expect(gallery.map(item => item.extensionId)).toEqual(['community-test']);
    });
});

describe('extension selection', () => {
    const createLibrary = extensionManager => {
        const library = Object.create(ExtensionLibrary.prototype);
        library.loadingExtensions = new Set();
        library._isMounted = true;
        library.state = {loadingExtensionId: null};
        library.setState = state => {
            library.state = {...library.state, ...state};
        };
        library.props = {
            onShowExtensionError: jest.fn(),
            onCategorySelected: jest.fn(),
            vm: {extensionManager}
        };
        return library;
    };

    test('contains load failures and shows the app error alert', async () => {
        const onShowExtensionError = jest.fn();
        const library = createLibrary({
            isExtensionLoaded: () => false,
            loadExtensionURL: jest.fn(() => Promise.reject(new Error('load failed')))
        });
        library.props.onShowExtensionError = onShowExtensionError;

        await expect(library.handleItemSelect({
            extensionId: 'example',
            extensionURL: 'https://example.com/extension.js'
        })).resolves.toBe(false);

        expect(onShowExtensionError).toHaveBeenCalledTimes(1);
        expect(library.loadingExtensions.size).toBe(0);
        expect(library.state.loadingExtensionId).toBeNull();
    });

    test('selects the category by the id the VM registered, not the catalog placeholder', async () => {
        const loadedExtensions = new Map();
        let loadingDuringLoad = null;
        const library = createLibrary({
            isExtensionLoaded: () => false,
            loadExtensionURL: jest.fn(() => {
                loadingDuringLoad = library.state.loadingExtensionId;
                loadedExtensions.set('SharkPoolSharktilities', 'unsandboxed.0.SharkPoolSharktilities');
                return Promise.resolve();
            })
        });
        library.props.vm.extensionManager._loadedExtensions = loadedExtensions;

        await expect(library.handleItemSelect({
            extensionId: 'Sharktilities',
            extensionURL: 'https://sharkpool-sp.github.io/SharkPools-Extensions/extension-code/Sharktilities.js',
            source: 'sharkpool'
        })).resolves.toBe(true);

        expect(loadingDuringLoad).toBe('Sharktilities');
        expect(library.props.onCategorySelected).toHaveBeenCalledWith('SharkPoolSharktilities');
        expect(library.state.loadingExtensionId).toBeNull();
        expect(library.loadingExtensions.size).toBe(0);
    });

    test('ignores another selection while an extension is loading', async () => {
        let finishLoading;
        const loadExtensionURL = jest.fn(() => new Promise(resolve => {
            finishLoading = resolve;
        }));
        const library = createLibrary({
            isExtensionLoaded: () => false,
            loadExtensionURL
        });

        const pending = library.handleItemSelect({
            extensionId: 'first',
            extensionURL: 'https://example.com/first.js'
        });
        const ignored = library.handleItemSelect({
            extensionId: 'second',
            extensionURL: 'https://example.com/second.js'
        });

        expect(ignored).toBeUndefined();
        expect(loadExtensionURL).toHaveBeenCalledTimes(1);

        finishLoading();
        await expect(pending).resolves.toBe(true);
        expect(library.state.loadingExtensionId).toBeNull();
    });
});

describe('extension library rendering', () => {
    // Regression: gallery items without nameTranslations/descriptionTranslations
    // crashed the whole panel with "Cannot read properties of undefined (reading 'en')"
    // when the library opened with a loaded gallery containing SharkPool items.
    test('renders gallery items that have no translation fields', () => {
        const library = Object.create(ExtensionLibrary.prototype);
        library.state = {
            gallery: [{
                extensionId: 'Sharktilities',
                name: 'Sharktilities',
                description: 'Various utility blocks',
                extensionURL: 'https://sharkpool-sp.github.io/SharkPools-Extensions/extension-code/Sharktilities.js',
                source: 'sharkpool',
                tags: ['sharkpool']
            }],
            galleryError: null,
            galleryTimedOut: false,
            submitOpen: false,
            loadingExtensionId: null
        };
        library.props = {
            intl: {
                locale: 'en',
                formatMessage: message => message.defaultMessage
            },
            storeOnly: false,
            visible: true,
            vm: {extensionManager: {isExtensionLoaded: () => false}},
            onRequestClose: jest.fn(),
            onOpenCustomExtensionModal: jest.fn(),
            onOpenExtensionStore: jest.fn(),
            onShowExtensionError: jest.fn()
        };

        let data;
        expect(() => {
            const element = library.render();
            data = element.props.children[0].props.data;
        }).not.toThrow();

        const sharkpool = data.find(item => item && item.extensionId === 'Sharktilities');
        expect(sharkpool).toMatchObject({
            name: 'Sharktilities',
            description: 'Various utility blocks',
            source: 'sharkpool'
        });
    });
});
