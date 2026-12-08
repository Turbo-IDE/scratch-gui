import {TargetPane} from '../../../src/containers/target-pane.jsx';
import downloadBlob from '../../../src/lib/utils/download-blob';
import DragConstants from '../../../src/lib/constants/drag-constants';
import {handleFileUpload, spriteUpload, costumeUpload} from '../../../src/lib/file-uploader.js';

jest.mock('../../../src/lib/utils/download-blob', () => jest.fn());
jest.mock('../../../src/lib/file-uploader.js', () => ({
    handleFileUpload: jest.fn((fileInput, onload) => {
        const files = fileInput.files || [];
        if (files.length === 0) return 0;
        const file = files[0];
        const fileType = file.type || 'text/plain';
        const fileName = file.name.replace(/\.[^/.]+$/, '');
        onload(new ArrayBuffer(8), fileType, fileName, 0, 1);
        return 1;
    }),
    spriteUpload: jest.fn((buffer, fileType, fileName, vm, handleSprite, handleError) => {
        const isZip = fileType === '' || /^application\//.test(fileType);
        if (isZip) {
            handleSprite(new Uint8Array([1, 2, 3]));
        } else {
            handleError(`unexpected type ${fileType}`);
        }
    }),
    costumeUpload: jest.fn((buffer, fileType, vm, handleCostume) => {
        handleCostume([{
            md5: 'abc123.png',
            name: 'costume1',
            asset: {},
            dataFormat: 'png',
            bitmapResolution: 1,
            rotationCenterX: 0,
            rotationCenterY: 0
        }]);
    })
}));

const makeTargetPane = overrides => {
    const targetPane = Object.create(TargetPane.prototype);
    targetPane.exportingSprites = new Set();
    targetPane.deletingSprites = new Set();
    targetPane.props = {
        editingTarget: 'source',
        hoveredTarget: {sprite: 'target'},
        onReceivedBlocks: jest.fn(),
        onShowExportError: jest.fn(),
        onShowDeleteError: jest.fn(),
        onShowImportError: jest.fn(),
        onShowImporting: jest.fn(),
        onActivateTab: jest.fn(),
        intl: {formatMessage: msg => msg.defaultMessage},
        vm: {
            exportSprite: jest.fn(() => Promise.resolve(new Blob())),
            runtime: {
                getTargetById: jest.fn(() => ({getName: () => 'Sprite'}))
            }
        },
        ...overrides
    };
    return targetPane;
};

describe('target pane sprite export', () => {
    beforeEach(() => {
        downloadBlob.mockClear();
    });

    test('uses a safe filename and ignores duplicate clicks while exporting', async () => {
        let finishExport;
        const exportSprite = jest.fn(() => new Promise(resolve => {
            finishExport = resolve;
        }));
        const targetPane = makeTargetPane({
            vm: {
                exportSprite,
                runtime: {
                    getTargetById: () => ({getName: () => 'Cat: main/hero?'})
                }
            }
        });

        const firstExport = targetPane.handleExportSprite('cat');
        await targetPane.handleExportSprite('cat');
        expect(exportSprite).toHaveBeenCalledTimes(1);

        finishExport(new Blob());
        await firstExport;
        expect(downloadBlob).toHaveBeenCalledWith('Cat_ main_hero_.sprite3', expect.any(Blob));
    });

    test('shows an error when export fails', async () => {
        const onShowExportError = jest.fn();
        const targetPane = makeTargetPane({
            onShowExportError,
            vm: {
                exportSprite: jest.fn(() => Promise.reject(new Error('export failed'))),
                runtime: {
                    getTargetById: () => ({getName: () => 'Cat'})
                }
            }
        });

        await targetPane.handleExportSprite('cat');
        expect(onShowExportError).toHaveBeenCalledTimes(1);
        expect(downloadBlob).not.toHaveBeenCalled();
    });
});

describe('target pane sprite duplication', () => {
    test('shows a visible error when the VM rejects synchronously', async () => {
        const onShowImportError = jest.fn();
        const targetPane = makeTargetPane({
            onShowImportError,
            vm: {
                duplicateSprite: jest.fn(() => {
                    throw new Error('sprite disappeared');
                })
            }
        });

        await targetPane.handleDuplicateSprite('missing');

        expect(onShowImportError).toHaveBeenCalledTimes(1);
    });
});

describe('target pane sprite deletion', () => {
    test('creates an undo entry and ignores another click until the sprite disappears', () => {
        const restoreSprite = jest.fn(() => Promise.resolve());
        const dispatchUpdateRestore = jest.fn();
        const targetPane = makeTargetPane({
            dispatchUpdateRestore,
            sprites: {cat: {id: 'cat'}},
            vm: {deleteSprite: jest.fn(() => restoreSprite)}
        });

        expect(targetPane.handleDeleteSprite('cat')).toBe(true);
        expect(targetPane.handleDeleteSprite('cat')).toBe(false);
        expect(targetPane.props.vm.deleteSprite).toHaveBeenCalledTimes(1);
        expect(dispatchUpdateRestore).toHaveBeenCalledWith(expect.objectContaining({
            deletedItem: 'Sprite',
            restoreFun: expect.any(Function)
        }));

        const previousProps = targetPane.props;
        targetPane.props = {...targetPane.props, sprites: {}};
        targetPane.componentDidUpdate(previousProps);
        expect(targetPane.handleDeleteSprite('cat')).toBe(true);
    });

    test('shows a visible error and does not create undo when deletion fails', () => {
        const dispatchUpdateRestore = jest.fn();
        const onShowDeleteError = jest.fn();
        const targetPane = makeTargetPane({
            dispatchUpdateRestore,
            onShowDeleteError,
            vm: {
                deleteSprite: jest.fn(() => {
                    throw new Error('delete failed');
                })
            }
        });

        expect(targetPane.handleDeleteSprite('cat')).toBe(false);
        expect(onShowDeleteError).toHaveBeenCalledTimes(1);
        expect(dispatchUpdateRestore).not.toHaveBeenCalled();
    });
});

describe('target pane asset sharing', () => {
    test('shows a visible error when a dropped asset cannot be shared', async () => {
        const onShowImportError = jest.fn();
        const targetPane = makeTargetPane({
            onShowImportError,
            vm: {
                shareCostumeToTarget: jest.fn(() => Promise.reject(new Error('share failed')))
            }
        });

        await targetPane.handleDrop({
            dragType: DragConstants.COSTUME,
            index: 2
        });

        expect(onShowImportError).toHaveBeenCalledTimes(1);
    });

    test('only shows the block-sharing confirmation after the copy succeeds', async () => {
        const onReceivedBlocks = jest.fn();
        const onShowImportError = jest.fn();
        const targetPane = makeTargetPane({
            onReceivedBlocks,
            onShowImportError
        });
        targetPane.shareBlocks = jest.fn(() => Promise.reject(new Error('copy failed')));

        await targetPane.handleBlockDragEnd({blocks: {}});

        expect(onReceivedBlocks).not.toHaveBeenCalled();
        expect(onShowImportError).toHaveBeenCalledTimes(1);
    });
});

describe('target pane sprite upload progress', () => {
    test('ignores an upload click before the hidden input mounts', () => {
        const targetPane = makeTargetPane();

        expect(targetPane.handleFileUploadClick()).toBe(false);

        const click = jest.fn();
        targetPane.fileInput = {click};
        expect(targetPane.handleFileUploadClick()).toBe(true);
        expect(click).toHaveBeenCalledTimes(1);
    });

    test('closes the importing alert after a rejected file type', () => {
        const onCloseImporting = jest.fn();
        const onShowImportError = jest.fn();
        const targetPane = makeTargetPane({
            onCloseImporting,
            onShowImportError,
            onShowImporting: jest.fn()
        });
        const input = {
            files: [{
                contents: new ArrayBuffer(1),
                name: 'not-a-sprite.txt',
                type: 'text/plain'
            }],
            value: 'selected file'
        };

        targetPane.handleSpriteUpload({target: input});

        expect(onShowImportError).toHaveBeenCalledTimes(1);
        expect(onCloseImporting).toHaveBeenCalledTimes(1);
    });

    test('closes the importing alert for an empty selection', () => {
        const onCloseImporting = jest.fn();
        const targetPane = makeTargetPane({
            onCloseImporting,
            onShowImporting: jest.fn()
        });

        targetPane.handleSpriteUpload({target: {files: [], value: ''}});

        expect(onCloseImporting).toHaveBeenCalledTimes(1);
    });
});

const flushPromises = () => new Promise(resolve => setTimeout(resolve, 0));

describe('target pane sprite upload (image)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('PNG image creates empty sprite then adds costume without dropping', async () => {
        const onShowImportError = jest.fn();
        const onCloseImporting = jest.fn();
        const vm = {
            addSprite: jest.fn(() => Promise.resolve()),
            editingTarget: {id: 'new-sprite'},
            addCostume: jest.fn(() => Promise.resolve()),
            deleteCostume: jest.fn(),
            postSpriteInfo: jest.fn()
        };
        const targetPane = makeTargetPane({
            onShowImportError,
            onCloseImporting,
            onShowImporting: jest.fn(),
            vm
        });

        const input = {files: [{name: 'my-image.png', type: 'image/png'}], value: ''};
        targetPane.handleSpriteUpload({target: input});

        expect(handleFileUpload).toHaveBeenCalledTimes(1);
        expect(vm.addSprite).toHaveBeenCalledTimes(1);
        const spriteData = JSON.parse(vm.addSprite.mock.calls[0][0]);
        expect(spriteData.objName).toBe('my-image');
        expect(spriteUpload).not.toHaveBeenCalled();

        await flushPromises();

        expect(costumeUpload).toHaveBeenCalledTimes(1);
        expect(vm.addCostume).toHaveBeenCalledWith('abc123.png', expect.objectContaining({name: 'my-image'}), 'new-sprite');
        expect(vm.deleteCostume).not.toHaveBeenCalled();
        expect(vm.postSpriteInfo).toHaveBeenCalled();
        expect(onCloseImporting).toHaveBeenCalledTimes(1);
        expect(onShowImportError).not.toHaveBeenCalled();
    });

    test('multi-costume image drops the empty default costume', async () => {
        const onCloseImporting = jest.fn();
        const vm = {
            addSprite: jest.fn(() => Promise.resolve()),
            editingTarget: {id: 'new-sprite'},
            addCostume: jest.fn(() => Promise.resolve()),
            deleteCostume: jest.fn(),
            postSpriteInfo: jest.fn()
        };
        const targetPane = makeTargetPane({
            onCloseImporting,
            onShowImporting: jest.fn(),
            vm
        });
        costumeUpload.mockImplementation((buffer, fileType, vmArg, handleCostume) => {
            handleCostume([
                {md5: 'a.png', name: 'c1', asset: {}, dataFormat: 'png', bitmapResolution: 1, rotationCenterX: 0, rotationCenterY: 0},
                {md5: 'b.png', name: 'c2', asset: {}, dataFormat: 'png', bitmapResolution: 1, rotationCenterX: 0, rotationCenterY: 0}
            ]);
        });

        const input = {files: [{name: 'anim.gif', type: 'image/gif'}], value: ''};
        targetPane.handleSpriteUpload({target: input});

        await flushPromises();

        expect(vm.addCostume).toHaveBeenCalledTimes(2);
        expect(vm.deleteCostume).toHaveBeenCalledWith(0, 'new-sprite');
        expect(onCloseImporting).toHaveBeenCalledTimes(1);
    });

    test('.sprite3 zip still uses spriteUpload addSprite bytes', async () => {
        const onCloseImporting = jest.fn();
        const vm = {
            addSprite: jest.fn(() => Promise.resolve()),
            editingTarget: {id: 'new-sprite'}
        };
        const targetPane = makeTargetPane({
            onCloseImporting,
            onShowImporting: jest.fn(),
            vm
        });

        const input = {files: [{name: 'my-sprite.sprite3', type: 'application/zip'}], value: ''};
        targetPane.handleSpriteUpload({target: input});

        expect(spriteUpload).toHaveBeenCalledTimes(1);
        expect(spriteUpload.mock.calls[0][1]).toBe('application/zip');
        expect(spriteUpload.mock.calls[0][2]).toBe('my-sprite');
        expect(spriteUpload.mock.calls[0][3]).toBe(vm);
        expect(costumeUpload).not.toHaveBeenCalled();

        await flushPromises();

        expect(Array.from(vm.addSprite.mock.calls[0][0])).toEqual([1, 2, 3]);
        expect(onCloseImporting).toHaveBeenCalledTimes(1);
    });
});
