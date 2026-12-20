const ACCOUNT_API = process.env.MW_SSO_API || 'https://accounts.turboshare.org.uk/api/sso';
const CLIENT_ID = 'studio';
const REDIRECT_URI = process.env.MW_SSO_REDIRECT || 'https://studio.turboshare.org.uk/';
const SESSION_KEY = 'mw:turboshare-studio-sso';
const PENDING_KEY = 'mw:turboshare-studio-sso-pending';

const requireAbsoluteUrl = (value, name) => {
    try {
        const url = new URL(value);
        if (!/^https?:$/.test(url.protocol)) throw new Error();
        return url.href.replace(/\/$/, '');
    } catch (_) {
        throw new Error(`${name} is not configured correctly.`);
    }
};

const config = {
    navigate: url => window.location.assign(url),
    replace: url => window.location.replace(url)
};

const configure = options => Object.assign(config, options);

const base64url = bytes => btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/[=]+$/, '');

const randomString = () => base64url(crypto.getRandomValues(new Uint8Array(32)));

const createPkce = async () => {
    const verifier = randomString();
    const digest = new Uint8Array(await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(verifier)
    ));
    return {verifier, challenge: base64url(digest)};
};

const readSession = () => {
    try {
        const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
        return session && typeof session.appToken === 'string' &&
            typeof session.username === 'string' ? session : null;
    } catch (error) {
        return null;
    }
};

const writeSession = session => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
};

const clearSession = () => {
    localStorage.removeItem(SESSION_KEY);
};

const responseData = async (response, action) => {
    const data = await response.json().catch(() => null);
    if (!response.ok || !data || data.success !== true) {
        throw new Error((data && data.error) || `TurboShare ${action} failed (${response.status})`);
    }
    return data;
};

const beginSignIn = async () => {
    const accountApi = requireAbsoluteUrl(ACCOUNT_API, 'TurboShare sign-in API');
    const redirectUri = requireAbsoluteUrl(REDIRECT_URI, 'TurboShare sign-in redirect');
    const {verifier, challenge} = await createPkce();
    const state = randomString();
    const returnTo = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    sessionStorage.setItem(PENDING_KEY, JSON.stringify({state, verifier, returnTo}));

    const authorize = new URL(`${accountApi}/authorize`);
    authorize.searchParams.set('client_id', CLIENT_ID);
    authorize.searchParams.set('redirect_uri', `${redirectUri}/`);
    authorize.searchParams.set('state', state);
    authorize.searchParams.set('code_challenge', challenge);
    config.navigate(authorize.href);
};

const callbackReturnTo = pending => {
    if (!pending || typeof pending.returnTo !== 'string' || !pending.returnTo.startsWith('/') ||
        pending.returnTo.startsWith('//')) return '/';
    const target = new URL(pending.returnTo, REDIRECT_URI);
    return target.origin === new URL(REDIRECT_URI).origin ?
        `${target.pathname}${target.search}${target.hash}` : '/';
};

const removeCallbackParams = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('sso_code');
    url.searchParams.delete('sso_state');
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
};

const completeRedirect = async () => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('sso_code');
    const returnedState = params.get('sso_state');
    if (!code && !returnedState) return null;

    let pending = null;
    try {
        pending = JSON.parse(sessionStorage.getItem(PENDING_KEY) || 'null');
    } catch (error) {
        pending = null;
    }
    sessionStorage.removeItem(PENDING_KEY);
    removeCallbackParams();

    if (!code || !returnedState || !pending ||
        pending.state !== returnedState || typeof pending.verifier !== 'string') return null;

    const response = await fetch(`${ACCOUNT_API}/exchange`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
            code,
            code_verifier: pending.verifier,
            client_id: CLIENT_ID,
            redirect_uri: REDIRECT_URI
        })
    });
    const data = await responseData(response, 'sign-in');
    if (data.clientId !== CLIENT_ID || typeof data.appToken !== 'string' ||
        !data.appToken.startsWith('tsa_') ||
        !data.user || typeof data.user.username !== 'string' || !data.expiresAt) {
        throw new Error('TurboShare returned an invalid Studio session.');
    }
    const expiresAt = Number(data.expiresAt);
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
        throw new Error('TurboShare returned an expired Studio session.');
    }

    const session = {
        appToken: data.appToken,
        username: data.user.username,
        expiresAt
    };
    writeSession(session);
    config.replace(callbackReturnTo(pending));
    return session;
};

const restoreSession = async () => {
    const completed = await completeRedirect();
    if (completed) return completed;

    const session = readSession();
    if (!session) return null;
    if (!Number.isFinite(session.expiresAt) || session.expiresAt <= Date.now()) {
        clearSession();
        return null;
    }

    const response = await fetch(`${ACCOUNT_API}/status`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({client_id: CLIENT_ID, app_token: session.appToken})
    });
    const data = await responseData(response, 'session check');
    if (!data.loggedIn || data.client_id !== CLIENT_ID) {
        clearSession();
        return null;
    }
    const restored = {...session, username: data.username || session.username};
    writeSession(restored);
    return restored;
};

const getAccessToken = () => {
    const session = readSession();
    return session && session.expiresAt > Date.now() ? session.appToken : null;
};

export {
    beginSignIn,
    completeRedirect,
    configure,
    getAccessToken,
    readSession,
    restoreSession
};
