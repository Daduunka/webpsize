import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import {
    Sliders,
    FolderOutput,
    FolderSearch,
    Info,
    Check
} from 'lucide-react';

import CategoryGeneral from './CategoryGeneral';
import CategoryExport from './CategoryExport';
import CategoryBrowser from './CategoryBrowser';
import CategoryAbout from './CategoryAbout';

const SettingsView = ({
    initialCategory = 'general',
    settings,
    onUpdateSetting,
    appPreferences,
    onUpdateAppPreference,
    onResetDefaults,
    onUpdateCheckResult,
    customProfiles = [],
    onApplyProfile,
    onCreateProfile,
    onDeleteProfile,
    onDuplicateProfile,
    onExportProfiles,
    onImportProfiles
}) => {
    const { t } = useLanguage();
    const [activeCategory, setActiveCategory] = useState(initialCategory);
    const [savedNotification, setSavedNotification] = useState(false);

    useEffect(() => {
        if (initialCategory) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setActiveCategory(initialCategory);
        }
    }, [initialCategory]);

    const handleSettingChange = (key, value) => {
        onUpdateSetting(key, value);
        showSaved();
    };

    const handleAppPreferenceChange = (key, value) => {
        onUpdateAppPreference(key, value);
        showSaved();
    };

    const showSaved = () => {
        setSavedNotification(true);
        setTimeout(() => setSavedNotification(false), 1200);
    };

    const categories = [
        {
            id: 'general',
            label: t('settingsView.nav.general') || 'Obecné a vzhled',
            desc: t('settingsView.nav.generalDesc') || 'Jazyk, motiv a oznámení',
            icon: Sliders
        },
        {
            id: 'export',
            label: t('settingsView.nav.export') || 'Export a pravidla',
            desc: t('settingsView.nav.exportDesc') || 'Kolize názvů a akce po dokončení',
            icon: FolderOutput
        },
        {
            id: 'browser',
            label: t('settingsView.nav.browser') || 'Prohlížeč fotografií a data',
            desc: t('settingsView.nav.browserDesc') || 'XMP metadata, databáze a reset',
            icon: FolderSearch
        },
        {
            id: 'about',
            label: t('settingsView.nav.about') || 'O aplikaci',
            desc: t('settingsView.nav.aboutDesc') || 'Informace, zkratky a nápověda',
            icon: Info
        }
    ];

    const currentCatInfo = categories.find((c) => c.id === activeCategory) || categories[0];

    return (
        <div style={{
            flex: 1,
            display: 'flex',
            overflow: 'hidden',
            background: 'var(--bg-main)',
            position: 'relative',
            userSelect: 'none'
        }}>
            {/* Left Sidebar Navigation */}
            <aside style={{
                width: '260px',
                minWidth: '220px',
                borderRight: '1px solid var(--card-border)',
                background: 'rgba(0, 0, 0, 0.12)',
                display: 'flex',
                flexDirection: 'column',
                padding: '16px 12px',
                gap: '4px'
            }}>
                <div style={{ padding: '4px 10px 14px 10px' }}>
                    <h2 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                        {t('settingsView.title') || 'Nastavení'}
                    </h2>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>
                        {t('settingsView.subtitle') || 'Globální předvolby aplikace'}
                    </span>
                </div>

                {categories.map((cat) => {
                    const Icon = cat.icon;
                    const isActive = activeCategory === cat.id;
                    return (
                        <button
                            key={cat.id}
                            type="button"
                            onClick={() => setActiveCategory(cat.id)}
                            style={{
                                width: '100%',
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '10px',
                                padding: '10px 12px',
                                borderRadius: '10px',
                                border: 'none',
                                background: isActive ? 'var(--accent-color)' : 'transparent',
                                color: isActive ? '#ffffff' : 'var(--text-primary)',
                                cursor: 'pointer',
                                textAlign: 'left',
                                transition: 'all 0.15s ease',
                                boxShadow: isActive ? '0 2px 10px var(--accent-glow)' : 'none'
                            }}
                            onMouseEnter={(e) => {
                                if (!isActive) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                            }}
                            onMouseLeave={(e) => {
                                if (!isActive) e.currentTarget.style.background = 'transparent';
                            }}
                        >
                            <Icon size={16} style={{ marginTop: '2px', flexShrink: 0, color: isActive ? '#fff' : 'var(--accent-color)' }} />
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontSize: '12.5px', fontWeight: isActive ? 600 : 500, lineHeight: 1.2 }}>
                                    {cat.label}
                                </div>
                                <div style={{
                                    fontSize: '10.5px',
                                    color: isActive ? 'rgba(255,255,255,0.85)' : 'var(--text-secondary)',
                                    marginTop: '2px',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                }}>
                                    {cat.desc}
                                </div>
                            </div>
                        </button>
                    );
                })}
            </aside>

            {/* Right Main Content */}
            <main style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                background: 'var(--bg-main)'
            }}>
                {/* Category Header */}
                <header style={{
                    padding: '16px 28px',
                    borderBottom: '1px solid var(--card-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'rgba(255, 255, 255, 0.01)'
                }}>
                    <div>
                        <h2 style={{ fontSize: '17px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                            {currentCatInfo.label}
                        </h2>
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px', display: 'block' }}>
                            {currentCatInfo.desc}
                        </span>
                    </div>

                    {/* Saved Toast Indicator */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '4px 10px',
                        borderRadius: '20px',
                        background: 'rgba(16, 185, 129, 0.12)',
                        border: '1px solid rgba(16, 185, 129, 0.3)',
                        color: '#10b981',
                        fontSize: '11px',
                        fontWeight: 600,
                        opacity: savedNotification ? 1 : 0,
                        transform: savedNotification ? 'scale(1)' : 'scale(0.9)',
                        transition: 'opacity 0.2s ease, transform 0.2s ease',
                        pointerEvents: 'none'
                    }}>
                        <Check size={12} />
                        <span>{t('settingsView.savedBadge') || 'Uloženo'}</span>
                    </div>
                </header>

                {/* Category Scrollable Body */}
                <div style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: '24px 28px'
                }}>
                    <div style={{ maxWidth: '800px' }}>
                        {activeCategory === 'general' && (
                            <CategoryGeneral
                                appPreferences={appPreferences}
                                onUpdateAppPreference={handleAppPreferenceChange}
                                settings={settings}
                                onUpdateSetting={handleSettingChange}
                                onUpdateCheckResult={onUpdateCheckResult}
                            />
                        )}

                        {activeCategory === 'export' && (
                            <CategoryExport
                                settings={settings}
                                onUpdateSetting={handleSettingChange}
                                appPreferences={appPreferences}
                                onUpdateAppPreference={handleAppPreferenceChange}
                                customProfiles={customProfiles}
                                onApplyProfile={onApplyProfile}
                                onCreateProfile={onCreateProfile}
                                onDeleteProfile={onDeleteProfile}
                                onDuplicateProfile={onDuplicateProfile}
                                onExportProfiles={onExportProfiles}
                                onImportProfiles={onImportProfiles}
                            />
                        )}

                        {activeCategory === 'browser' && (
                            <CategoryBrowser
                                appPreferences={appPreferences}
                                onUpdateAppPreference={handleAppPreferenceChange}
                                onResetDefaults={onResetDefaults}
                            />
                        )}

                        {activeCategory === 'about' && (
                            <CategoryAbout />
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default SettingsView;
