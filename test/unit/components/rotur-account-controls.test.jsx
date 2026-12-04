import React from 'react';
import {FormattedMessage} from 'react-intl';
import {shallowWithIntl} from '../../helpers/intl-helpers.jsx';
import {beginSignIn, getAccessToken} from '../../../src/lib/mw/turboshare-sso.js';

import {RoturAccount} from '../../../src/components/menu-bar/mw-rotur-account.jsx';

jest.mock('../../../src/lib/mw/turboshare-sso.js', () => ({
    beginSignIn: jest.fn(() => Promise.resolve()),
    getAccessToken: jest.fn(() => null)
}));

describe('Rotur account controls', () => {
    beforeEach(() => {
        beginSignIn.mockClear();
    });

    test('uses a native login button while signed out', () => {
        const onOpenLogin = jest.fn();
        const wrapper = shallowWithIntl(
            <RoturAccount
                onCloseMenu={() => {}}
                onOpenLogin={onOpenLogin}
                onOpenMenu={() => {}}
            />
        );
        const login = wrapper.find('button');

        expect(login.prop('type')).toBe('button');
        login.simulate('click');
        expect(onOpenLogin).toHaveBeenCalledTimes(1);
    });

    test('starts TurboShare SSO when the editor sign-in button has no override', () => {
        const wrapper = shallowWithIntl(
            <RoturAccount
                onCloseMenu={() => {}}
                onOpenMenu={() => {}}
            />
        );

        wrapper.find('button').simulate('click');
        expect(beginSignIn).toHaveBeenCalledTimes(1);
    });

    test('offers TurboShare sign-in for a cosmetic editor identity without SSO', () => {
        const wrapper = shallowWithIntl(
            <RoturAccount
                usernameOverride="sam"
                onCloseMenu={() => {}}
                onOpenMenu={() => {}}
            />
        );
        const login = wrapper.find(FormattedMessage)
            .filterWhere(message => message.prop('id') === 'mw.rotur.menuBar.login')
            .last()
            .parent();

        login.simulate('click');
        expect(beginSignIn).toHaveBeenCalledTimes(1);
        expect(getAccessToken).toHaveBeenCalled();
    });

    test('opens the editor settings window from the editor account menu', () => {
        const onOpenSettings = jest.fn();
        const onCloseMenu = jest.fn();
        const wrapper = shallowWithIntl(
            <RoturAccount
                username="tester"
                onCloseMenu={onCloseMenu}
                onOpenLogin={() => {}}
                onOpenMenu={() => {}}
                onOpenSettings={onOpenSettings}
            />
        );
        const item = wrapper.find(FormattedMessage)
            .filterWhere(message => message.prop('id') === 'mw.rotur.accountMenu.settings')
            .parent();

        item.simulate('click');
        expect(onCloseMenu).toHaveBeenCalled();
        expect(onOpenSettings).toHaveBeenCalledTimes(1);
    });

    test('signing out clears the session without leaving the page', () => {
        const onLogout = jest.fn();
        const before = window.location.href;
        const wrapper = shallowWithIntl(
            <RoturAccount
                username="tester"
                onCloseMenu={() => {}}
                onLogout={onLogout}
                onOpenLogin={() => {}}
                onOpenMenu={() => {}}
            />
        );
        wrapper.find(FormattedMessage)
            .filterWhere(message => message.prop('id') === 'gui.accountMenu.signOut')
            .parent()
            .simulate('click');

        expect(onLogout).toHaveBeenCalledTimes(1);
        expect(window.location.href).toBe(before);
    });

    test('does not render a switch account menu item', () => {
        const wrapper = shallowWithIntl(
            <RoturAccount
                username="tester"
                onCloseMenu={() => {}}
                onLogout={() => {}}
                onOpenLogin={() => {}}
                onOpenMenu={() => {}}
            />
        );
        const switchItem = wrapper.find(FormattedMessage)
            .filterWhere(message => message.prop('id') === 'mw.rotur.accountMenu.switchAccount');

        expect(switchItem.length).toBe(0);
    });
});
