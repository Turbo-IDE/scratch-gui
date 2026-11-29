import React from 'react';
import PropTypes from 'prop-types';
import {connect} from 'react-redux';
import bindAll from 'lodash.bindall';
import {defineMessages, injectIntl, intlShape} from 'react-intl';
import {closeAssetStoreModal} from '../reducers/modals';
import {showStandardAlert} from '../reducers/alerts';
import Modal from './windowed-modal.jsx';
import AssetStore from '../components/mw-asset-store/asset-store.jsx';
import {
    fetchAssetList,
    filterAssets,
    getAssetFileUrl,
    getAssetTitle,
    WORKER_URL
} from '../lib/mw/turboshare-assets.js';
import {importStoreAsset, MAX_ASSET_BYTES} from '../lib/mw/import-store-asset.js';
import log from '../lib/utils/log';

const messages = defineMessages({
    title: {
        defaultMessage: 'Asset Store',
        description: 'Title of the TurboShare asset store modal',
        id: 'mw.assetStore.title'
    },
    added: {
        defaultMessage: 'Added “{name}” to the current {target}.',
        description: 'Status after inserting an asset',
        id: 'mw.assetStore.added'
    },
    addToStage: {
        defaultMessage: 'stage',
        description: 'Target label when the stage is selected',
        id: 'mw.assetStore.targetStage'
    },
    addToSprite: {
        defaultMessage: 'sprite',
        description: 'Target label when a sprite is selected',
        id: 'mw.assetStore.targetSprite'
    },
    failed: {
        defaultMessage: 'Could not add “{name}”.',
        description: 'Status after failing to insert an asset',
        id: 'mw.assetStore.failed'
    },
    noTarget: {
        defaultMessage: 'Select a sprite or the stage before importing.',
        description: 'Status when there is no editing target',
        id: 'mw.assetStore.noTarget'
    }
});

class MWAssetStoreModal extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'loadAssets',
            'handleQueryChange',
            'handleCategoryChange',
            'handleSelect',
            'handleInsert',
            'handleUpload',
            'handleRetry'
        ]);
        this.state = {
            assets: [],
            loading: true,
            error: '',
            query: '',
            category: 'all',
            selected: null,
            inserting: false,
            status: ''
        };
        this.mounted = false;
    }

    componentDidMount () {
        this.mounted = true;
        this.loadAssets();
    }

    componentWillUnmount () {
        this.mounted = false;
    }

    get target () {
        return this.props.vm ? this.props.vm.editingTarget : null;
    }

    setStateIfMounted (update) {
        if (this.mounted) this.setState(update);
    }

    loadAssets (forceRefresh = false) {
        this.setStateIfMounted({loading: true, error: ''});
        fetchAssetList(forceRefresh).then(({assets, error}) => {
            this.setStateIfMounted({assets, error, loading: false});
        });
    }

    handleQueryChange (query) {
        this.setState({query});
    }

    handleCategoryChange (category) {
        this.setState({category});
    }

    handleSelect (selected) {
        this.setState({selected, status: ''});
    }

    handleRetry () {
        this.loadAssets(true);
    }

    handleUpload () {
        window.open(`${WORKER_URL}/#assets`, '_blank', 'noopener');
    }

    async handleInsert () {
        const {selected} = this.state;
        const target = this.target;
        if (!selected || this.state.inserting) return;
        if (!target) {
            this.setStateIfMounted({status: this.props.intl.formatMessage(messages.noTarget)});
            return;
        }

        const name = getAssetTitle(selected).replace(/\.[^.]+$/, '')
            .slice(0, 100) || 'Asset';
        const targetLabel = this.props.intl.formatMessage(
            target.isStage ? messages.addToStage : messages.addToSprite
        );

        this.setStateIfMounted({inserting: true, status: ''});
        try {
            const response = await fetch(getAssetFileUrl(selected));
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.arrayBuffer();
            if (!data.byteLength || data.byteLength > MAX_ASSET_BYTES) {
                throw new Error('Invalid file or file exceeds 20 MB.');
            }
            await importStoreAsset(this.props.vm, {
                name,
                format: selected.fileType || selected.format,
                mimeType: this.getMimeType(selected),
                data
            });
            this.setStateIfMounted({
                status: this.props.intl.formatMessage(messages.added, {name, target: targetLabel})
            });
        } catch (error) {
            log.error('could not import a store asset', error);
            this.setStateIfMounted({
                status: this.props.intl.formatMessage(messages.failed, {name})
            });
            this.props.onShowImportError(error);
        } finally {
            this.setStateIfMounted({inserting: false});
        }
    }

    getMimeType (asset) {
        const format = String((asset && (asset.fileType || asset.format)) || '').toLowerCase();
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

    render () {
        const target = this.target;
        return (
            <Modal
                onRequestClose={this.props.onClose}
                contentLabel={this.props.intl.formatMessage(messages.title)}
                id="assetStoreModal"
                width={900}
                height={620}
                minWidth={520}
                minHeight={360}
                resizable
                maximizable
            >
                <AssetStore
                    assets={filterAssets(this.state.assets, this.state.query, this.state.category)}
                    loading={this.state.loading}
                    error={this.state.error}
                    query={this.state.query}
                    category={this.state.category}
                    selected={this.state.selected}
                    inserting={this.state.inserting}
                    status={this.state.status}
                    hasTarget={Boolean(target)}
                    targetIsStage={Boolean(target && target.isStage)}
                    onQueryChange={this.handleQueryChange}
                    onCategoryChange={this.handleCategoryChange}
                    onSelect={this.handleSelect}
                    onInsert={this.handleInsert}
                    onUpload={this.handleUpload}
                    onRetry={this.handleRetry}
                />
            </Modal>
        );
    }
}

MWAssetStoreModal.propTypes = {
    onClose: PropTypes.func.isRequired,
    onShowImportError: PropTypes.func.isRequired,
    intl: intlShape,
    vm: PropTypes.shape({
        editingTarget: PropTypes.shape({
            id: PropTypes.string,
            isStage: PropTypes.bool
        })
    })
};

const mapStateToProps = state => ({
    vm: state.scratchGui.vm
});

const mapDispatchToProps = dispatch => ({
    onClose: () => dispatch(closeAssetStoreModal()),
    onShowImportError: () => dispatch(showStandardAlert('assetImportError'))
});

export {MWAssetStoreModal};
export default injectIntl(connect(
    mapStateToProps,
    mapDispatchToProps
)(MWAssetStoreModal));
