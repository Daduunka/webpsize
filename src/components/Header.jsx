import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Zap, FolderSearch, Settings } from 'lucide-react';
import BrandMark from './BrandMark';

const Header = ({ currentMode = 'fast', onModeChange }) => {
    const { t } = useLanguage();

    return (
        <header style={{
            height: 'var(--header-height)',
            padding: '0 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            WebkitAppRegion: 'drag',
            borderBottom: '1px solid var(--card-border)',
            userSelect: 'none'
        }}>
            {/* Left: Brand Logo (padded for macOS traffic lights) */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                paddingLeft: typeof navigator !== 'undefined' && navigator.userAgent.includes('Mac') ? '80px' : '0px',
                flex: '0 1 180px',
                minWidth: typeof navigator !== 'undefined' && navigator.userAgent.includes('Mac') ? '110px' : '60px'
            }}>
                <BrandMark height={15} style={{ marginRight: '7px' }} />
                <h1 style={{
                    fontSize: '15px',
                    fontWeight: 600,
                    letterSpacing: '0.4px',
                    margin: 0,
                    color: 'var(--text-primary)',
                    whiteSpace: 'nowrap'
                }}>
                    WebP<span className="text-accent">size</span>
                </h1>
            </div>

            {/* Center: Mode Switcher (Fast Mode vs Browser Mode vs Nastavení) */}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    background: 'var(--btn-subtle-bg)',
                    padding: '3px',
                    borderRadius: '8px',
                    border: '1px solid var(--card-border)',
                    WebkitAppRegion: 'no-drag',
                    gap: '2px'
                }}
            >
                <button
                    type="button"
                    onClick={() => onModeChange && onModeChange('fast')}
                    title={t('modes.fastDesc') || 'Hromadná optimalizace a export'}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '5px 12px',
                        fontSize: '12px',
                        fontWeight: currentMode === 'fast' ? 600 : 500,
                        color: currentMode === 'fast' ? '#ffffff' : 'var(--text-secondary)',
                        background: currentMode === 'fast' ? 'var(--accent-color)' : 'transparent',
                        boxShadow: currentMode === 'fast' ? '0 2px 8px var(--accent-glow)' : 'none',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={e => {
                        if (currentMode !== 'fast') e.currentTarget.style.color = 'var(--text-primary)';
                    }}
                    onMouseLeave={e => {
                        if (currentMode !== 'fast') e.currentTarget.style.color = 'var(--text-secondary)';
                    }}
                >
                    <Zap size={13} style={{ color: currentMode === 'fast' ? '#fff' : 'var(--accent-color)' }} />
                    <span>{t('modes.fast') || 'Rychlá konverze'}</span>
                </button>

                <button
                    type="button"
                    onClick={() => onModeChange && onModeChange('browser')}
                    title={t('modes.browserDesc') || 'Prohlížeč, hodnocení a výběr fotografií'}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '5px 12px',
                        fontSize: '12px',
                        fontWeight: currentMode === 'browser' ? 600 : 500,
                        color: currentMode === 'browser' ? '#ffffff' : 'var(--text-secondary)',
                        background: currentMode === 'browser' ? 'var(--accent-color)' : 'transparent',
                        boxShadow: currentMode === 'browser' ? '0 2px 8px var(--accent-glow)' : 'none',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={e => {
                        if (currentMode !== 'browser') e.currentTarget.style.color = 'var(--text-primary)';
                    }}
                    onMouseLeave={e => {
                        if (currentMode !== 'browser') e.currentTarget.style.color = 'var(--text-secondary)';
                    }}
                >
                    <FolderSearch size={13} style={{ color: currentMode === 'browser' ? '#fff' : 'var(--accent-color)' }} />
                    <span>{t('modes.browser') || 'Prohlížeč fotografií'}</span>
                </button>

                <button
                    type="button"
                    onClick={() => onModeChange && onModeChange('settings')}
                    title={t('modes.settingsDesc') || 'Centrální nastavení a předvolby'}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '5px 12px',
                        fontSize: '12px',
                        fontWeight: currentMode === 'settings' ? 600 : 500,
                        color: currentMode === 'settings' ? '#ffffff' : 'var(--text-secondary)',
                        background: currentMode === 'settings' ? 'var(--accent-color)' : 'transparent',
                        boxShadow: currentMode === 'settings' ? '0 2px 8px var(--accent-glow)' : 'none',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={e => {
                        if (currentMode !== 'settings') e.currentTarget.style.color = 'var(--text-primary)';
                    }}
                    onMouseLeave={e => {
                        if (currentMode !== 'settings') e.currentTarget.style.color = 'var(--text-secondary)';
                    }}
                >
                    <Settings size={13} style={{ color: currentMode === 'settings' ? '#fff' : 'var(--accent-color)' }} />
                    <span>{t('modes.settings') || 'Nastavení'}</span>
                </button>
            </div>

            {/* Right: Balancer spacer */}
            <div style={{ flex: '0 1 180px', minWidth: 0 }} />
        </header>
    );
};

export default Header;

