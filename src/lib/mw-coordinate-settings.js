import EventTarget from '../addons/event-target.js';

const STORAGE_PREFIX = 'mw:coordinate-display:';

const DEFINITIONS = [
    {
        id: 'raw_coordinates',
        default: false,
        label: 'Show raw x/y coordinates',
        help: 'Stop rounding sprite x/y coordinates on the stage monitors. ' +
            'Raw decimal values will be shown in full.'
    },
    {
        id: 'include_sprite_info',
        default: false,
        label: 'Apply to the sprite info panel too',
        help: 'When enabled (and the option above is on), the x/y fields in the sprite info panel ' +
            'will also show raw values instead of integers.'
    }
];

const defaults = {};
for (const definition of DEFINITIONS) {
    defaults[definition.id] = definition.default;
}

const events = new EventTarget();

const getSetting = id => {
    let stored;
    try {
        stored = localStorage.getItem(STORAGE_PREFIX + id);
    } catch (e) {
        return defaults[id] || false;
    }
    if (stored === 'true') return true;
    if (stored === 'false') return false;
    return defaults[id] || false;
};

const setSetting = (id, value) => {
    try {
        localStorage.setItem(STORAGE_PREFIX + id, value ? 'true' : 'false');
    } catch (e) {
        void e;
    }
    const event = new CustomEvent('change');
    event.settingId = id;
    event.value = value;
    events.dispatchEvent(event);
};

const onSettingChanged = listener => {
    events.addEventListener('change', listener);
    return () => events.removeEventListener('change', listener);
};

// Đẩy cờ xuống VM runtime
const applyToVm = vm => {
    if (!vm || !vm.runtime) return;
    vm.runtime.showRawCoordinates = !!getSetting('raw_coordinates');
};

export {DEFINITIONS, getSetting, setSetting, onSettingChanged, applyToVm};
