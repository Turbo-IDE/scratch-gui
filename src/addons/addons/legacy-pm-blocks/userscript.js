export default async function ({ addon }) {
    const vm = addon.tab.traps.vm;
    const originalGetBlocksXML = vm.runtime.getBlocksXML;
    const isLegacyCategory = category => category.id === 'jwUnite';

    const refresh = () => {
        if (vm.editingTarget) {
            vm.emitWorkspaceUpdate();
        }
    };

    vm.runtime.getBlocksXML = function (target) {
        const result = originalGetBlocksXML.call(this, target);
        if (addon.self.disabled) {
            return result.filter(category => !isLegacyCategory(category));
        }
        return result;
    };

    if (vm.editingTarget) {
        refresh();
    } else {
        vm.runtime.once('PROJECT_LOADED', refresh);
    }

    addon.settings.addEventListener('change', refresh);
}
