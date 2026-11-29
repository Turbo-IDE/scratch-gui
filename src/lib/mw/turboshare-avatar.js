const WORKER_URL = 'https://turboshare.org.uk';
const DEFAULT_AVATAR = 'https://i.ibb.co/QFg1cVVD/image.png';

const cache = new Map();
const pending = new Map();

const getAvtUrl = id => {
    if (!id || id === 'null' || id === 'undefined') return DEFAULT_AVATAR;
    const realId = String(id).split('|||')[0].trim();
    if (!realId) return DEFAULT_AVATAR;
    if (realId.startsWith('http://') || realId.startsWith('https://')) {
        return realId;
    }
    return `${WORKER_URL}/api/project/${realId}`;
};

const fetchAvatar = username => {
    const key = username.toLowerCase();
    if (cache.has(key)) return Promise.resolve(cache.get(key));
    if (pending.has(key)) return pending.get(key);
    const request = fetch(`${WORKER_URL}/api/users/batch?list=${encodeURIComponent(key)}`)
        .then(res => res.json())
        .then(list => {
            const match = Array.isArray(list) ?
                list.find(user => (user.username || '').toLowerCase() === key) :
                null;
            const url = match && match.avt ? getAvtUrl(match.avt) : DEFAULT_AVATAR;
            cache.set(key, url);
            return url;
        })
        .catch(() => DEFAULT_AVATAR)
        .then(url => {
            pending.delete(key);
            return url;
        });
    pending.set(key, request);
    return request;
};

const resolveAvatarUrl = username => {
    if (!username) return Promise.resolve(DEFAULT_AVATAR);
    return fetchAvatar(String(username).trim());
};

export {resolveAvatarUrl, getAvtUrl, DEFAULT_AVATAR};
