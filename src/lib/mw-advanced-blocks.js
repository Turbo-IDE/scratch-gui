const STORAGE_KEY = 'mw:advanced-blocks';
const ADVANCED_BLOCKS_CHANGED = 'mw:advanced-blocks-changed';

const getAdvancedBlocks = () => {
    try {
        return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch (err) {
        return false;
    }
};

const setAdvancedBlocks = enabled => {
    try {
        localStorage.setItem(STORAGE_KEY, enabled);
    } catch (err) {
        // ignore
    }
    window.dispatchEvent(new CustomEvent(ADVANCED_BLOCKS_CHANGED));
};

export {
    getAdvancedBlocks,
    setAdvancedBlocks,
    ADVANCED_BLOCKS_CHANGED
};
