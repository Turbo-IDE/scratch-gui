jest.mock('@turbowarp/scratch-svg-renderer', () => ({
    BitmapAdapter: class {
        setStageSize () {}
        importBitmap () {
            return Promise.resolve(new Uint8Array([1, 2, 3]));
        }
    },
    sanitizeSvg: {sanitizeByteStream: data => data},
    fixForVanilla: data => data
}));

import {handleFileUpload, soundUpload, spriteUpload} from '../../../src/lib/file-uploader.js';

describe('file upload workflow', () => {
    let OriginalFileReader;

    beforeEach(() => {
        OriginalFileReader = global.FileReader;
        global.FileReader = class {
            readAsArrayBuffer (file) {
                if (file.readError) {
                    this.onerror(new Error('read failed'));
                    return;
                }
                this.result = file.contents;
                this.onload();
            }
        };
    });

    afterEach(() => {
        global.FileReader = OriginalFileReader;
    });

    test('continues after a read failure and resets the input for retry', () => {
        const onload = jest.fn();
        const onerror = jest.fn();
        const input = {
            files: [
                {name: 'broken.png', readError: true, type: 'image/png'},
                {contents: new ArrayBuffer(1), name: 'working.png', type: 'image/png'}
            ],
            value: 'selected files'
        };

        handleFileUpload(input, onload, onerror);

        expect(onerror).toHaveBeenCalledTimes(1);
        expect(onload).toHaveBeenCalledWith(expect.any(ArrayBuffer), 'image/png', 'working', 1, 2);
        expect(input.value).toBeNull();
    });

    test('preserves dotted names and infers an image type when the browser omits it', () => {
        const onload = jest.fn();
        const input = {
            files: [{contents: new ArrayBuffer(1), name: 'cat.v2.PNG', type: ''}],
            value: 'selected file'
        };

        handleFileUpload(input, onload, jest.fn());

        expect(onload).toHaveBeenCalledWith(expect.any(ArrayBuffer), 'image/png', 'cat.v2', 0, 1);
    });

    test('infers OGG audio when the browser omits its type', () => {
        const onload = jest.fn();
        const input = {
            files: [{contents: new ArrayBuffer(1), name: 'music.OGG', type: ''}],
            value: 'selected file'
        };

        handleFileUpload(input, onload, jest.fn());

        expect(onload).toHaveBeenCalledWith(expect.any(ArrayBuffer), 'audio/ogg', 'music', 0, 1);
    });

    test('continues and resets the input when an import callback fails', () => {
        const onload = jest.fn(() => {
            throw new Error('invalid asset');
        });
        const onerror = jest.fn();
        const input = {
            files: [{contents: new ArrayBuffer(1), name: 'asset.png', type: 'image/png'}],
            value: 'selected file'
        };

        handleFileUpload(input, onload, onerror);

        expect(onerror).toHaveBeenCalledTimes(1);
        expect(input.value).toBeNull();
    });

    test('reports the file index when FileReader throws synchronously', () => {
        global.FileReader = class {
            readAsArrayBuffer () {
                throw new Error('reader unavailable');
            }
        };
        const onerror = jest.fn();
        const input = {
            files: [{name: 'broken.png', type: 'image/png'}],
            value: 'selected file'
        };

        expect(handleFileUpload(input, jest.fn(), onerror)).toBe(1);

        expect(onerror).toHaveBeenCalledWith(expect.any(Error), 0, 1);
        expect(input.value).toBeNull();
    });

    test('keeps compressed OGG bytes instead of converting them to WAV', () => {
        const fileData = new Uint8Array([0x4f, 0x67, 0x67, 0x53]).buffer;
        const asset = {assetId: 'ogg-asset'};
        const storage = {
            AssetType: {Sound: 'sound'},
            DataFormat: {MP3: 'mp3', WAV: 'wav'},
            createAsset: jest.fn(() => asset)
        };
        const handleSound = jest.fn();

        soundUpload(fileData, 'audio/ogg', storage, handleSound, jest.fn());

        expect(storage.createAsset).toHaveBeenCalledWith(
            'sound',
            'ogg',
            new Uint8Array(fileData),
            null,
            true
        );
        expect(handleSound).toHaveBeenCalledWith(expect.objectContaining({
            asset,
            assetId: 'ogg-asset',
            dataFormat: 'ogg',
            md5: 'ogg-asset.ogg'
        }));
    });

    test('passes uploaded image sprites as structured data with their binary asset', async () => {
        const asset = {
            assetType: {name: 'ImageBitmap'},
            dataFormat: 'png',
            data: new Uint8Array([1, 2, 3]),
            assetId: 'image-asset'
        };
        const storage = {
            AssetType: {ImageBitmap: 'bitmap'},
            DataFormat: {PNG: 'png'},
            createAsset: jest.fn(() => asset)
        };
        const vm = {runtime: {storage, stageWidth: 480, stageHeight: 360}};
        const handleSprite = jest.fn();
        const handleError = jest.fn();

        spriteUpload(new ArrayBuffer(1), 'image/png', 'image', vm, handleSprite, handleError);
        await Promise.resolve();

        expect(handleError).not.toHaveBeenCalled();
        expect(handleSprite).toHaveBeenCalledWith(expect.objectContaining({
            name: 'image',
            costumes: [expect.objectContaining({asset})]
        }));
        expect(typeof handleSprite.mock.calls[0][0]).toBe('object');
    });
});
