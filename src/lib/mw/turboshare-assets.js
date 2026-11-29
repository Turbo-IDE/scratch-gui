const WORKER_URL = 'https://turboshare.org.uk';
const CACHE_KEY = 'ts_assets_list';
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

const ASSET_CATEGORIES = ['all', 'sprite', 'background', 'music', 'sfx', 'ui'];

const IMAGE_FORMATS = ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp', 'svg'];
const AUDIO_FORMATS = ['mp3', 'wav', 'ogg'];
const ALLOWED_FORMATS = IMAGE_FORMATS.concat(AUDIO_FORMATS);

const MIME_TYPES = {
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    gif: 'image/gif',
    bmp: 'image/bmp',
    webp: 'image/webp',
    svg: 'image/svg+xml',
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
    ogg: 'audio/ogg'
};

const getAssetFormat = asset => String((asset && (asset.fileType || asset.format)) || '').toLowerCase();

const getAssetMimeType = format => MIME_TYPES[String(format || '').toLowerCase()] || null;

const getAssetFileUrl = asset => {
    const id = (asset && (asset.fileId || asset.assetId)) || '';
    const format = getAssetFormat(asset);
    return `${WORKER_URL}/api/project/${encodeURIComponent(id)}?ext=${encodeURIComponent(format)}`;
};

const getAssetTitle = asset => (asset && (asset.title || asset.name)) || 'Asset';

const isImageFormat = format => IMAGE_FORMATS.includes(String(format || '').toLowerCase());
const isAudioFormat = format => AUDIO_FORMATS.includes(String(format || '').toLowerCase());

const readCache = () => {
    try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.assets) || typeof parsed.time !== 'number') return null;
        if (Date.now() - parsed.time > CACHE_TTL) return null;
        return parsed.assets;
    } catch (e) {
        return null;
    }
};

const writeCache = assets => {
    try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({time: Date.now(), assets}));
    } catch (e) {
        // ignore quota / privacy errors
    }
};

let pending = null;

const fetchAssetList = (forceRefresh = false) => {
    if (!forceRefresh) {
        const cached = readCache();
        if (cached) return Promise.resolve({assets: cached, error: ''});
    }
    if (pending) return pending;
    pending = fetch(`${WORKER_URL}/api/assets`)
        .then(res => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.json();
        })
        .then(result => {
            if (!Array.isArray(result)) throw new Error(result.error || 'Invalid asset response');
            writeCache(result);
            return {assets: result, error: ''};
        })
        .catch(error => ({
            assets: readCache() || [],
            error: error.message || String(error)
        }))
        .then(result => {
            pending = null;
            return result;
        });
    return pending;
};

const matchesCategory = (asset, category) => {
    if (!category || category === 'all') return true;
    const ext = getAssetFormat(asset);
    const kw = `${asset.keywords || ''} ${asset.title || ''}`.toLowerCase();

    if (category === 'sprite') {
        return ['png', 'gif', 'webp', 'svg'].includes(ext) &&
            (kw.includes('sprite') || kw.includes('nhan vat') || kw.includes('char') ||
             kw.includes('player') || kw.includes('enemy') || kw.includes('pixel'));
    }
    if (category === 'background') {
        return ['png', 'jpg', 'jpeg', 'webp'].includes(ext) &&
            (kw.includes('bg') || kw.includes('background') || kw.includes('nen') ||
             kw.includes('stage') || kw.includes('wallpaper') || kw.includes('canh'));
    }
    if (category === 'music') {
        return ['mp3', 'wav', 'ogg'].includes(ext) &&
            (kw.includes('music') || kw.includes('bgm') || kw.includes('nhac') ||
             kw.includes('song') || kw.includes('ost') || kw.includes('theme') ||
             (!kw.includes('sfx') && !kw.includes('sound')));
    }
    if (category === 'sfx') {
        return ['mp3', 'wav', 'ogg'].includes(ext) &&
            (kw.includes('sfx') || kw.includes('sound') || kw.includes('effect') ||
             kw.includes('am thanh') || kw.includes('hit') || kw.includes('jump') ||
             kw.includes('explosion'));
    }
    if (category === 'ui') {
        return kw.includes('ui') || kw.includes('gui') || kw.includes('button') ||
            kw.includes('nut') || kw.includes('icon') || kw.includes('menu') || kw.includes('bar');
    }
    return true;
};

const filterAssets = (assets, query, category) => {
    const q = String(query || '').toLowerCase()
        .trim();
    return (assets || []).filter(asset => {
        if (!matchesCategory(asset, category)) return false;
        if (!q) return true;
        const title = String(asset.title || '').toLowerCase();
        const kw = String(asset.keywords || '').toLowerCase();
        const author = String(asset.author || '').toLowerCase();
        const id = String(asset.assetId || '');
        return title.includes(q) || kw.includes(q) || author.includes(q) || id === q;
    });
};

export {
    WORKER_URL,
    ASSET_CATEGORIES,
    ALLOWED_FORMATS,
    IMAGE_FORMATS,
    AUDIO_FORMATS,
    getAssetFormat,
    getAssetMimeType,
    getAssetFileUrl,
    getAssetTitle,
    isImageFormat,
    isAudioFormat,
    fetchAssetList,
    filterAssets
};
