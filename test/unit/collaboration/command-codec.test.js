import {encodeCommand, decodeCommand} from '../../../src/lib/collaboration/command-codec';

describe('collaboration command codec', () => {
    test('sprite image assets travel as binary refs instead of inline JSON', () => {
        let nextAssetId = 0;
        const storage = {
            AssetType: {
                ImageBitmap: {name: 'ImageBitmap'},
                Sound: {name: 'Sound'}
            },
            createAsset: (assetType, dataFormat, data, assetId) => ({
                assetType,
                dataFormat,
                data,
                assetId: assetId || `generated-${++nextAssetId}`
            })
        };
        const vm = {runtime: {storage, targets: []}};
        const data = new Uint8Array([3, 7, 11]);
        const sprite = {
            name: 'Image sprite',
            costumes: [{
                asset: {assetType: storage.AssetType.ImageBitmap, dataFormat: 'png', data, assetId: 'image-asset'},
                assetId: 'image-asset',
                dataFormat: 'png',
                md5: 'image-asset.png'
            }]
        };

        const encoded = encodeCommand(vm, {method: 'addSprite', args: [sprite]});
        const decoded = decodeCommand(vm, encoded.command);

        expect(encoded.assetRefs).toHaveLength(1);
        expect(encoded.command.args[0].costumes[0].asset.data).toHaveProperty('__editBinary');
        expect(Array.from(decoded.args[0].costumes[0].asset.data)).toEqual([3, 7, 11]);
    });

    test('non-binary asset data is rejected instead of stored as an object', () => {
        const storage = {
            AssetType: {
                ImageBitmap: {name: 'ImageBitmap'}
            },
            createAsset: (assetType, dataFormat, data) => ({assetType, dataFormat, data})
        };
        const vm = {runtime: {storage, targets: []}};
        expect(() => decodeCommand(vm, {
            method: 'addCostume',
            args: [{asset: {__editAsset: true, assetType: 'ImageBitmap', dataFormat: 'png', data: {}}}]
        })).toThrow(/Missing command asset/);
    });
});
