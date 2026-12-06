import VM from 'scratch-vm';
import {CollabService} from '../../../src/lib/collaboration';
import {FakeHub} from '../../fixtures/collab-harness';
const Storage = require('@turbowarp/scratch-storage');
const Sprite = require('scratch-vm/src/sprites/sprite');
const RenderedTarget = require('scratch-vm/src/sprites/rendered-target');
const Renderer = require('../../fixtures/fake-renderer');
let mockHub;
let mockPeer = 0;

jest.mock('../../../src/lib/collaboration/transport', () => {
    const {FakeCollabTransport} = require('../../fixtures/collab-harness');
    return {Transport: class extends FakeCollabTransport {
        constructor () {
            super(mockHub, `peer-${++mockPeer}`);
        }
    }};
});
jest.mock('../../../src/lib/api/restore-points', () => ({
    createRestorePoint: jest.fn(() => Promise.resolve()),
    createSafetyRestorePoint: jest.fn(() => Promise.resolve())
}));
jest.mock('../../../src/lib/git/browser-git.js', () => ({
    createRepoBackup: jest.fn(async () => jest.fn())
}));

const makeVM = () => {
    const vm = new VM();
    vm.attachStorage(new Storage());
    const renderer = new Renderer();
    renderer.destroyDrawable = () => {};
    vm.attachRenderer(renderer);
    const asset = vm.runtime.storage.get(vm.runtime.storage.defaultAssetId.ImageVector);
    for (const [name, stage] of [['Stage', true], ['Sprite', false]]) {
        const sprite = new Sprite(null, vm.runtime);
        sprite.name = name;
        sprite.costumes = [{name: 'costume',
            asset,
            assetId: asset.assetId,
            bitmapResolution: 1,
            rotationCenterX: 0,
            rotationCenterY: 0,
            dataFormat: asset.dataFormat,
            md5: `${asset.assetId}.${asset.dataFormat}`,
            skinId: 1}];
        const target = new RenderedTarget(sprite, vm.runtime);
        target.isStage = stage;
        target.isOriginal = true;
        vm.runtime.addTarget(target);
    }
    vm.editingTarget = vm.runtime.targets[1];
    vm.runtime.setEditingTarget(vm.editingTarget);
    return vm;
};

const pumpUntil = async predicate => {
    for (let i = 0; i < 500; i++) {
        await mockHub.flush();
        if (predicate()) return;
        await new Promise(resolve => setTimeout(resolve, 2));
    }
    throw new Error('Collaboration did not settle');
};

// Build the sprite object the real Sprite-pane upload produces: a full sprite
// with an inline image asset (Uint8Array), NOT a .sprite3 zip ArrayBuffer.
const makeSpriteObject = (vm, name, bytes) => {
    const storage = vm.runtime.storage;
    const asset = storage.createAsset(
        storage.AssetType.ImageBitmap,
        storage.DataFormat.PNG,
        bytes,
        null,
        true
    );
    return {
        name,
        isStage: false,
        isOriginal: true,
        variables: {},
        lists: {},
        broadcasts: {},
        blocks: {},
        comments: {},
        currentCostume: 0,
        costumes: [{
            name: 'costume',
            asset,
            assetId: asset.assetId,
            md5: `${asset.assetId}.${asset.dataFormat}`,
            dataFormat: asset.dataFormat,
            bitmapResolution: 1,
            rotationCenterX: 0,
            rotationCenterY: 0
        }],
        sounds: [],
        volume: 100,
        layerOrder: 0,
        tempo: 60,
        videoTransparency: 50,
        videoState: 'off',
        textToSpeechLanguage: null
    };
};

test('uploading a sprite as an object round-trips its costume bytes through a save', async () => {
    mockHub = new FakeHub();
    const host = new CollabService();
    const client = new CollabService();
    const hostVM = makeVM();
    const clientVM = makeVM();
    host.init(hostVM); client.init(clientVM);
    const failures = [];
    client.on('join-denied', reason => failures.push(reason));
    client.on('connection-failed', reason => failures.push(reason));
    try {
        await host.connectToRoom('test', 'host', true);
        await client.connectToRoom('test', 'guest');
        await pumpUntil(() => client._session && client._session.lastAppliedSeq !== null);

        // A real PNG-ish payload; the exact bytes only need to survive intact.
        const bytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 1, 2, 3, 4]);
        const spriteObject = makeSpriteObject(clientVM, 'Uploaded', bytes);
        const expectedMd5 = spriteObject.costumes[0].md5;

        let done = false;
        const added = clientVM.addSprite(spriteObject).then(() => {
            done = true;
        });
        await pumpUntil(() => done && client._session.lastAppliedSeq !== null);
        await added;

        expect(failures).toEqual([]);
        expect(hostVM.runtime.targets).toHaveLength(3);
        expect(clientVM.editingCommands.snapshot()).toEqual(hostVM.editingCommands.snapshot());

        // The uploaded costume must be intact on the host, not a broken placeholder.
        const hostSprite = hostVM.runtime.targets.find(target => target.getName() === 'Uploaded');
        expect(hostSprite).toBeTruthy();
        const hostCostume = hostSprite.getCostumes()[0];
        expect(hostCostume.md5).toBe(expectedMd5);
        expect(hostCostume.broken).toBeUndefined();
        expect(hostCostume.asset.data instanceof Uint8Array ||
            hostCostume.asset.data instanceof ArrayBuffer).toBe(true);

        // Saving must not throw "unsupported asset data" and must preserve the bytes.
        const sb3 = await hostVM.saveProjectSb3('arraybuffer');
        const reloaded = makeVM();
        try {
            await reloaded.loadProject(sb3);
            const roundTripped = reloaded.runtime.targets.find(target => target.getName() === 'Uploaded');
            expect(roundTripped).toBeTruthy();
            const saved = roundTripped.getCostumes()[0];
            const savedBytes = saved.asset.data instanceof Uint8Array ?
                saved.asset.data : new Uint8Array(saved.asset.data);
            expect(Array.from(savedBytes)).toEqual(Array.from(bytes));
        } finally {
            reloaded.quit();
        }
    } finally {
        client.disconnect(); host.disconnect(); hostVM.quit(); clientVM.quit();
    }
});
