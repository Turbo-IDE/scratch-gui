/* eslint-disable react/jsx-no-bind */
import {defineMessages, FormattedMessage, intlShape, injectIntl} from 'react-intl';
import PropTypes from 'prop-types';
import React from 'react';
import {Image as ImageIcon, LoaderCircle, Music, Plus, Search, Upload} from 'lucide-react';
import {
    ASSET_CATEGORIES,
    getAssetFileUrl,
    getAssetFormat,
    getAssetTitle,
    isImageFormat
} from '../../lib/mw/turboshare-assets.js';
import styles from './asset-store.css';

const messages = defineMessages({
    searchPlaceholder: {
        defaultMessage: 'Search assets',
        description: 'Placeholder for the asset store search box',
        id: 'mw.assetStore.searchPlaceholder'
    },
    upload: {
        defaultMessage: 'Upload',
        description: 'Button that opens the TurboShare asset store to upload assets',
        id: 'mw.assetStore.upload'
    },
    add: {
        defaultMessage: 'Add to {target}',
        description: 'Button to insert the selected asset into the current sprite or stage',
        id: 'mw.assetStore.add'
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
    loading: {
        defaultMessage: 'Loading assets…',
        description: 'Shown while the asset list is loading',
        id: 'mw.assetStore.loading'
    },
    error: {
        defaultMessage: 'Could not load the asset store.',
        description: 'Shown when the asset store request fails',
        id: 'mw.assetStore.error'
    },
    retry: {
        defaultMessage: 'Retry',
        description: 'Button to retry loading the asset store',
        id: 'mw.assetStore.retry'
    },
    empty: {
        defaultMessage: 'No assets found.',
        description: 'Shown when no assets match the current filters',
        id: 'mw.assetStore.empty'
    },
    selectHint: {
        defaultMessage: 'Select an asset to preview it.',
        description: 'Hint shown in the preview pane when nothing is selected',
        id: 'mw.assetStore.selectHint'
    },
    categoryAll: {
        defaultMessage: 'All',
        description: 'Asset category chip',
        id: 'mw.assetStore.categoryAll'
    },
    categorySprite: {
        defaultMessage: 'Sprites',
        description: 'Asset category chip',
        id: 'mw.assetStore.categorySprite'
    },
    categoryBackground: {
        defaultMessage: 'Backgrounds',
        description: 'Asset category chip',
        id: 'mw.assetStore.categoryBackground'
    },
    categoryMusic: {
        defaultMessage: 'Music',
        description: 'Asset category chip',
        id: 'mw.assetStore.categoryMusic'
    },
    categorySfx: {
        defaultMessage: 'Sound effects',
        description: 'Asset category chip',
        id: 'mw.assetStore.categorySfx'
    },
    categoryUi: {
        defaultMessage: 'UI',
        description: 'Asset category chip',
        id: 'mw.assetStore.categoryUi'
    }
});

const CATEGORY_LABELS = {
    all: messages.categoryAll,
    sprite: messages.categorySprite,
    background: messages.categoryBackground,
    music: messages.categoryMusic,
    sfx: messages.categorySfx,
    ui: messages.categoryUi
};

const AssetStore = props => {
    const {
        assets,
        loading,
        error,
        query,
        category,
        selected,
        inserting,
        status,
        hasTarget,
        targetIsStage,
        intl,
        onQueryChange,
        onCategoryChange,
        onSelect,
        onInsert,
        onUpload,
        onRetry
    } = props;

    const targetLabel = intl.formatMessage(targetIsStage ? messages.addToStage : messages.addToSprite);

    const handleQueryChange = e => onQueryChange(e.target.value);
    const handleCategoryClick = e => onCategoryChange(e.currentTarget.dataset.category);
    const handleCardClick = e => onSelect(assets[Number(e.currentTarget.dataset.index)]);

    return (
        <div className={styles.body}>
            <div className={styles.toolbar}>
                <label className={styles.search}>
                    <Search size={15} />
                    <input
                        type="search"
                        value={query}
                        placeholder={intl.formatMessage(messages.searchPlaceholder)}
                        onChange={handleQueryChange}
                    />
                </label>
                <button
                    type="button"
                    className={styles.uploadButton}
                    onClick={onUpload}
                >
                    <Upload size={15} />
                    <FormattedMessage {...messages.upload} />
                </button>
            </div>

            <div className={styles.categories}>
                {ASSET_CATEGORIES.map(cat => (
                    <button
                        key={cat}
                        type="button"
                        data-category={cat}
                        className={category === cat ? styles.categoryActive : styles.category}
                        onClick={handleCategoryClick}
                    >
                        {intl.formatMessage(CATEGORY_LABELS[cat])}
                    </button>
                ))}
            </div>

            {status ? <p
                className={styles.status}
                role="status"
            >{status}</p> : null}

            <div className={styles.columns}>
                <div className={styles.gridColumn}>
                    {loading ? (
                        <div className={styles.stateMessage}>
                            <LoaderCircle
                                className={styles.spinner}
                                size={18}
                            />
                            <FormattedMessage {...messages.loading} />
                        </div>
                    ) : error ? (
                        <div className={styles.stateMessage}>
                            <span><FormattedMessage {...messages.error} /></span>
                            <button
                                type="button"
                                className={styles.retryButton}
                                onClick={onRetry}
                            >
                                <FormattedMessage {...messages.retry} />
                            </button>
                        </div>
                    ) : assets.length === 0 ? (
                        <div className={styles.stateMessage}>
                            <FormattedMessage {...messages.empty} />
                        </div>
                    ) : (
                        <div className={styles.grid}>
                            {assets.map((asset, index) => {
                                const format = getAssetFormat(asset);
                                const isImage = isImageFormat(format);
                                const isSelected = selected && selected.assetId === asset.assetId &&
                                    selected.fileId === asset.fileId;
                                return (
                                    <button
                                        key={`${asset.assetId || 'a'}-${index}`}
                                        type="button"
                                        data-index={index}
                                        className={isSelected ? styles.cardSelected : styles.card}
                                        onClick={handleCardClick}
                                    >
                                        <span className={styles.cardMedia}>
                                            {isImage ? (
                                                <img
                                                    className={styles.cardImage}
                                                    src={getAssetFileUrl(asset)}
                                                    alt=""
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <Music size={22} />
                                            )}
                                        </span>
                                        <span className={styles.cardTitle}>{getAssetTitle(asset)}</span>
                                        {asset.author ? (
                                            <span className={styles.cardAuthor}>{asset.author}</span>
                                        ) : null}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className={styles.preview}>
                    {selected ? (
                        <React.Fragment>
                            <div className={styles.previewMedia}>
                                {isImageFormat(getAssetFormat(selected)) ? (
                                    <img
                                        className={styles.previewImage}
                                        src={getAssetFileUrl(selected)}
                                        alt={getAssetTitle(selected)}
                                    />
                                ) : (
                                    <React.Fragment>
                                        <Music size={28} />
                                        <audio
                                            className={styles.previewAudio}
                                            controls
                                            src={getAssetFileUrl(selected)}
                                        />
                                    </React.Fragment>
                                )}
                            </div>
                            <strong className={styles.previewTitle}>{getAssetTitle(selected)}</strong>
                            {selected.author ? (
                                <span className={styles.previewAuthor}>{selected.author}</span>
                            ) : null}
                            <div className={styles.previewButtons}>
                                <button
                                    type="button"
                                    className={styles.addButton}
                                    disabled={inserting || !hasTarget}
                                    onClick={onInsert}
                                >
                                    {inserting ? (
                                        <LoaderCircle
                                            className={styles.spinner}
                                            size={15}
                                        />
                                    ) : (
                                        <Plus size={15} />
                                    )}
                                    <FormattedMessage
                                        {...messages.add}
                                        values={{target: targetLabel}}
                                    />
                                </button>
                            </div>
                        </React.Fragment>
                    ) : (
                        <div className={styles.previewNone}>
                            <ImageIcon size={24} />
                            <span><FormattedMessage {...messages.selectHint} /></span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

AssetStore.propTypes = {
    assets: PropTypes.arrayOf(PropTypes.object).isRequired,
    loading: PropTypes.bool,
    error: PropTypes.string,
    query: PropTypes.string,
    category: PropTypes.string,
    selected: PropTypes.object,
    inserting: PropTypes.bool,
    status: PropTypes.string,
    hasTarget: PropTypes.bool,
    targetIsStage: PropTypes.bool,
    intl: intlShape,
    onQueryChange: PropTypes.func.isRequired,
    onCategoryChange: PropTypes.func.isRequired,
    onSelect: PropTypes.func.isRequired,
    onInsert: PropTypes.func.isRequired,
    onUpload: PropTypes.func.isRequired,
    onRetry: PropTypes.func.isRequired
};

export {messages};
export default injectIntl(AssetStore);
