import classNames from 'classnames';
import PropTypes from 'prop-types';
import React from 'react';
import {connect} from 'react-redux';
import {FormattedMessage} from 'react-intl';
import {LogOut, Settings, ShieldCheck, Trophy, User, UserCog, Wallet} from 'lucide-react';

import MenuLabel from './tw-menu-label.jsx';
import MenuBarMenu from './menu-bar-menu.jsx';
import {MenuSection} from '../menu/menu.jsx';
import MenuItemContainer from '../../containers/menu-item.jsx';
import Avatar from '../mw-avatar/avatar.jsx';
import ChevronDown from './ChevronDown.jsx';
import menuBarStyles from './menu-bar.css';
import accountNavStyles from './account-nav.css';
import {
    openAccountMenu,
    closeAccountMenu,
    accountMenuOpen
} from '../../reducers/menus.js';
import {openSettingsModal} from '../../reducers/modals.js';
import communityEnabled from '../../lib/community/enabled.js';
import {hasRotur} from '../../lib/rotur/availability.js';
import {resolveAvatarUrl} from '../../lib/mw/turboshare-avatar.js';
import {beginSignIn, getAccessToken} from '../../lib/mw/turboshare-sso.js';

const ACCOUNTS_URL = 'https://accounts.turboshare.org.uk';

const studioHomeUrl = () => `${window.location.origin}/`;

const redirectToAccounts = (target, params) => {
    const url = new URL(target);
    Object.keys(params).forEach(key => url.searchParams.set(key, params[key]));
    window.location.href = url.href;
};

const signOutRedirect = () => {
    redirectToAccounts(`${ACCOUNTS_URL}/`, {
        action: 'logout',
        redirect: studioHomeUrl()
    });
};

const getAdminLabel = (openReports, openErrors) => {
    const total = Number(openReports || 0) + Number(openErrors || 0);
    if (total > 0) {
        return (
            <FormattedMessage
                defaultMessage="Admin ({count})"
                description="Rotur account menu link to the admin page, with the number of open reports and errors"
                id="mw.rotur.accountMenu.adminWithCount"
                values={{count: total}}
            />
        );
    }
    return (
        <FormattedMessage
            defaultMessage="Admin"
            description="Rotur account menu link to the admin page"
            id="mw.rotur.accountMenu.admin"
        />
    );
};

const RoturAccount = props => {
    const displayName = props.usernameOverride || props.username;
    // True when the shown identity comes from the main page (cosmetic), not Rotur.
    const cosmetic = Boolean(props.usernameOverride) && !props.username;
    const hasStudioSession = cosmetic && Boolean(getAccessToken());

    const [avatarSrc, setAvatarSrc] = React.useState('');
    const [signInError, setSignInError] = React.useState('');
    React.useEffect(() => {
        let cancelled = false;
        setAvatarSrc('');
        if (displayName) {
            resolveAvatarUrl(displayName).then(url => {
                if (!cancelled) setAvatarSrc(url);
            });
        }
        return () => {
            cancelled = true;
        };
    }, [displayName]);

    const handleLogout = React.useCallback(() => {
        props.onCloseMenu();
        if (props.onLogout) {
            props.onLogout();
            return;
        }
        signOutRedirect();
    }, [props.onCloseMenu, props.onLogout]);

    const handleOpenSettings = React.useCallback(() => {
        props.onCloseMenu();
        props.onOpenSettings();
    }, [props.onCloseMenu, props.onOpenSettings]);

    const handleSignIn = React.useCallback(async () => {
        setSignInError('');
        try {
            if (props.onOpenLogin) {
                await props.onOpenLogin();
            } else {
                await beginSignIn();
            }
        } catch (error) {
            setSignInError(error.message || 'TurboShare sign-in failed.');
        }
    }, [props.onOpenLogin]);

    const handleProfile = React.useCallback(() => {
        props.onCloseMenu();
        window.location.href = `https://turboshare.org.uk/users/${encodeURIComponent(displayName)}`;
    }, [props.onCloseMenu, displayName]);

    // The desktop app has no Rotur, so nobody signs in.
    if (!hasRotur()) return null;

    if (!displayName) {
        return (
            <React.Fragment>
                <button
                    type="button"
                    className={classNames(
                        menuBarStyles.menuBarItem,
                        menuBarStyles.hoverable,
                        accountNavStyles.loginButton
                    )}
                    onClick={handleSignIn}
                >
                    <FormattedMessage
                        defaultMessage="Sign in"
                        description="Menu bar item to sign in with a TurboShare account"
                        id="mw.rotur.menuBar.login"
                    />
                </button>
                {signInError ? <span role="alert">{signInError}</span> : null}
            </React.Fragment>
        );
    }

    const go = path => () => {
        props.onCloseMenu();
        if (props.showEditorItems) {
            window.open(path, '_blank', 'noopener');
        } else {
            window.location.href = path;
        }
    };

    return (
        <MenuLabel
            ariaLabel={displayName}
            open={props.menuOpen}
            onOpen={props.onOpenMenu}
            onClose={props.onCloseMenu}
        >
            <Avatar
                className={accountNavStyles.avatar}
                username={displayName}
                src={avatarSrc}
                size={32}
            />
            <span className={accountNavStyles.profileName}>
                {displayName}
            </span>
            <ChevronDown size={8} />
            <MenuBarMenu
                className={menuBarStyles.menuBarMenu}
                open={props.menuOpen}
                place={props.isRtl ? 'right' : 'left'}
            >
                {cosmetic ? (
                    <React.Fragment>
                        <MenuItemContainer
                            onClick={handleProfile}
                        >
                            <User />
                            <FormattedMessage
                                defaultMessage="My profile"
                                description="Account menu item linking to the TurboShare profile"
                                id="mw.rotur.accountMenu.profile"
                            />
                        </MenuItemContainer>
                        {props.showEditorItems && props.onOpenSettings ? (
                            <MenuItemContainer onClick={handleOpenSettings}>
                                <Settings />
                                <FormattedMessage
                                    defaultMessage="Settings"
                                    description="Text to link to settings, in the account navigation menu"
                                    id="mw.rotur.accountMenu.settings"
                                />
                            </MenuItemContainer>
                        ) : null}
                        {props.showEditorItems && !hasStudioSession ? (
                            <MenuItemContainer onClick={handleSignIn}>
                                <User />
                                <FormattedMessage
                                    defaultMessage="Sign in"
                                    description="Menu item to sign in to a TurboShare account"
                                    id="mw.rotur.menuBar.login"
                                />
                            </MenuItemContainer>
                        ) : null}
                        {signInError ? <span role="alert">{signInError}</span> : null}
                    </React.Fragment>
                ) : (
                    <MenuItemContainer onClick={go(`/users/${encodeURIComponent(displayName)}`)}>
                        <User />
                        <FormattedMessage
                            defaultMessage="Profile"
                            description="Text to link to my user profile, in the account navigation menu"
                            id="gui.accountMenu.profile"
                        />
                    </MenuItemContainer>
                )}
                {cosmetic ? null : (props.showEditorItems && props.onOpenSettings ? (
                    <MenuItemContainer onClick={handleOpenSettings}>
                        <Settings />
                        <FormattedMessage
                            defaultMessage="Settings"
                            description="Text to link to settings, in the Rotur account navigation menu"
                            id="mw.rotur.accountMenu.settings"
                        />
                    </MenuItemContainer>
                ) : null)}
                {cosmetic ? null : (props.showEditorItems ? null : (
                    <React.Fragment>
                        <MenuItemContainer onClick={go('/leaderboard')}>
                            <Trophy />
                            <FormattedMessage
                                defaultMessage="Leaderboard"
                                description="Text to link to the leaderboard, in the Rotur account navigation menu"
                                id="mw.rotur.accountMenu.leaderboard"
                            />
                        </MenuItemContainer>
                        <MenuItemContainer onClick={go('/wallet')}>
                            <Wallet />
                            <FormattedMessage
                                defaultMessage="Wallet"
                                description="Link to your wallet, in the Rotur account navigation menu"
                                id="mw.rotur.accountMenu.wallet"
                            />
                        </MenuItemContainer>
                        {props.isAdmin ? (
                            <MenuItemContainer onClick={go('/admin')}>
                                <ShieldCheck />
                                <span>{getAdminLabel(props.openReports, props.openErrors)}</span>
                            </MenuItemContainer>
                        ) : null}
                    </React.Fragment>
                ))}
                {cosmetic ? null : (props.showEditorItems && !communityEnabled ? null : (
                    <MenuItemContainer onClick={go('/settings')}>
                        {props.showEditorItems ? <UserCog /> : <Settings />}
                        {props.showEditorItems ? (
                            <FormattedMessage
                                defaultMessage="Account settings"
                                description="Editor account menu item that opens account settings on the website"
                                id="mw.rotur.accountMenu.accountSettings"
                            />
                        ) : (
                            <FormattedMessage
                                defaultMessage="Settings"
                                description="Text to link to settings, in the Rotur account navigation menu"
                                id="mw.rotur.accountMenu.settings"
                            />
                        )}
                    </MenuItemContainer>
                ))}
                <MenuSection>
                    <MenuItemContainer
                        onClick={handleLogout}
                    >
                        <LogOut />
                        <FormattedMessage
                            defaultMessage="Sign out"
                            description="Text to link to sign out, in the account navigation menu"
                            id="gui.accountMenu.signOut"
                        />
                    </MenuItemContainer>
                </MenuSection>
            </MenuBarMenu>
        </MenuLabel>
    );
};

RoturAccount.propTypes = {
    isAdmin: PropTypes.bool,
    isRtl: PropTypes.bool,
    menuOpen: PropTypes.bool,
    onCloseMenu: PropTypes.func.isRequired,
    onLogout: PropTypes.func,
    onOpenLogin: PropTypes.func,
    onOpenMenu: PropTypes.func.isRequired,
    onOpenSettings: PropTypes.func,
    openReports: PropTypes.number,
    openErrors: PropTypes.number,
    showEditorItems: PropTypes.bool,
    username: PropTypes.string,
    usernameOverride: PropTypes.string
};

RoturAccount.defaultProps = {
    isAdmin: false,
    openReports: 0,
    openErrors: 0,
    showEditorItems: true
};

const mapStateToProps = state => ({
    isRtl: state.locales.isRtl,
    menuOpen: accountMenuOpen(state),
    username: state.scratchGui.rotur.username,
    usernameOverride: state.scratchGui.rotur.usernameOverride
});

const mapDispatchToProps = dispatch => ({
    onOpenMenu: () => dispatch(openAccountMenu()),
    onCloseMenu: () => dispatch(closeAccountMenu()),
    onOpenSettings: () => dispatch(openSettingsModal())
});

export {RoturAccount};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(RoturAccount);
