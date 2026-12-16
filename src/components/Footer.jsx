import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { Info, Coffee, Sun, Moon, Monitor, Download, X, RefreshCw, AlertCircle } from 'lucide-react';
import packageJson from '../../package.json';

export const downloadPageUrl = (language) =>
    language === 'en' ? 'https://webpsize.eu/en/#stazeni' : 'https://webpsize.eu/#stazeni';

export const openDownloadPage = (language) => {
    const url = downloadPageUrl(language);
    if (window.electron && window.electron.openDownloadPage) {
        window.electron.openDownloadPage(language);
    } else if (window.electron && window.electron.openExternal) {
        window.electron.openExternal(url);
    } else {
        window.open(url, '_blank');
    }
};

const Footer = ({ onAboutClick, updateInfo, updateStatus, onOpenUpdate, onDismissUpdate }) => {
    const { t, language } = useLanguage();

    // What the update pill says and does, by phase reported from the main process
    const phase = updateStatus?.phase;
    const open = () => onOpenUpdate && onOpenUpdate();
    const updatePill = !updateInfo ? null
        : phase === 'downloading' ? { icon: RefreshCw, text: t('footer.updateDownloading', { version: updateInfo.latest, percent: updateStatus.percent || 0 }), action: open, dismiss: false }
        : phase === 'ready' ? { icon: RefreshCw, text: t('footer.updateReady', { version: updateInfo.latest }), cta: t('footer.updateRestart'), action: open, dismiss: false, title: t('footer.updateReadyHint') }
        : phase === 'installing' ? { icon: RefreshCw, text: t('footer.updateInstalling'), action: null, dismiss: false }
        : phase === 'error' ? { icon: AlertCircle, text: t('footer.updateFailed'), cta: t('footer.updateDownloadManually'), action: open, dismiss: true, title: updateStatus.error }
        : { icon: Download, text: t('footer.updateAvailable', { version: updateInfo.latest }), cta: updateInfo.canAutoInstall ? t('footer.updateInstall') : t('footer.updateDownload'), action: open, dismiss: true };

    const { theme, setTheme } = useTheme();

    const getButtonStyle = (targetTheme) => {
        const isActive = theme === targetTheme;
        return {
            background: isActive ? 'var(--card-hover, rgba(255,255,255,0.18))' : 'transparent',
            color: isActive ? 'var(--accent-color, #4cc9f0)' : 'var(--text-secondary)',
            border: isActive ? '1px solid var(--card-border)' : '1px solid transparent',
            borderRadius: '3px',
            width: '20px',
            height: '18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            padding: 0,
            opacity: isActive ? 1 : 0.65,
            transition: 'opacity 0.15s, color 0.15s, background 0.15s'
        };
    };

    return (
        <footer style={{
            height: '32px',
            padding: '0 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '11px',
            color: 'var(--text-secondary)',
            borderTop: '1px solid var(--card-border)',
            background: 'var(--bg-main)', // Vizualni oddeleni
            userSelect: 'none' // Non-interactive text selection
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <button
                    onClick={() => {
                        const url = "https://ko-fi.com/dakop";
                        if (window.electron && window.electron.openExternal) {
                            window.electron.openExternal(url);
                        } else {
                            window.open(url, '_blank');
                        }
                    }}
                    style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'var(--text-secondary)',
                        padding: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: 0.7,
                        transition: 'opacity 0.2s, color 0.2s',
                        borderRadius: '4px'
                    }}
                    onMouseEnter={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.color = '#FFDD00'; }}
                    onMouseLeave={e => { e.currentTarget.style.opacity = '0.7'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                    title={t('footer.donate')}
                    aria-label={t('footer.donate')}
                >
                    <Coffee size={14} />
                </button>

                <div style={{
                    width: '1px',
                    height: '13px',
                    background: 'var(--card-border)',
                    opacity: 0.8,
                    margin: '0 2px'
                }} />

                {/* Přepínač motivu vzhledu (Světlý / Tmavý / Systém) */}
                <div
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        background: 'var(--card-bg, rgba(255, 255, 255, 0.05))',
                        border: '1px solid var(--card-border)',
                        borderRadius: '5px',
                        padding: '1px',
                        gap: '1px'
                    }}
                    role="radiogroup"
                    aria-label={t('settingsView.general.themeTitle') || 'Barevné téma'}
                >
                    <button
                        type="button"
                        onClick={() => setTheme('light')}
                        style={getButtonStyle('light')}
                        onMouseEnter={e => { if (theme !== 'light') { e.currentTarget.style.opacity = '1'; e.currentTarget.style.color = 'var(--text-primary)'; } }}
                        onMouseLeave={e => { if (theme !== 'light') { e.currentTarget.style.opacity = '0.65'; e.currentTarget.style.color = 'var(--text-secondary)'; } }}
                        title={`${t('settingsView.general.themeLight') || 'Světlé'} (Light)`}
                        aria-label={`${t('settingsView.general.themeLight') || 'Světlé'} (Light)`}
                        aria-checked={theme === 'light'}
                        role="radio"
                    >
                        <Sun size={12} />
                    </button>

                    <button
                        type="button"
                        onClick={() => setTheme('dark')}
                        style={getButtonStyle('dark')}
                        onMouseEnter={e => { if (theme !== 'dark') { e.currentTarget.style.opacity = '1'; e.currentTarget.style.color = 'var(--text-primary)'; } }}
                        onMouseLeave={e => { if (theme !== 'dark') { e.currentTarget.style.opacity = '0.65'; e.currentTarget.style.color = 'var(--text-secondary)'; } }}
                        title={`${t('settingsView.general.themeDark') || 'Tmavé'} (Dark)`}
                        aria-label={`${t('settingsView.general.themeDark') || 'Tmavé'} (Dark)`}
                        aria-checked={theme === 'dark'}
                        role="radio"
                    >
                        <Moon size={12} />
                    </button>

                    <button
                        type="button"
                        onClick={() => setTheme('system')}
                        style={getButtonStyle('system')}
                        onMouseEnter={e => { if (theme !== 'system') { e.currentTarget.style.opacity = '1'; e.currentTarget.style.color = 'var(--text-primary)'; } }}
                        onMouseLeave={e => { if (theme !== 'system') { e.currentTarget.style.opacity = '0.65'; e.currentTarget.style.color = 'var(--text-secondary)'; } }}
                        title={`${t('settingsView.general.themeSystem') || 'Systémové'} (System)`}
                        aria-label={`${t('settingsView.general.themeSystem') || 'Systémové'} (System)`}
                        aria-checked={theme === 'system'}
                        role="radio"
                    >
                        <Monitor size={12} />
                    </button>
                </div>

                <div style={{
                    width: '1px',
                    height: '13px',
                    background: 'var(--card-border)',
                    opacity: 0.8,
                    margin: '0 2px'
                }} />

                <button
                    onClick={onAboutClick}
                    style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        padding: '4px 6px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        opacity: 0.75,
                        transition: 'opacity 0.2s, color 0.2s',
                        fontSize: '11px',
                        fontFamily: 'inherit',
                        borderRadius: '4px'
                    }}
                    onMouseEnter={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                    onMouseLeave={e => { e.currentTarget.style.opacity = '0.75'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                    title={t('footer.aboutApp') || 'O aplikaci WebPsize'}
                >
                    <Info size={14} />
                    <span style={{ fontWeight: 500 }}>{t('footer.aboutApp') || 'O aplikaci WebPsize'}</span>
                </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {updatePill && (
                    <div
                        role="status"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '2px',
                            border: `1px solid ${phase === 'error' ? 'var(--card-border)' : 'var(--accent-color)'}`,
                            borderRadius: '999px',
                            background: 'var(--card-bg, rgba(255,255,255,0.05))',
                            paddingLeft: '2px'
                        }}
                    >
                        <button
                            type="button"
                            onClick={updatePill.action || undefined}
                            disabled={!updatePill.action}
                            title={updatePill.title || (language === 'en' ? updateInfo.notes?.en : updateInfo.notes?.cs) || ''}
                            style={{
                                background: 'none',
                                border: 'none',
                                cursor: updatePill.action ? 'pointer' : 'default',
                                color: phase === 'error' ? 'var(--text-secondary)' : 'var(--accent-color)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: updatePill.dismiss ? '2px 6px' : '2px 9px 2px 6px',
                                fontSize: '11px',
                                fontWeight: 600,
                                fontFamily: 'inherit',
                                fontVariantNumeric: 'tabular-nums'
                            }}
                        >
                            <updatePill.icon size={12} />
                            <span>{updatePill.text}</span>
                            {updatePill.cta && <span style={{ opacity: 0.6 }}>·</span>}
                            {updatePill.cta && <span>{updatePill.cta}</span>}
                        </button>
                        {updatePill.dismiss && (
                            <button
                                type="button"
                                onClick={() => onDismissUpdate && onDismissUpdate(updateInfo.latest)}
                                title={t('footer.updateDismiss')}
                                aria-label={t('footer.updateDismiss')}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    color: 'var(--text-secondary)',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    padding: '3px 6px 3px 2px'
                                }}
                            >
                                <X size={11} />
                            </button>
                        )}
                    </div>
                )}
                <span style={{ opacity: 0.5, fontSize: '11px' }}>v{packageJson.version || '1.4.5'}</span>
            </div>
        </footer>
    );
};

export default Footer;
