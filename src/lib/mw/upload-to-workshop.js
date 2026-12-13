// Sends the current project to TurboShare. Shared by File > Upload to
// TurboShare and the menu bar upload button so both use the same mechanism.
// Authors: katboizz
const WORKSHOP_UPLOAD_URL = 'https://turboshare.org.uk/#upload';

/**
 * Open TurboShare in a sized popup window and send it the packaged project.
 * @param {object} options - {vm, projectTitle, onOpened}
 * @param {object} options.vm - the project VM to package.
 * @param {string} [options.projectTitle] - title sent with the project.
 * @param {Function} [options.onOpened] - called once the popup opened successfully.
 * @returns {Promise<boolean>} true when the upload was handed off to the popup.
 */
const uploadProjectToWorkshop = async ({vm, projectTitle, onOpened}) => {
    try {
        // 1. Mo cua so popup co kich thuoc (khong mo tab moi) de trinh duyet khong chan Popup
        const popupWidth = 1100;
        const popupHeight = 720;
        const popupLeft = Math.max(0, Math.round((window.screen.availWidth - popupWidth) / 2));
        const popupTop = Math.max(0, Math.round((window.screen.availHeight - popupHeight) / 2));
        const popupFeatures = [
            'popup=1',
            `width=${popupWidth}`,
            `height=${popupHeight}`,
            `left=${popupLeft}`,
            `top=${popupTop}`,
            'resizable=yes',
            'scrollbars=yes'
        ].join(',');
        const workshopTab = window.open(WORKSHOP_UPLOAD_URL, 'mw-turboshare-upload', popupFeatures);

        if (!workshopTab) {
            // eslint-disable-next-line no-alert
            alert('Vui long cho phep mo Pop-up tren trinh duyet!');
            return false;
        }
        if (onOpened) onOpened();

        // 2. Lay ten tac pham
        const title = projectTitle || 'Du an moi';

        // 3. Chup Thumbnail
        const thumbDataUrl = await new Promise(resolve => {
            let isDone = false;
            const fallbackTimer = setTimeout(() => {
                if (!isDone) {
                    isDone = true;
                    const fallbackCanvas = vm && vm.renderer && vm.renderer.canvas ?
                        vm.renderer.canvas : document.querySelector('canvas');
                    resolve(fallbackCanvas ? fallbackCanvas.toDataURL('image/png') : null);
                }
            }, 1500);

            try {
                if (vm && vm.renderer && typeof vm.renderer.requestSnapshot === 'function') {
                    vm.renderer.requestSnapshot(dataUri => {
                        if (!isDone) {
                            isDone = true;
                            clearTimeout(fallbackTimer);
                            resolve(dataUri);
                        }
                    });
                    vm.renderer.draw();
                } else {
                    clearTimeout(fallbackTimer);
                    const fallbackCanvas = document.querySelector('canvas');
                    resolve(fallbackCanvas ? fallbackCanvas.toDataURL('image/png') : null);
                }
            } catch (e) {
                clearTimeout(fallbackTimer);
                resolve(null);
            }
        });

        // 4. Dong goi file .sb3
        const sb3Blob = await vm.saveProjectSb3();
        const sb3ArrayBuffer = await sb3Blob.arrayBuffer();

        // 4b. Get project.json for TurboShare. The VM returns it as a
        // Uint8Array, but TurboShare expects a JSON string, so normalize
        // every possible shape (string / Uint8Array / ArrayBuffer / Blob)
        // to a string before sending.
        let projectJson = null;
        try {
            const sb3Files = vm.saveProjectSb3DontZip();
            const rawProjectJson = sb3Files && sb3Files['project.json'];
            if (typeof rawProjectJson === 'string') {
                projectJson = rawProjectJson;
            } else if (Object.prototype.toString.call(rawProjectJson) === '[object ArrayBuffer]') {
                projectJson = new TextDecoder('utf-8').decode(new Uint8Array(rawProjectJson));
            } else if (ArrayBuffer.isView(rawProjectJson)) {
                projectJson = new TextDecoder('utf-8').decode(
                    new Uint8Array(rawProjectJson.buffer, rawProjectJson.byteOffset, rawProjectJson.byteLength));
            } else if (rawProjectJson && typeof rawProjectJson.text === 'function') {
                // Blob (in case the VM ever changes its return type)
                projectJson = await rawProjectJson.text();
            }
        } catch (e) {
            // eslint-disable-next-line no-console
            console.warn('Could not get project.json:', e);
        }

        // 5. Gui du lieu sang tab Workshop khi san sang
        let hasSent = false;
        const messageListener = event => {
            if (event.data && event.data.type === 'DANV_WORKSHOP_READY' && !hasSent) {
                hasSent = true;
                const payload = {
                    type: 'DANV_IMPORT_PROJECT',
                    title: title,
                    sb3Buffer: sb3ArrayBuffer,
                    fileName: `${title}.sb3`,
                    thumbDataUrl: thumbDataUrl
                };
                if (projectJson) {
                    payload.projectJson = projectJson;
                }
                workshopTab.postMessage(payload, '*', [sb3ArrayBuffer]);
                window.removeEventListener('message', messageListener);
            }
        };
        window.addEventListener('message', messageListener);
        return true;
    } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Loi khi xuat file du an:', error);
        // eslint-disable-next-line no-alert
        alert(`Khong the dong goi du an: ${error.message}`);
        return false;
    }
};

export default uploadProjectToWorkshop;
