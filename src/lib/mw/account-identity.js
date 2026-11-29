const COOKIE_NAME = 'ts_uid';
const COOKIE_DOMAIN = '.turboshare.org.uk';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // ~30 days

const listeners = new Set();
let currentUsername = null;
let initialized = false;

const emit = () => {
    for (const cb of listeners) {
        try {
            cb(currentUsername);
        } catch (_) {
            // ignore listener errors
        }
    }
};

const setUsername = username => {
    const next = typeof username === 'string' && username.trim() ? username.trim() : null;
    if (next === currentUsername) return;
    currentUsername = next;
    emit();
};

const readCookie = () => {
    try {
        const prefix = `${COOKIE_NAME}=`;
        const parts = document.cookie ? document.cookie.split(';') : [];
        for (const part of parts) {
            const trimmed = part.trim();
            if (trimmed.startsWith(prefix)) {
                return decodeURIComponent(trimmed.slice(prefix.length));
            }
        }
    } catch (_) {
        // ignore malformed cookies
    }
    return null;
};

const writeCookie = username => {
    if (typeof document === 'undefined') return;
    const value = encodeURIComponent(username);
    document.cookie =
        `${COOKIE_NAME}=${value}; Domain=${COOKIE_DOMAIN}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax`;
};

const clearCookie = () => {
    if (typeof document === 'undefined') return;
    document.cookie = `${COOKIE_NAME}=; Domain=${COOKIE_DOMAIN}; Path=/; Max-Age=0; SameSite=Lax`;
};

/**
 * Pull `username` out of the `?_auth=<base64>` param left by the accounts
 * redirect. The full payload carries a sessionToken; only the username is
 * kept and the param is stripped from the URL immediately.
 * @returns {?string} the username, or null.
 */
const readAuthParam = () => {
    if (typeof window === 'undefined') return null;
    try {
        const url = new URL(window.location.href);
        const authParam = url.searchParams.get('_auth');
        if (!authParam) return null;
        let username = null;
        try {
            const userData = JSON.parse(decodeURIComponent(escape(atob(authParam))));
            if (userData && typeof userData.username === 'string') {
                username = userData.username.trim() || null;
            }
        } catch (_) {
            username = null;
        }
        url.searchParams.delete('_auth');
        const cleanQuery = url.searchParams.toString() ? `?${url.searchParams.toString()}` : '';
        window.history.replaceState(null, '', `${url.pathname}${cleanQuery}${url.hash}`);
        return username;
    } catch (_) {
        return null;
    }
};

/**
 * Read `?username=` that the main page appends to studio links.
 * @returns {?string} the username, or null.
 */
const readUsernameParam = () => {
    if (typeof window === 'undefined') return null;
    try {
        const url = new URL(window.location.href);
        const raw = url.searchParams.get('username');
        if (!raw) return null;
        const username = raw.trim() || null;
        url.searchParams.delete('username');
        const cleanQuery = url.searchParams.toString() ? `?${url.searchParams.toString()}` : '';
        window.history.replaceState(null, '', `${url.pathname}${cleanQuery}${url.hash}`);
        return username;
    } catch (_) {
        return null;
    }
};

/**
 * Resolve the cosmetic TurboShare username for this editor session.
 * Priority: `_auth` param -> `username` param -> `ts_uid` cookie.
 * The username is mirrored into the cookie so direct studio visits work.
 * @returns {?string} the resolved username, or null.
 */
const initAccountIdentity = () => {
    if (initialized) return currentUsername;
    initialized = true;
    const username = readAuthParam() || readUsernameParam() || readCookie();
    setUsername(username);
    if (username) writeCookie(username);
    return currentUsername;
};

const getUsername = () => currentUsername;

const subscribe = cb => {
    listeners.add(cb);
    return () => listeners.delete(cb);
};

export {
    initAccountIdentity,
    getUsername,
    subscribe,
    readAuthParam,
    readUsernameParam,
    readCookie,
    writeCookie,
    clearCookie,
    COOKIE_NAME
};
