import {webcrypto} from 'node:crypto';
import {TextEncoder} from 'node:util';

if (!global.crypto || !global.crypto.subtle) {
    Object.defineProperty(global, 'crypto', {value: webcrypto, configurable: true});
}
if (!global.TextEncoder) global.TextEncoder = TextEncoder;

const sso = require('../../src/lib/mw/turboshare-sso.js');

const tokenResponse = (body, ok = true, status = 200) => ({
    ok,
    status,
    json: () => Promise.resolve(body)
});

beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    history.replaceState(null, '', '/');
    sso.configure({navigate: jest.fn(), replace: jest.fn()});
    global.fetch = jest.fn();
});

afterEach(() => {
    jest.restoreAllMocks();
});

test('starts Studio SSO with a PKCE challenge and remembers the return location', async () => {
    history.replaceState(null, '', '/project/123?mode=edit#comments');
    const navigate = jest.fn();
    sso.configure({navigate});

    await sso.beginSignIn();

    const authorize = new URL(navigate.mock.calls[0][0]);
    expect(authorize.origin + authorize.pathname).toBe('https://accounts.turboshare.org.uk/api/sso/authorize');
    expect(authorize.searchParams.get('client_id')).toBe('studio');
    expect(authorize.searchParams.get('redirect_uri')).toBe('https://studio.turboshare.org.uk/');
    expect(authorize.searchParams.get('state')).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(authorize.searchParams.get('code_challenge')).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(JSON.parse(sessionStorage.getItem('mw:turboshare-studio-sso-pending'))).toMatchObject({
        state: authorize.searchParams.get('state'),
        returnTo: '/project/123?mode=edit#comments'
    });
});

test('exchanges the callback code, stores the app session and returns to the editor route', async () => {
    const pending = {state: 's'.repeat(43), verifier: 'v'.repeat(43), returnTo: '/project/123'};
    sessionStorage.setItem('mw:turboshare-studio-sso-pending', JSON.stringify(pending));
    const code = `tsc_${'c'.repeat(43)}`;
    history.replaceState(null, '', `/?sso_code=${code}&sso_state=${pending.state}`);
    const replace = jest.fn();
    sso.configure({replace});
    const expiresAt = Date.now() + 3600000;
    global.fetch.mockResolvedValue(tokenResponse({
        success: true,
        clientId: 'studio',
        appToken: 'tsa_app-token',
        expiresAt,
        user: {username: 'sam'},
        sessionToken: 'legacy-account-session'
    }));

    await expect(sso.restoreSession()).resolves.toMatchObject({
        appToken: 'tsa_app-token',
        username: 'sam'
    });

    expect(global.fetch).toHaveBeenCalledWith('https://accounts.turboshare.org.uk/api/sso/exchange', expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
            code,
            code_verifier: pending.verifier,
            client_id: 'studio',
            redirect_uri: 'https://studio.turboshare.org.uk/'
        })
    }));

    expect(sso.getAccessToken()).toBe('tsa_app-token');
    expect(sso.readSession()).toEqual({
        appToken: 'tsa_app-token',
        username: 'sam',
        expiresAt
    });
    expect(replace).toHaveBeenCalledWith('/project/123');
    expect(sessionStorage.getItem('mw:turboshare-studio-sso-pending')).toBeNull();
    expect(new URL(window.location.href).searchParams.has('sso_code')).toBe(false);
});

test('ignores a callback whose state does not match the pending sign-in', async () => {
    sessionStorage.setItem('mw:turboshare-studio-sso-pending', JSON.stringify({
        state: 'expected',
        verifier: 'v'.repeat(43),
        returnTo: '/'
    }));
    history.replaceState(null, '', '/?sso_code=tsc_code&sso_state=unexpected');

    await expect(sso.completeRedirect()).resolves.toBeNull();

    expect(global.fetch).not.toHaveBeenCalled();
    expect(sessionStorage.getItem('mw:turboshare-studio-sso-pending')).toBeNull();
    expect(new URL(window.location.href).searchParams.has('sso_code')).toBe(false);
});

test('clears a revoked Studio app token during session restoration', async () => {
    localStorage.setItem('mw:turboshare-studio-sso', JSON.stringify({
        appToken: 'tsa_revoked',
        username: 'sam',
        expiresAt: Date.now() + 3600000
    }));
    global.fetch.mockResolvedValue(tokenResponse({success: true, loggedIn: false}));

    await expect(sso.restoreSession()).resolves.toBeNull();
    expect(global.fetch).toHaveBeenCalledWith('https://accounts.turboshare.org.uk/api/sso/status', expect.objectContaining({
        method: 'POST'
    }));
    expect(sso.readSession()).toBeNull();
});
