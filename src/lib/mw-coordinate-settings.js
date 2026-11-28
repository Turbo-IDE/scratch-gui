import EventTarget from '../addons/event-target.js';

const STORAGE_PREFIX = 'mw:coordinate-display:';

const DEFINITIONS = [
    {
        id: 'raw_coordinates',
        default: false,
        label: 'Hiển thị tọa độ x/y dạng số thực',
        help: 'Tắt làm tròn tọa độ x/y của sprite trên các monitor sân khấu. ' +
            'Giá trị thập phân thô sẽ được hiển thị đầy đủ.'
    },
    {
        id: 'include_sprite_info',
        default: false,
        label: 'Áp dụng cả cho bảng thông số nhân vật',
        help: 'Khi bật (và tùy chọn trên đang bật), ô x/y trong bảng thông số nhân vật ' +
            'cũng hiển thị giá trị thô thay vì số nguyên.'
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
