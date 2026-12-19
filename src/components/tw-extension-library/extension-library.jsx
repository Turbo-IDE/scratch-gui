import PropTypes from 'prop-types';
import React from 'react';
import classNames from 'classnames';
import {defineMessages, FormattedMessage, injectIntl, intlShape} from 'react-intl';
import {PackagePlus, Search, Store} from 'lucide-react';

import Modal from '../../containers/windowed-modal.jsx';
import {
    ModalSidebar,
    ModalSidebarCollapsibleGroup,
    ModalSidebarItem,
    ModalSidebarLayout
} from '../modal-sidebar/modal-sidebar.jsx';
import {matchesExtensionQuery} from '../../lib/libraries/extension-search.js';
import styles from './extension-library.css';

const messages = defineMessages({
    all: {
        id: 'gui.extensionLibrary.allTag',
        defaultMessage: 'All',
        description: 'Sidebar entry showing every extension'
    },
    search: {
        id: 'gui.extensionLibrary.search',
        defaultMessage: 'Search extensions',
        description: 'Placeholder for the extension search field'
    },
    groupLabel: {
        id: 'mw.extensionLibrary.groupLabel',
        defaultMessage: 'Extensions',
        description: 'Heading of the filter list in the extension library sidebar'
    },
    noMatches: {
        id: 'mw.extensionLibrary.noMatches',
        defaultMessage: 'No extensions match your search.',
        description: 'Shown in the extension library when the search or filter finds nothing'
    },
    loadCustom: {
        id: 'mw.extensionLibrary.loadCustom',
        defaultMessage: 'Load a custom extension',
        description: 'Button in the empty extension library search that opens the custom extension dialog'
    },
    storeDescription: {
        id: 'mw.extensionStore.description',
        defaultMessage: 'Explore community extensions reviewed by the Turbo-IDE team.',
        description: 'Introduction shown in the Extensions Store window'
    },
    storePublish: {
        id: 'mw.extensionStore.publish',
        defaultMessage: 'Publish an extension',
        description: 'Button to submit an extension to the store'
    },
    storeEmpty: {
        id: 'mw.extensionStore.empty',
        defaultMessage: 'No extensions are published yet. Be the first to share one.',
        description: 'Empty state shown when the extension store has no results'
    },
    storeUnavailable: {
        id: 'mw.extensionStore.unavailable',
        defaultMessage: 'The Extensions Store could not be loaded.',
        description: 'Error title shown when the extension store API is unavailable'
    },
    storeLoading: {
        id: 'mw.extensionStore.loading',
        defaultMessage: 'Loading the Extensions Store…',
        description: 'Status shown while the Extensions Store catalog is loading'
    },
    visitStore: {
        id: 'mw.extensionStore.visit',
        defaultMessage: 'Visit Extension Store',
        description: 'Button in the extension library sidebar that opens the Extensions Store'
    },
    loadingExtension: {
        id: 'mw.extensionLibrary.loadingExtension',
        defaultMessage: 'Loading extension…',
        description: 'Label of the progress bar shown on an extension card while the extension loads'
    }
});

const ALL = 'all';
const topExtensionIds = new Set(['tw', 'custom_extension', 'gallery']);
const sources = ['turboshare', 'marketplace', 'scratch', 'tw', 'mistium', 'sharkpool', 'penguinmod'];

const labelOf = (tag, intl) => (
    typeof tag.intlLabel === 'string' ? tag.intlLabel : intl.formatMessage(tag.intlLabel)
);

// A real, loadable extension (not a divider or gallery-status card).
const isExtension = item => item && typeof item === 'object' && (item.extensionId || item.href);

const CREDIT_LINK_RE = /^\s*(.+?)\s*<([^>]+)>\s*$/;

const renderCredit = credit => {
    if (React.isValidElement(credit) || typeof credit !== 'string') return credit;
    const match = CREDIT_LINK_RE.exec(credit);
    if (!match) return credit;
    const name = match[1];
    const url = match[2];
    try {
        const parsed = new URL(url);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return credit;
    } catch (e) {
        return credit;
    }
    return (
        <a
            href={url}
            target="_blank"
            rel="noreferrer"
        >
            {name}
        </a>
    );
};

const TagItem = ({tag, label, selected, onSelect}) => {
    const handleClick = React.useCallback(() => onSelect(tag), [onSelect, tag]);
    return (
        <ModalSidebarItem
            label={label}
            selected={selected}
            onClick={handleClick}
        />
    );
};

TagItem.propTypes = {
    tag: PropTypes.string.isRequired,
    label: PropTypes.node.isRequired,
    selected: PropTypes.bool,
    onSelect: PropTypes.func.isRequired
};

const ExtensionSection = ({children, title}) => (
    <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{title}</h2>
        <div className={styles.grid}>{children}</div>
    </section>
);

ExtensionSection.propTypes = {
    children: PropTypes.node.isRequired,
    title: PropTypes.node.isRequired
};

const ExtensionCard = ({item, onSelect, loading, loadingLabel}) => {
    const handleClick = React.useCallback(() => onSelect(item), [onSelect, item]);
    const icon = item.iconURL || item.rawURL;
    const content = (
        <React.Fragment>
            {icon ? (
                <img
                    className={styles.cardIcon}
                    src={icon}
                    alt=""
                    draggable={false}
                />
            ) : <div className={styles.cardIcon} />}
            {item.insetIconURL ? (
                <img
                    className={styles.cardInsetIcon}
                    src={item.insetIconURL}
                    alt=""
                    draggable={false}
                />
            ) : null}
            <div className={styles.cardText}>
                <div className={styles.cardName}>{item.name}</div>
                {item.description ? (
                    <div className={styles.cardDescription}>{item.description}</div>
                ) : null}
            </div>
        </React.Fragment>
    );
    const info = item.docsURI || item.samples || item.credits || item.bluetoothRequired ||
        item.internetConnectionRequired || item.collaborator ? (
            <div className={styles.cardInfo}>
                {item.docsURI ? (
                    <a
                        href={item.docsURI}
                        target="_blank"
                        rel="noreferrer"
                    >
                        <FormattedMessage
                            defaultMessage="Documentation"
                            id="tw.documentation"
                        />
                    </a>
                ) : null}
                {item.samples && item.samples[0] ? (
                    <a
                        href={item.samples[0].href}
                        target="_blank"
                        rel="noreferrer"
                    >
                        <FormattedMessage
                            defaultMessage="Sample project"
                            id="tw.sample"
                        />
                    </a>
                ) : null}
                {item.credits && item.credits.length ? (
                    <span>
                        <FormattedMessage
                            defaultMessage="Created by:"
                            id="tw.createdBy"
                        />
                        {' '}
                        {item.credits.map((credit, index) => (
                            <React.Fragment key={index}>
                                {renderCredit(credit)}{index < item.credits.length - 1 ? ', ' : null}
                            </React.Fragment>
                        ))}
                    </span>
                ) : null}
                {item.bluetoothRequired || item.internetConnectionRequired ? (
                    <span>
                        <FormattedMessage
                            defaultMessage="Requires"
                            id="gui.extensionLibrary.requires"
                        />
                        {': '}
                        {[item.bluetoothRequired && 'Bluetooth', item.internetConnectionRequired && 'Internet']
                            .filter(Boolean).join(', ')}
                    </span>
                ) : null}
                {item.collaborator ? (
                    <span>
                        <FormattedMessage
                            defaultMessage="Collaboration with"
                            id="gui.extensionLibrary.collaboration"
                        />
                        {': '}
                        {item.collaborator}
                    </span>
                ) : null}
            </div>
        ) : null;
    return (
        <div className={classNames(styles.card, {[styles.cardDisabled]: item.disabled})}>
            {loading ? (
                <span
                    className={styles.cardProgress}
                    role="progressbar"
                    aria-label={loadingLabel}
                >
                    <span className={styles.cardProgressSweep} />
                </span>
            ) : null}
            {item.href ? (
                <a
                    className={styles.cardSelect}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {content}
                </a>
            ) : (
                <button
                    className={styles.cardSelect}
                    onClick={handleClick}
                    disabled={item.disabled || loading}
                    aria-busy={loading}
                    type="button"
                >
                    {content}
                </button>
            )}
            {info}
        </div>
    );
};

ExtensionCard.propTypes = {
    // eslint-disable-next-line react/forbid-prop-types
    item: PropTypes.object.isRequired,
    loading: PropTypes.bool,
    loadingLabel: PropTypes.string,
    onSelect: PropTypes.func.isRequired
};

const CustomExtensionButton = ({item, label, onSelect}) => {
    const handleClick = React.useCallback(() => onSelect(item), [onSelect, item]);
    return (
        <button
            className={styles.emptyStateButton}
            onClick={handleClick}
            type="button"
        >
            <PackagePlus size={16} />
            {label}
        </button>
    );
};

CustomExtensionButton.propTypes = {
    // eslint-disable-next-line react/forbid-prop-types
    item: PropTypes.object.isRequired,
    label: PropTypes.string.isRequired,
    onSelect: PropTypes.func.isRequired
};

class TWExtensionLibrary extends React.Component {
    constructor (props) {
        super(props);
        this.state = {
            selectedTag: ALL,
            query: ''
        };
        this.handleQuery = this.handleQuery.bind(this);
        this.handleSelectTag = this.handleSelectTag.bind(this);
    }

    handleQuery (e) {
        this.setState({query: e.target.value});
    }

    handleSelectTag (tag) {
        this.setState({selectedTag: tag});
    }

    matchesTag (item) {
        if (this.state.selectedTag === ALL) {
            return true;
        }
        return Array.isArray(item.tags) && item.tags.includes(this.state.selectedTag);
    }

    matchesQuery (item) {
        return matchesExtensionQuery(item, this.state.query, this.props.intl);
    }

    render () {
        const {
            intl,
            tags,
            title,
            onRequestClose,
            onItemSelected,
            onPublish,
            onOpenExtensionStore,
            storeError,
            storeLoading,
            storeOnly,
            loadingExtensionId
        } = this.props;
        const data = this.props.data || [];
        const divider = data.indexOf('---');
        const builtIn = data.slice(0, divider === -1 ? data.length : divider).filter(isExtension);
        const gallery = divider === -1 ? [] : data.slice(divider + 1).filter(isExtension);
        const matches = item => this.matchesTag(item) && this.matchesQuery(item);
        const items = builtIn.concat(gallery);
        const visible = items.filter(matches);
        const top = visible.filter(item => topExtensionIds.has(item.extensionId));
        const sourceOf = item => item.source ||
            (item.tags.includes('marketplace') ? 'marketplace' :
                item.tags.includes('turboshare') ? 'turboshare' :
                    item.tags.includes('mistium') ? 'mistium' :
                        item.tags.includes('sharkpool') ? 'sharkpool' :
                            item.tags.includes('penguinmod') ? 'penguinmod' :
                                item.tags.includes('tw') ? 'tw' : 'scratch');
        const loadingLabel = intl.formatMessage(messages.loadingExtension);
        const isLoading = item => item.extensionId === loadingExtensionId;
        const sourceTitle = source => {
            const tag = tags.find(candidate => candidate.tag === source);
            return tag ? labelOf(tag, intl) : source;
        };
        const sections = sources.map(source => ({
            title: sourceTitle(source),
            items: visible.filter(item =>
                !topExtensionIds.has(item.extensionId) && sourceOf(item) === source
            )
        })).filter(section => section.items.length);
        const showSections = this.state.selectedTag === ALL && !this.state.query.trim() &&
            (top.length || sections.length > 1);

        const sidebarTags = [{tag: ALL, intlLabel: intl.formatMessage(messages.all)}, ...tags];
        const customExtension = builtIn.find(item => item.extensionId === 'custom_extension');

        return (
            <Modal
                className={styles.modalContent}
                contentLabel={title}
                onRequestClose={onRequestClose}
                id={storeOnly ? 'extensionStore' : 'extensionLibrary'}
                width={1040}
                height={720}
                minWidth={760}
                minHeight={520}
            >
                <ModalSidebarLayout className={styles.layout}>
                    {storeOnly ? null : (
                        <ModalSidebar
                            ariaLabel={title}
                            width="wide"
                            footer={onOpenExtensionStore ? (
                                <button
                                    className={styles.storeLink}
                                    onClick={onOpenExtensionStore}
                                    type="button"
                                >
                                    <Store
                                        className={styles.storeLinkIcon}
                                        size={18}
                                    />
                                    <span className={styles.storeLinkLabel}>
                                        {intl.formatMessage(messages.visitStore)}
                                    </span>
                                </button>
                            ) : null}
                        >
                            <ModalSidebarCollapsibleGroup label={intl.formatMessage(messages.groupLabel)}>
                                {sidebarTags.map(tag => (
                                    <TagItem
                                        key={tag.tag}
                                        tag={tag.tag}
                                        label={labelOf(tag, intl)}
                                        selected={this.state.selectedTag === tag.tag}
                                        onSelect={this.handleSelectTag}
                                    />
                                ))}
                            </ModalSidebarCollapsibleGroup>
                        </ModalSidebar>
                    )}

                    <div className={styles.content}>
                        {storeOnly ? (
                            <header className={styles.storeHeader}>
                                <div>
                                    <span className={styles.storeEyebrow}>{'COMMUNITY MARKETPLACE'}</span>
                                    <h1 className={styles.storeTitle}>{title}</h1>
                                    <p className={styles.storeDescription}>
                                        {intl.formatMessage(messages.storeDescription)}
                                    </p>
                                </div>
                                <button
                                    className={styles.storePublish}
                                    onClick={onPublish}
                                    type="button"
                                >
                                    <PackagePlus size={17} />
                                    {intl.formatMessage(messages.storePublish)}
                                </button>
                            </header>
                        ) : null}
                        <div className={styles.searchRow}>
                            <Search
                                className={styles.searchIcon}
                                size={18}
                            />
                            <input
                                className={styles.search}
                                placeholder={intl.formatMessage(messages.search)}
                                aria-label={intl.formatMessage(messages.search)}
                                value={this.state.query}
                                onChange={this.handleQuery}
                                autoFocus
                            />
                        </div>
                        <div className={styles.scroll}>
                            {storeOnly && storeLoading ? (
                                <div
                                    className={styles.storeLoading}
                                    role="status"
                                    aria-live="polite"
                                >
                                    <span
                                        className={styles.storeLoadingSpinner}
                                        aria-hidden="true"
                                    />
                                    <p>{intl.formatMessage(messages.storeLoading)}</p>
                                </div>
                            ) : storeOnly && storeError ? (
                                <div
                                    className={styles.emptyState}
                                    role="alert"
                                >
                                    <p>{intl.formatMessage(messages.storeUnavailable)}</p>
                                    <p>{storeError.message || String(storeError)}</p>
                                </div>
                            ) : visible.length === 0 ? (
                                <div className={styles.emptyState}>
                                    <p>{intl.formatMessage(storeOnly ? messages.storeEmpty : messages.noMatches)}</p>
                                    {customExtension ? (
                                        <CustomExtensionButton
                                            item={customExtension}
                                            label={intl.formatMessage(messages.loadCustom)}
                                            onSelect={onItemSelected}
                                        />
                                    ) : null}
                                </div>
                            ) : showSections ? (
                                <React.Fragment>
                                    {top.length ? (
                                        <div className={styles.grid}>
                                            {top.map((item, index) => (
                                                <ExtensionCard
                                                    key={`${item.extensionId || 'link'}-${index}`}
                                                    item={item}
                                                    loading={isLoading(item)}
                                                    loadingLabel={loadingLabel}
                                                    onSelect={onItemSelected}
                                                />
                                            ))}
                                        </div>
                                    ) : null}
                                    {sections.map(section => (
                                        <ExtensionSection
                                            key={section.title}
                                            title={section.title}
                                        >
                                            {section.items.map((item, index) => (
                                                <ExtensionCard
                                                    key={`${item.extensionId || 'link'}-${index}`}
                                                    item={item}
                                                    loading={isLoading(item)}
                                                    loadingLabel={loadingLabel}
                                                    onSelect={onItemSelected}
                                                />
                                            ))}
                                        </ExtensionSection>
                                    ))}
                                </React.Fragment>
                            ) : (
                                <div className={styles.grid}>
                                    {visible.map((item, index) => (
                                        <ExtensionCard
                                            key={`${item.extensionId || 'link'}-${index}`}
                                            item={item}
                                            loading={isLoading(item)}
                                            loadingLabel={loadingLabel}
                                            onSelect={onItemSelected}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </ModalSidebarLayout>
            </Modal>
        );
    }
}

TWExtensionLibrary.propTypes = {
    intl: intlShape,
    // eslint-disable-next-line react/forbid-prop-types
    data: PropTypes.array,
    tags: PropTypes.arrayOf(PropTypes.object),
    title: PropTypes.string,
    onItemSelected: PropTypes.func.isRequired,
    onPublish: PropTypes.func,
    onOpenExtensionStore: PropTypes.func,
    storeError: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
    storeLoading: PropTypes.bool,
    storeOnly: PropTypes.bool,
    loadingExtensionId: PropTypes.string,
    onRequestClose: PropTypes.func
};

export default injectIntl(TWExtensionLibrary);
