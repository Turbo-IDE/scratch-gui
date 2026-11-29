import React from 'react';
import PropTypes from 'prop-types';
import {connect} from 'react-redux';
import bindAll from 'lodash.bindall';
import {closeAssetsModal} from '../reducers/modals';
import {showStandardAlert} from '../reducers/alerts';
import downloadBlob from '../lib/utils/download-blob';
import storage from '../lib/persistence/storage';
import log from '../lib/utils/log';
import AssetsModalComponent from '../components/mw-assets-modal/assets-modal.jsx';
import {
    fetchAssetList,
    filterAssets,
    getAssetFileUrl,
    getAssetTitle,
    WORKER_URL
} from '../lib/mw/turboshare-assets.js';
import {importStoreAsset, MAX_ASSET_BYTES} from '../lib/mw/import-store-asset.js';

const IMAGE_FORMATS = ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp', 'svg'];
const AUDIO_FORMATS = ['wav', 'mp3', 'ogg'];
const TEXT_FORMATS = ['txt', 'json', 'csv', 'html', 'md', 'xml', 'js', 'css', 'fractch'];

const PREVIEW_TEXT_LIMIT = 5000;

const getExtension = fileName => {
    const dot = fileName.lastIndexOf('.');
    if (dot <= 0 || dot === fileName.length - 1) {
        return 'bin';
    }
    return fileName.substring(dot + 1).toLowerCase();
};

const getBaseName = path => path.substring(path.lastIndexOf('/') + 1);

const getFolder = path => {
    const slash = path.lastIndexOf('/');
    return slash === -1 ? '' : path.substring(0, slash);
};

class MWAssetsModal extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleAssetsChanged',
            'handleClose',
            'handleClickAdd',
            'handleNewFolder',
            'handleFileChange',
            'handlePaste',
            'handleDropFiles',
            'handleMove',
            'handleSelect',
            'handleSelectFile',
            'handleRename',
            'handleExport',
            'handleDelete',
            'handleDialogInput',
            'handleDialogKeyDown',
            'handleDialogCancel',
            'handleDialogConfirm',
            'handleToggleStore',
            'loadStoreAssets',
            'handleStoreQueryChange',
            'handleStoreCategoryChange',
            'handleStoreSelect',
            'handleStoreInsert',
            'handleStoreUpload',
            'handleStoreRetry',
            'setFileInput'
        ]);
        this.state = {
            assets: this.getAssets(),
            folders: [],
            selected: '',
            selectedIndex: null,
            dialog: null,
            dialogError: '',
            importing: false,
            storeOpen: Boolean(this.props.assetsStoreMode),
            storeStatus: '',
            storeAssets: [],
            storeLoading: false,
            storeError: '',
            storeQuery: '',
            storeCategory: 'all',
            storeSelected: null,
            storeInserting: false
        };
        this.selectedEntry = null;
        this.importPromise = null;
        this.mounted = false;
    }

    componentDidMount () {
        this.mounted = true;
        this.assetManager.on('change', this.handleAssetsChanged);
        document.addEventListener('paste', this.handlePaste);
        if (this.state.storeOpen) this.loadStoreAssets();
    }

    componentWillUnmount () {
        this.mounted = false;
        this.assetManager.off('change', this.handleAssetsChanged);
        document.removeEventListener('paste', this.handlePaste);
    }

    get assetManager () {
        return this.props.vm.runtime.assetManager;
    }

    getAssets () {
        return this.props.vm.runtime.assetManager.assets.map(entry => ({
            name: entry.name,
            dataFormat: entry.asset.dataFormat,
            size: entry.asset.data.length,
            md5: entry.asset.assetId
        }));
    }

    getPreview () {
        const index = this.state.selectedIndex;
        const entry = index === null ? null : this.assetManager.assets[index];
        if (!entry) {
            return null;
        }

        const dataFormat = entry.asset.dataFormat;
        const preview = {
            index,
            name: entry.name,
            dataFormat,
            size: entry.asset.data.length,
            md5: entry.asset.assetId,
            kind: 'none'
        };

        if (IMAGE_FORMATS.includes(dataFormat)) {
            preview.kind = 'image';
            preview.url = this.assetManager.getObjectURL(entry.name);
        } else if (AUDIO_FORMATS.includes(dataFormat)) {
            preview.kind = 'audio';
            preview.url = this.assetManager.getObjectURL(entry.name);
        } else if (TEXT_FORMATS.includes(dataFormat)) {
            preview.kind = 'text';
            const text = entry.asset.decodeText();
            preview.text = text.length > PREVIEW_TEXT_LIMIT ?
                `${text.substring(0, PREVIEW_TEXT_LIMIT)}\n…` :
                text;
        }

        return preview;
    }

    handleAssetsChanged () {
        const selectedIndex = this.selectedEntry ?
            this.assetManager.assets.indexOf(this.selectedEntry) :
            -1;
        if (selectedIndex === -1) this.selectedEntry = null;
        this.setState({
            assets: this.getAssets(),
            selectedIndex: selectedIndex === -1 ? null : selectedIndex
        });
        this.props.vm.emitWorkspaceUpdate();
    }

    setFileInput (input) {
        this.fileInput = input;
    }

    handleToggleStore () {
        const opening = !this.state.storeOpen;
        this.setState({
            storeOpen: opening,
            storeStatus: ''
        });
        if (opening) this.loadStoreAssets();
    }

    loadStoreAssets (forceRefresh = false) {
        this.setState({storeLoading: true, storeError: ''});
        fetchAssetList(forceRefresh).then(({assets, error}) => {
            if (!this.mounted) return;
            this.setState({storeAssets: assets, storeError: error, storeLoading: false});
        });
    }

    handleStoreQueryChange (storeQuery) {
        this.setState({storeQuery});
    }

    handleStoreCategoryChange (storeCategory) {
        this.setState({storeCategory});
    }

    handleStoreSelect (storeSelected) {
        this.setState({storeSelected, storeStatus: ''});
    }

    handleStoreRetry () {
        this.loadStoreAssets(true);
    }

    handleStoreUpload () {
        window.open(`${WORKER_URL}/#assets`, '_blank', 'noopener');
    }

    async handleStoreInsert () {
        const {storeSelected} = this.state;
        if (!storeSelected || this.state.storeInserting) return;
        const target = this.props.vm.editingTarget;
        if (!target) {
            this.setState({storeStatus: 'Select a sprite or the stage before importing.'});
            return;
        }

        const name = getAssetTitle(storeSelected).replace(/\.[^.]+$/, '')
            .slice(0, 100) || 'Asset';
        const format = String(storeSelected.fileType || storeSelected.format || '').toLowerCase();
        const mimeType = this.getStoreMimeType(format);
        this.setState({storeInserting: true, importing: true, storeStatus: `Importing ${name}…`});
        try {
            const response = await fetch(getAssetFileUrl(storeSelected));
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.arrayBuffer();
            if (!data.byteLength || data.byteLength > MAX_ASSET_BYTES) {
                throw new Error('Invalid file or file exceeds 20 MB.');
            }
            await importStoreAsset(this.props.vm, {name, format, mimeType, data});
            if (this.mounted) {
                this.setState({
                    storeStatus: `Added “${name}” to the current ${target.isStage ? 'stage' : 'sprite'}.`
                });
            }
        } catch (error) {
            log.error('could not import a store asset', error);
            if (this.mounted) this.setState({storeStatus: `Could not import ${name}.`});
            this.props.onShowImportError(error);
        } finally {
            if (this.mounted) this.setState({storeInserting: false, importing: false});
        }
    }

    getStoreMimeType (format) {
        const imageTypes = {
            png: 'image/png',
            jpg: 'image/jpeg',
            jpeg: 'image/jpeg',
            gif: 'image/gif',
            bmp: 'image/bmp',
            webp: 'image/webp',
            svg: 'image/svg+xml'
        };
        const soundTypes = {mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg'};
        return imageTypes[format] || soundTypes[format] || '';
    }

    addFiles (files, folder) {
        if (this.importPromise) return this.importPromise;
        this.setState({importing: true});
        this.importPromise = this.runAddFiles(files, folder).finally(() => {
            this.importPromise = null;
            if (this.mounted) this.setState({importing: false});
        });
        return this.importPromise;
    }

    async runAddFiles (files, folder) {
        let failed = 0;
        let added = 0;
        for (const file of Array.from(files)) {
            try {
                const buffer = await file.arrayBuffer();
                const asset = storage.createAsset(
                    storage.AssetType.CustomAsset,
                    getExtension(file.name),
                    new Uint8Array(buffer),
                    null,
                    true
                );
                const path = folder ? `${folder}/${file.name}` : file.name;
                this.assetManager.addAsset(this.assetManager.getUnusedName(path), asset);
                added++;
            } catch (e) {
                failed++;
                log.error(`could not add custom asset "${file.name}"`, e);
            }
        }
        if (failed && this.mounted) this.props.onShowImportError();
        return {added, failed};
    }

    handleClose () {
        if (this.importPromise || this.state.storeInserting) return;
        if (this.state.dialog) this.handleDialogCancel();
        else this.props.onClose();
    }

    handleClickAdd () {
        if (this.fileInput) this.fileInput.click();
    }

    handleNewFolder () {
        if (this.state.dialog) return false;
        this.setState({
            dialog: {type: 'folder', parent: this.state.selected, value: ''},
            dialogError: ''
        });
        return true;
    }

    handleFileChange (e) {
        const files = e.target.files;
        if (files && files.length) {
            const adding = this.addFiles(files, this.state.selected);
            e.target.value = null;
            return adding;
        }
        e.target.value = null;
        return Promise.resolve({added: 0, failed: 0});
    }

    handlePaste (e) {
        const files = e.clipboardData && e.clipboardData.files;
        if (files && files.length) {
            e.preventDefault();
            return this.addFiles(files, this.state.selected);
        }
        return Promise.resolve({added: 0, failed: 0});
    }

    handleDropFiles (files, folder) {
        return this.addFiles(files, folder);
    }

    handleMove (index, folder) {
        const entry = this.assetManager.assets[index];
        if (!entry) {
            return;
        }
        const base = getBaseName(entry.name);
        this.assetManager.renameAsset(index, folder ? `${folder}/${base}` : base);
    }

    handleSelect (folder) {
        this.selectedEntry = null;
        this.setState({
            selected: folder,
            selectedIndex: null
        });
    }

    handleSelectFile (index) {
        const entry = this.assetManager.assets[index];
        this.selectedEntry = entry || null;
        this.setState({
            selectedIndex: index,
            selected: entry ? getFolder(entry.name) : ''
        });
    }

    handleRename (index, newName) {
        this.assetManager.renameAsset(index, newName);
    }

    handleExport (index) {
        const entry = this.assetManager.assets[index];
        if (!entry) return false;
        const blob = new Blob([entry.asset.data]);
        downloadBlob(getBaseName(entry.name), blob);
        return true;
    }

    handleDelete (index) {
        const entry = this.assetManager.assets[index];
        if (!entry) return false;
        this.setState({
            dialog: {type: 'delete', entry},
            dialogError: ''
        });
        return true;
    }

    handleDialogInput (event) {
        const value = event.target.value;
        this.setState(state => ({dialog: {...state.dialog, value}, dialogError: ''}));
    }

    handleDialogKeyDown (event) {
        if (event.key === 'Enter') this.handleDialogConfirm();
    }

    handleDialogCancel () {
        this.setState({dialog: null, dialogError: ''});
    }

    handleDialogConfirm () {
        const {dialog} = this.state;
        if (!dialog) return false;
        if (dialog.type === 'folder') {
            const name = dialog.value.trim();
            if (!name) {
                this.setState({dialogError: 'Enter a folder name.'});
                return false;
            }
            const path = dialog.parent ? `${dialog.parent}/${name}` : name;
            this.selectedEntry = null;
            this.setState(state => ({
                folders: state.folders.includes(path) ? state.folders : state.folders.concat(path),
                selected: path,
                selectedIndex: null,
                dialog: null,
                dialogError: ''
            }));
            return true;
        }

        const index = this.assetManager.assets.indexOf(dialog.entry);
        if (index === -1) {
            this.setState({dialog: null, dialogError: ''});
            return false;
        }
        this.assetManager.deleteAsset(index);
        if (this.selectedEntry === dialog.entry) this.selectedEntry = null;
        this.setState({selectedIndex: null, dialog: null, dialogError: ''});
        return true;
    }

    render () {
        return (
            <AssetsModalComponent
                storeOpen={this.state.storeOpen}
                storeStatus={this.state.storeStatus}
                onToggleStore={this.handleToggleStore}
                storeAssets={filterAssets(this.state.storeAssets, this.state.storeQuery, this.state.storeCategory)}
                storeLoading={this.state.storeLoading}
                storeError={this.state.storeError}
                storeQuery={this.state.storeQuery}
                storeCategory={this.state.storeCategory}
                storeSelected={this.state.storeSelected}
                storeInserting={this.state.storeInserting}
                hasTarget={Boolean(this.props.vm.editingTarget)}
                targetIsStage={Boolean(this.props.vm.editingTarget && this.props.vm.editingTarget.isStage)}
                onStoreQueryChange={this.handleStoreQueryChange}
                onStoreCategoryChange={this.handleStoreCategoryChange}
                onStoreSelect={this.handleStoreSelect}
                onStoreInsert={this.handleStoreInsert}
                onStoreUpload={this.handleStoreUpload}
                onStoreRetry={this.handleStoreRetry}
                onClose={this.handleClose}
                assets={this.state.assets}
                folders={this.state.folders}
                selected={this.state.selected}
                selectedIndex={this.state.selectedIndex}
                preview={this.getPreview()}
                fileInputRef={this.setFileInput}
                onClickAdd={this.handleClickAdd}
                onNewFolder={this.handleNewFolder}
                onFileChange={this.handleFileChange}
                onSelect={this.handleSelect}
                onSelectFile={this.handleSelectFile}
                onMove={this.handleMove}
                onDropFiles={this.handleDropFiles}
                onRename={this.handleRename}
                onExport={this.handleExport}
                onDelete={this.handleDelete}
                dialog={this.state.dialog}
                dialogError={this.state.dialogError}
                importing={this.state.importing}
                onDialogInput={this.handleDialogInput}
                onDialogKeyDown={this.handleDialogKeyDown}
                onDialogCancel={this.handleDialogCancel}
                onDialogConfirm={this.handleDialogConfirm}
            />
        );
    }
}

MWAssetsModal.propTypes = {
    assetsStoreMode: PropTypes.bool,
    onClose: PropTypes.func.isRequired,
    onShowImportError: PropTypes.func.isRequired,
    vm: PropTypes.shape({
        editingTarget: PropTypes.shape({
            id: PropTypes.string,
            isStage: PropTypes.bool
        }),
        addCostume: PropTypes.func,
        addSound: PropTypes.func,
        emitWorkspaceUpdate: PropTypes.func,
        runtime: PropTypes.shape({
            storage: PropTypes.object,
            assetManager: PropTypes.shape({
                assets: PropTypes.array,
                addAsset: PropTypes.func,
                deleteAsset: PropTypes.func,
                renameAsset: PropTypes.func,
                getUnusedName: PropTypes.func,
                getObjectURL: PropTypes.func,
                on: PropTypes.func,
                off: PropTypes.func
            })
        })
    })
};

const mapStateToProps = state => ({
    assetsStoreMode: state.scratchGui.modals.assetsStoreMode,
    vm: state.scratchGui.vm
});

const mapDispatchToProps = dispatch => ({
    onClose: () => dispatch(closeAssetsModal()),
    onShowImportError: () => dispatch(showStandardAlert('assetImportError'))
});

export {
    MWAssetsModal
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(MWAssetsModal);
