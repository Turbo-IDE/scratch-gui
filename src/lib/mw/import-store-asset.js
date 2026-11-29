import {costumeUpload, soundUpload} from '../file-uploader.js';
import {getAssetTitle, isImageFormat} from './turboshare-assets.js';

const MAX_ASSET_BYTES = 20 * 1024 * 1024;

const getTarget = vm => {
    const target = vm && vm.editingTarget;
    if (!target) {
        throw new Error('Select a sprite or the stage before importing.');
    }
    return target;
};

const importStoreAsset = async (vm, asset) => {
    const format = String((asset && asset.format) || '').toLowerCase();
    const mimeType = asset && asset.mimeType;
    const data = asset && asset.data;
    if (!data || !(data instanceof ArrayBuffer) || data.byteLength === 0) {
        throw new Error('Invalid asset data.');
    }
    if (data.byteLength > MAX_ASSET_BYTES) {
        throw new Error('Asset exceeds 20 MB.');
    }

    const target = getTarget(vm);
    const baseName = getAssetTitle(asset).replace(/\.[^.]+$/, '')
        .slice(0, 100) || 'Asset';

    if (isImageFormat(format)) {
        await new Promise((resolve, reject) => {
            costumeUpload(data, mimeType, vm, costumes => {
                Promise.all(costumes.map((costume, index) => {
                    costume.name = `${baseName}${index ? index + 1 : ''}`;
                    return vm.addCostume(costume.md5, costume, target.id);
                })).then(resolve, reject);
            }, reject);
        });
    } else {
        await new Promise((resolve, reject) => {
            soundUpload(data, mimeType, vm.runtime.storage, sound => {
                sound.name = baseName;
                vm.addSound(sound, target.id).then(resolve, reject);
            }, reject);
        });
    }

    return baseName;
};

export {importStoreAsset, MAX_ASSET_BYTES};
