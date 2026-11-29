import React from 'react';
import {mountWithIntl} from '../../helpers/intl-helpers.jsx';

import {TWSaveStatus} from '../../../src/components/menu-bar/tw-save-status.jsx';
import {
    installForkSourceMetadata,
    rememberForkSource,
    setForkSourceOwner
} from '../../../src/lib/community/fork-source.js';

jest.mock('../../../src/lib/community/enabled.js', () => false);
jest.mock('../../../src/lib/community/publish.js', () => ({
    getMistWarpAction: jest.fn(() => null),
    getRememberedPlatformProjectState: jest.fn(() => null)
}));
jest.mock('../../../src/lib/mw/open-mw-share-window.js', () => jest.fn());
jest.mock('../../../src/lib/mw/smart-save.js', () => ({
    __esModule: true,
    default: jest.fn(() => Promise.resolve(true)),
    guardSavedCallback: jest.fn((vm, onSaved) => onSaved)
}));
jest.mock('../../../src/lib/mw/upload-to-workshop.js', () => jest.fn());

const uploadProjectToWorkshop = require('../../../src/lib/mw/upload-to-workshop.js');

describe('menu bar save status without the community site', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    afterEach(() => {
        rememberForkSource(null);
    });

    test('reports save progress without offering an upload action', () => {
        const vm = {};
        const wrapper = mountWithIntl(
            <TWSaveStatus
                alertsList={[]}
                projectChanged
                projectTitle="Project"
                vm={vm}
                onProjectUnchanged={jest.fn()}
            />
        );

        // The upload action lives on the menu bar upload button in this build,
        // so this slot renders no button and never uploads.
        expect(wrapper.find('button')).toHaveLength(0);
        expect(uploadProjectToWorkshop).not.toHaveBeenCalled();
        expect(wrapper.find('[role="status"]').text()).toBe('Unsaved changes');
        wrapper.unmount();
    });

    test('hides the status for a source project until it has been forked', () => {
        const vm = {};
        rememberForkSource({
            platform: 'turboshare',
            projectId: '1234',
            title: 'Source project',
            author: 'Creator'
        });
        setForkSourceOwner(vm, false);
        const wrapper = mountWithIntl(
            <TWSaveStatus
                alertsList={[]}
                projectChanged
                projectTitle="Source project"
                vm={vm}
            />
        );

        expect(wrapper.find('button')).toHaveLength(0);
        expect(wrapper.find('[role="status"]')).toHaveLength(0);
        expect(uploadProjectToWorkshop).not.toHaveBeenCalled();
        wrapper.unmount();
    });

    test('keeps the status hidden after a fork to avoid duplicate upload actions', () => {
        const vm = {};
        const source = {
            platform: 'turboshare',
            projectId: '1234',
            title: 'Source project',
            author: 'Creator'
        };
        rememberForkSource(source);
        installForkSourceMetadata(vm, source);
        setForkSourceOwner(vm, true);
        const wrapper = mountWithIntl(
            <TWSaveStatus
                alertsList={[]}
                projectChanged
                projectTitle="Forked project"
                vm={vm}
            />
        );

        expect(wrapper.find('button')).toHaveLength(0);
        expect(wrapper.find('[role="status"]')).toHaveLength(0);
        wrapper.unmount();
    });
});
