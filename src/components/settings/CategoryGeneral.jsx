import React, { useState } from 'react';
import { openDownloadPage } from '../Footer';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { Globe, Sun, Moon, Laptop, Zap, FolderSearch, Bell, Sparkles, History, RefreshCw, Download } from 'lucide-react';

const CategoryGeneral = ({
    appPreferences,
    onUpdateAppPreference,
    settings,
    onUpdateSetting,
    onUpdateCheckResult
}) => {
    const { t, language, setLanguage } = useLanguage();
    const { theme, setTheme } = useTheme();
    // 'idle' | 'checking' | result object from the main process
    const [updateCheck, setUpdateCheck] = useState('idle');

    const runUpdateCheck = async () => {
        if (!window.electron?.checkForUpdate) return;
        setUpdateCheck('checking');
        try {
            const result = await window.electron.checkForUpdate();
            setUpdateCheck(result || { ok: false });
            if (onUpdateCheckResult) onUpdateCheckResult(result);
        } catch (_) {
            setUpdateCheck({ ok: false });
        }
    };

    const updateCheckMessage = () => {
        if (updateCheck === 'checking') return t('settingsView.general.updatesChecking');
        if (!updateCheck || typeof updateCheck !== 'object') return '';
        if (!updateCheck.ok) return t('settingsView.general.updatesFailed');
        if (updateCheck.newer) return t('settingsView.general.updatesNewer', { version: updateCheck.latest });
        return t('settingsView.general.updatesUpToDate', { version: updateCheck.current });
    };

    const cardStyle = {
        background: 'var(--card-bg)',
        border: '1px solid var(--card-border)',
        borderRadius: '12px',
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '24px',
        flexWrap: 'wrap'
    };

    const labelContainerStyle = {
        flex: '1 1 240px',
        minWidth: 0
    };

    const titleStyle = {
        fontSize: '13px',
        fontWeight: 600,
        color: 'var(--text-primary)',
        marginBottom: '3px'
    };

    const descStyle = {
        fontSize: '12px',
        color: 'var(--text-secondary)',
        lineHeight: 1.4,
        margin: 0
    };

    const buttonPillStyle = (active) => ({
        padding: '6px 14px',
        borderRadius: '7px',
        border: active ? '1px solid var(--accent-color)' : '1px solid var(--card-border)',
        background: active ? 'var(--accent-color)' : 'rgba(255, 255, 255, 0.04)',
        color: active ? '#ffffff' : 'var(--text-secondary)',
        fontSize: '12px',
        fontWeight: active ? 600 : 500,
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        transition: 'all 0.15s ease',
        boxShadow: active ? '0 2px 8px var(--accent-glow)' : 'none'
    });

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* 1. Language */}
            <div style={cardStyle}>
                <div style={labelContainerStyle}>
                    <div style={titleStyle}>{t('settingsView.general.languageTitle') || 'Jazyk aplikace'}</div>
                    <p style={descStyle}>{t('settingsView.general.languageDesc') || 'Zvolte jazyk uživatelského rozhraní.'}</p>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                        type="button"
                        onClick={() => setLanguage('cs')}
                        style={buttonPillStyle(language === 'cs')}
                    >
                        <Globe size={13} />
                        <span>Čeština</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setLanguage('en')}
                        style={buttonPillStyle(language === 'en')}
                    >
                        <Globe size={13} />
                        <span>English</span>
                    </button>
                </div>
            </div>

            {/* 2. Theme */}
            <div style={cardStyle}>
                <div style={labelContainerStyle}>
                    <div style={titleStyle}>{t('settingsView.general.themeTitle') || 'Barevné téma'}</div>
                    <p style={descStyle}>{t('settingsView.general.themeDesc') || 'Přizpůsobte vzhled aplikace systémovému nastavení nebo zvolte pevný režim.'}</p>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                        type="button"
                        onClick={() => setTheme('system')}
                        style={buttonPillStyle(theme === 'system')}
                    >
                        <Laptop size={13} />
                        <span>{t('settingsView.general.themeSystem') || 'Systémové'}</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setTheme('light')}
                        style={buttonPillStyle(theme === 'light')}
                    >
                        <Sun size={13} />
                        <span>{t('settingsView.general.themeLight') || 'Světlé'}</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setTheme('dark')}
                        style={buttonPillStyle(theme === 'dark')}
                    >
                        <Moon size={13} />
                        <span>{t('settingsView.general.themeDark') || 'Tmavé'}</span>
                    </button>
                </div>
            </div>

            {/* 3. Startup Mode */}
            <div style={cardStyle}>
                <div style={labelContainerStyle}>
                    <div style={titleStyle}>{t('settingsView.general.startupTitle') || 'Výchozí režim při spuštění'}</div>
                    <p style={descStyle}>{t('settingsView.general.startupDesc') || 'Vyberte, v jakém režimu má WebPsize naskočit po startu.'}</p>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                        type="button"
                        onClick={() => onUpdateAppPreference('defaultStartupMode', 'fast')}
                        style={buttonPillStyle((appPreferences?.defaultStartupMode || 'fast') === 'fast')}
                    >
                        <Zap size={13} />
                        <span>{t('modes.fast') || 'Rychlá konverze'}</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => onUpdateAppPreference('defaultStartupMode', 'browser')}
                        style={buttonPillStyle((appPreferences?.defaultStartupMode || 'fast') === 'browser')}
                    >
                        <FolderSearch size={13} />
                        <span>{t('modes.browser') || 'Prohlížeč fotografií'}</span>
                    </button>
                </div>
            </div>

            {/* 3b. Continue where you left off */}
            <div style={cardStyle}>
                <div style={labelContainerStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <History size={14} className="text-accent" />
                        <span style={titleStyle}>{t('settingsView.general.restoreSessionTitle') || 'Po spuštění pokračovat tam, kde jste skončili'}</span>
                    </div>
                    <p style={descStyle}>{t('settingsView.general.restoreSessionDesc') || 'Prohlížeč fotografií znovu otevře naposledy otevřenou složku.'}</p>
                </div>
                <div>
                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '10px' }}>
                        <input
                            type="checkbox"
                            checked={appPreferences?.restoreLastSession !== false}
                            onChange={(e) => onUpdateAppPreference('restoreLastSession', e.target.checked)}
                            style={{
                                width: '18px',
                                height: '18px',
                                accentColor: 'var(--accent-color)',
                                cursor: 'pointer'
                            }}
                        />
                    </label>
                </div>
            </div>

            {/* 4. Notifications */}
            <div style={cardStyle}>
                <div style={labelContainerStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Bell size={14} className="text-accent" />
                        <span style={titleStyle}>{t('settingsView.general.notificationsTitle') || 'Systémová oznámení'}</span>
                    </div>
                    <p style={descStyle}>{t('settingsView.general.notificationsDesc') || 'Zobrazit oznámení operačního systému po dokončení exportu dávky.'}</p>
                </div>
                <div>
                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '10px' }}>
                        <input
                            type="checkbox"
                            checked={settings?.showNotification !== false}
                            onChange={(e) => onUpdateSetting('showNotification', e.target.checked)}
                            style={{
                                width: '18px',
                                height: '18px',
                                accentColor: 'var(--accent-color)',
                                cursor: 'pointer'
                            }}
                        />
                    </label>
                </div>
            </div>

            {/* 4b. Update check */}
            <div style={cardStyle}>
                <div style={labelContainerStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <RefreshCw size={14} className="text-accent" />
                        <span style={titleStyle}>{t('settingsView.general.updatesTitle')}</span>
                    </div>
                    <p style={descStyle}>{t('settingsView.general.updatesDesc')}</p>
                    {updateCheck !== 'idle' && (
                        <p
                            role="status"
                            style={{
                                ...descStyle,
                                marginTop: '6px',
                                color: updateCheck?.ok === false ? 'var(--text-secondary)' : 'var(--text-primary)',
                                fontWeight: 500
                            }}
                        >
                            {updateCheckMessage()}
                        </p>
                    )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {updateCheck?.ok && updateCheck.newer && (
                        <button
                            type="button"
                            onClick={() => (updateCheck.canAutoInstall ? window.electron?.downloadUpdate?.() : openDownloadPage(language))}
                            style={buttonPillStyle(true)}
                        >
                            <Download size={13} />
                            <span>{updateCheck.canAutoInstall ? t('footer.updateInstall') : t('footer.updateDownload')}</span>
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={runUpdateCheck}
                        disabled={updateCheck === 'checking'}
                        style={{ ...buttonPillStyle(false), opacity: updateCheck === 'checking' ? 0.6 : 1 }}
                    >
                        <RefreshCw size={13} />
                        <span>{t('settingsView.general.updatesCheckNow')}</span>
                    </button>
                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '10px' }}>
                        <input
                            type="checkbox"
                            checked={appPreferences?.checkForUpdates !== false}
                            onChange={(e) => onUpdateAppPreference('checkForUpdates', e.target.checked)}
                            aria-label={t('settingsView.general.updatesTitle')}
                            style={{
                                width: '18px',
                                height: '18px',
                                accentColor: 'var(--accent-color)',
                                cursor: 'pointer'
                            }}
                        />
                    </label>
                </div>
            </div>

            {/* 4c. Automatic updates */}
            <div style={{ ...cardStyle, opacity: appPreferences?.checkForUpdates !== false ? 1 : 0.55 }}>
                <div style={labelContainerStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Download size={14} className="text-accent" />
                        <span style={titleStyle}>{t('settingsView.general.autoUpdateTitle')}</span>
                    </div>
                    <p style={descStyle}>{t('settingsView.general.autoUpdateDesc')}</p>
                </div>
                <div>
                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '10px' }}>
                        <input
                            type="checkbox"
                            checked={appPreferences?.autoDownloadUpdates === true}
                            disabled={appPreferences?.checkForUpdates === false}
                            onChange={(e) => onUpdateAppPreference('autoDownloadUpdates', e.target.checked)}
                            aria-label={t('settingsView.general.autoUpdateTitle')}
                            style={{
                                width: '18px',
                                height: '18px',
                                accentColor: 'var(--accent-color)',
                                cursor: 'pointer'
                            }}
                        />
                    </label>
                </div>
            </div>

            {/* 5. Onboarding Guide on Next Startup */}
            <div style={cardStyle}>
                <div style={labelContainerStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Sparkles size={14} className="text-accent" />
                        <span style={titleStyle}>{t('settingsView.general.onboardingTitle') || 'Zobrazit úvodního průvodce při příštím spuštění'}</span>
                    </div>
                    <p style={descStyle}>{t('settingsView.general.onboardingDesc') || 'Při následujícím spuštění aplikace WebPsize otevře úvodní představení hlavních funkcí. Neovlivní aktuální práci.'}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {appPreferences?.showOnboardingOnNextStartup && (
                        <span style={{
                            fontSize: '11px',
                            color: '#38bdf8',
                            background: 'rgba(56, 189, 248, 0.1)',
                            border: '1px solid rgba(56, 189, 248, 0.25)',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            fontWeight: 500
                        }}>
                            {t('settingsView.general.onboardingScheduled') || 'Bude zobrazeno při startu'}
                        </span>
                    )}
                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '10px' }}>
                        <input
                            type="checkbox"
                            checked={Boolean(appPreferences?.showOnboardingOnNextStartup)}
                            onChange={(e) => onUpdateAppPreference('showOnboardingOnNextStartup', e.target.checked)}
                            style={{
                                width: '18px',
                                height: '18px',
                                accentColor: 'var(--accent-color)',
                                cursor: 'pointer'
                            }}
                        />
                    </label>
                </div>
            </div>
        </div>
    );
};

export default CategoryGeneral;
