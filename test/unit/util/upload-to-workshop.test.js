import uploadProjectToWorkshop from '../../../src/lib/mw/upload-to-workshop.js';

describe('uploadProjectToWorkshop', () => {
    let workshopTab;

    const createVm = () => ({
        renderer: {
            requestSnapshot: callback => callback('data:image/png;base64,thumbnail'),
            draw: jest.fn()
        },
        saveProjectSb3: jest.fn(() => Promise.resolve({
            arrayBuffer: () => Promise.resolve(new ArrayBuffer(16))
        })),
        // The real VM returns project.json as a Uint8Array, not a string.
        saveProjectSb3DontZip: jest.fn(() => ({
            'project.json': new TextEncoder().encode(JSON.stringify({targets: [], version: '3.0.0'}))
        }))
    });

    beforeEach(() => {
        workshopTab = {postMessage: jest.fn()};
        window.open = jest.fn(() => workshopTab);
        window.alert = jest.fn();
        jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    test('opens TurboWorkshop and sends the packaged project once the tab is ready', async () => {
        const vm = createVm();
        const onOpened = jest.fn();

        const result = await uploadProjectToWorkshop({vm, projectTitle: 'My Project', onOpened});

        expect(result).toBe(true);
        expect(window.open).toHaveBeenCalledWith(
            'https://turboshare.org.uk/#upload',
            'mw-turboshare-upload',
            expect.stringContaining('width=1100')
        );
        expect(onOpened).toHaveBeenCalledTimes(1);

        window.dispatchEvent(new MessageEvent('message', {data: {type: 'DANV_WORKSHOP_READY'}}));

        expect(workshopTab.postMessage).toHaveBeenCalledTimes(1);
        const [payload, targetOrigin, transfer] = workshopTab.postMessage.mock.calls[0];
        // The Uint8Array from the VM must be decoded to a JSON string.
        expect(typeof payload.projectJson).toBe('string');
        expect(payload).toEqual({
            type: 'DANV_IMPORT_PROJECT',
            title: 'My Project',
            sb3Buffer: expect.any(ArrayBuffer),
            fileName: 'My Project.sb3',
            thumbDataUrl: 'data:image/png;base64,thumbnail',
            projectJson: JSON.stringify({targets: [], version: '3.0.0'})
        });
        expect(targetOrigin).toBe('*');
        expect(transfer).toHaveLength(1);

        // A second ready message does not send the project again.
        window.dispatchEvent(new MessageEvent('message', {data: {type: 'DANV_WORKSHOP_READY'}}));
        expect(workshopTab.postMessage).toHaveBeenCalledTimes(1);
    });

    test('warns and gives up when the popup is blocked', async () => {
        window.open.mockReturnValue(null);
        const vm = createVm();

        const result = await uploadProjectToWorkshop({vm, projectTitle: 'My Project'});

        expect(result).toBe(false);
        expect(window.alert).toHaveBeenCalledWith(
            expect.stringContaining('Pop-up')
        );
        expect(vm.saveProjectSb3).not.toHaveBeenCalled();
    });

    test('keeps project.json unchanged when the VM already returns a string', async () => {
        const vm = createVm();
        vm.saveProjectSb3DontZip.mockReturnValue({
            'project.json': JSON.stringify({targets: [], version: '3.0.0'})
        });

        const result = await uploadProjectToWorkshop({vm, projectTitle: 'String Project'});

        expect(result).toBe(true);
        window.dispatchEvent(new MessageEvent('message', {data: {type: 'DANV_WORKSHOP_READY'}}));

        expect(workshopTab.postMessage).toHaveBeenCalledTimes(1);
        const [payload] = workshopTab.postMessage.mock.calls[0];
        expect(payload.projectJson).toBe(JSON.stringify({targets: [], version: '3.0.0'}));
    });

    test('decodes an ArrayBuffer project.json to a string', async () => {
        const vm = createVm();
        vm.saveProjectSb3DontZip.mockReturnValue({
            'project.json': new TextEncoder().encode(JSON.stringify({targets: []})).buffer
        });

        const result = await uploadProjectToWorkshop({vm, projectTitle: 'Buffer Project'});

        expect(result).toBe(true);
        window.dispatchEvent(new MessageEvent('message', {data: {type: 'DANV_WORKSHOP_READY'}}));

        expect(workshopTab.postMessage).toHaveBeenCalledTimes(1);
        const [payload] = workshopTab.postMessage.mock.calls[0];
        expect(payload.projectJson).toBe(JSON.stringify({targets: []}));
    });

    test('reports a failure when the project cannot be packaged', async () => {
        const vm = createVm();
        vm.saveProjectSb3.mockReturnValue(Promise.reject(new Error('boom')));

        const result = await uploadProjectToWorkshop({vm, projectTitle: 'My Project'});

        expect(result).toBe(false);
        expect(window.alert).toHaveBeenCalledWith(expect.stringContaining('boom'));
    });
});
