import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Star, Database, RotateCcw, ShieldCheck, Info, FileCode2, Camera, Image, Trash2, Folder, Check } from 'lucide-react';
import ConfirmResetModal from './ConfirmResetModal';

const CategoryBrowser = ({
    appPreferences,
    onUpdateAppPreference,
    onResetDefaults
}) => {
    const { t } = useLanguage();
    const [ratingsCount, setRatingsCount] = useState(null);
    const [showResetModal, setShowResetModal] = useState(false);
    const [thumbStats, setThumbStats] = useState(null);
    const [isClearingThumbs, setIsClearingThumbs] = useState(false);
    const [clearSuccess, setClearSuccess] = useState(false);

    const fetchThumbStats = async () => {
        if (window.electron && window.electron.getThumbnailCacheStats) {
            try {
                const stats = await window.electron.getThumbnailCacheStats();
                setThumbStats(stats);
            } catch (_) {}
        }
    };

    useEffect(() => {
        let isMounted = true;
        const fetchRatingsCount = async () => {
            if (window.electron && window.electron.browserGetRatingsCount) {
                try {
                    const count = await window.electron.browserGetRatingsCount();
                    if (isMounted) {
                        setRatingsCount(typeof count === 'number' ? count : 0);
                    }
                } catch {
                    if (isMounted) setRatingsCount(0);
                }
            } else {
                if (isMounted) setRatingsCount(0);
            }
        };
        fetchRatingsCount();
        fetchThumbStats();
        return () => { isMounted = false; };
    }, []);


    const handleClearThumbnails = async () => {
        if (window.electron && window.electron.clearThumbnailCache) {
            setIsClearingThumbs(true);
            try {
                const res = await window.electron.clearThumbnailCache();
                setThumbStats(res);
                setClearSuccess(true);
                setTimeout(() => setClearSuccess(false), 2200);
            } catch (_) {}
            setIsClearingThumbs(false);
        }
    };

    const handleOpenThumbDir = () => {
        if (window.electron && window.electron.openThumbnailCacheDir) {
            window.electron.openThumbnailCacheDir();
        }
    };

    const formatSize = (bytes) => {
        if (!bytes || bytes === 0) return '0 KB';
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* 1. XMP Rating Import */}
            <div style={cardStyle}>
                <div style={labelContainerStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Star size={14} className="text-accent" />
                        <span style={titleStyle}>{t('settingsView.browser.xmpTitle') || 'Čtení hodnocení z XMP metadat'}</span>
                    </div>
                    <p style={descStyle}>{t('settingsView.browser.xmpDesc') || 'Při procházení složky pasivně načítat existující hodnocení (např. z Lightroomu). Do originálních fotografií se nikdy nezapisuje.'}</p>
                </div>
                <div>
                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '10px' }}>
                        <input
                            type="checkbox"
                            checked={appPreferences?.readXmpRating !== false}
                            onChange={(e) => onUpdateAppPreference('readXmpRating', e.target.checked)}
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

            {/* 2. Write XMP Sidecar Rating */}
            <div style={cardStyle}>
                <div style={labelContainerStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FileCode2 size={14} className="text-accent" />
                        <span style={titleStyle}>{t('settingsView.browser.writeXmpTitle') || 'Ukládat hodnocení a příznaky do XMP souborů (.xmp)'}</span>
                    </div>
                    <p style={descStyle}>{t('settingsView.browser.writeXmpDesc') || 'Při změně hodnocení (1–5 ★), příznaku (Pick / Reject) nebo barevného štítku vytvoří nebo aktualizuje doprovodný soubor .xmp vedle originálu pro kompatibilitu s Lightroomem a dalšími programy. Původní fotografie se nikdy nemění.'}</p>
                </div>
                <div>
                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '10px' }}>
                        <input
                            type="checkbox"
                            checked={Boolean(appPreferences?.writeXmpRating)}
                            onChange={(e) => onUpdateAppPreference('writeXmpRating', e.target.checked)}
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

            {/* 3. Camera RAW Support */}
            <div style={cardStyle}>
                <div style={labelContainerStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Camera size={14} className="text-accent" />
                        <span style={titleStyle}>{t('settingsView.browser.showRawTitle') || 'Zobrazovat RAW fotografie (.NEF, .CR2, .CR3, .ARW, .DNG...)'}</span>
                    </div>
                    <p style={descStyle}>{t('settingsView.browser.showRawDesc') || 'Při procházení složek zobrazovat i surové RAW snímky z fotoaparátů, dronů a mobilů.'}</p>
                </div>
                <div>
                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '10px' }}>
                        <input
                            type="checkbox"
                            checked={appPreferences?.showRawFiles !== false}
                            onChange={(e) => onUpdateAppPreference('showRawFiles', e.target.checked)}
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

            {/* 2. Internal Ratings Database (Informative only) */}
            <div style={cardStyle}>
                <div style={labelContainerStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Database size={14} className="text-accent" />
                        <span style={titleStyle}>{t('settingsView.browser.ratingsDbTitle') || 'Interní databáze hodnocení a štítků'}</span>
                    </div>
                    <p style={descStyle}>{t('settingsView.browser.ratingsDbDesc') || 'Hodnocení fotografií (0–5 ★), příznaky Pick/Reject a barevné štítky jsou bezpečně uloženy v profilu aplikace. Originální soubory na disku zůstávají 100% nedotčeny.'}</p>
                </div>
                <div>
                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        background: 'rgba(56, 189, 248, 0.08)',
                        border: '1px solid rgba(56, 189, 248, 0.25)',
                        color: 'var(--text-primary)',
                        fontSize: '12px',
                        fontWeight: 500
                    }}>
                        <ShieldCheck size={14} style={{ color: '#38bdf8' }} />
                        <span>
                            {ratingsCount !== null
                                ? `${t('settingsView.browser.ratingsCountPrefix') || 'Uloženo hodnocení:'} ${ratingsCount} ${
                                    ratingsCount === 1
                                        ? (t('settingsView.browser.ratingsCountUnit1') || 'fotografie')
                                        : (ratingsCount >= 2 && ratingsCount <= 4)
                                            ? (t('settingsView.browser.ratingsCountUnit24') || 'fotografie')
                                            : (t('settingsView.browser.ratingsCountUnit') || 'fotografií')
                                  }`
                                : (t('settingsView.browser.loading') || 'Načítám stav databáze...')}
                        </span>
                    </div>
                </div>
            </div>

            {/* 3. Thumbnail Cache Management (Mezipaměť náhledů) */}
            <div style={cardStyle}>
                <div style={labelContainerStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Image size={14} className="text-accent" />
                        <span style={titleStyle}>{t('settingsView.browser.thumbCacheTitle') || 'Mezipaměť náhledů fotografií (Thumbnail Cache)'}</span>
                    </div>
                    <p style={descStyle}>
                        {t('settingsView.browser.thumbCacheDesc') || 'Aplikace generuje ultra-lehké zmenšeniny (WebP) do mezipaměti pro bleskové procházení bez přetěžování paměti velkými 24MP soubory.'}
                    </p>
                    {thumbStats?.dir && (
                        <div style={{
                            fontSize: '11px',
                            color: 'var(--text-secondary)',
                            marginTop: '6px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            opacity: 0.85
                        }}>
                            <Folder size={12} style={{ color: 'var(--accent-color)', flexShrink: 0 }} />
                            <span style={{ wordBreak: 'break-all' }}>{thumbStats.dir}</span>
                        </div>
                    )}
                    <div style={{ marginTop: '10px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '8px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                            <input
                                type="checkbox"
                                checked={Boolean(appPreferences?.clearThumbnailsOnQuit)}
                                onChange={(e) => onUpdateAppPreference('clearThumbnailsOnQuit', e.target.checked)}
                                style={{
                                    width: '16px',
                                    height: '16px',
                                    accentColor: 'var(--accent-color)',
                                    cursor: 'pointer'
                                }}
                            />
                            <span>{t('settingsView.browser.clearThumbOnQuit') || 'Automaticky promazat náhledy při ukončení aplikace'}</span>
                        </label>
                    </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        background: 'rgba(58, 134, 255, 0.08)',
                        border: '1px solid rgba(58, 134, 255, 0.25)',
                        color: 'var(--text-primary)',
                        fontSize: '12px',
                        fontWeight: 500
                    }}>
                        <ShieldCheck size={14} style={{ color: 'var(--accent-color)' }} />
                        <span>
                            {thumbStats !== null
                                ? `${t(
                                    thumbStats.count === 1
                                        ? 'settingsView.browser.thumbCount1'
                                        : (thumbStats.count >= 2 && thumbStats.count <= 4 ? 'settingsView.browser.thumbCount24' : 'settingsView.browser.thumbCount'),
                                    { count: thumbStats.count }
                                ) || `${thumbStats.count}`} (${formatSize(thumbStats.sizeBytes)})`
                                : (t('settingsView.browser.thumbCalculating') || 'Zjišťuji velikost...')}
                        </span>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                            type="button"
                            onClick={handleOpenThumbDir}
                            title={t('settingsView.browser.openCacheFolderTitle') || 'Otevřít složku s náhledy ve správci souborů'}
                            style={{
                                padding: '6px 12px',
                                background: 'rgba(255, 255, 255, 0.06)',
                                border: '1px solid var(--card-border)',
                                color: 'var(--text-primary)',
                                borderRadius: '7px',
                                fontSize: '11px',
                                fontWeight: 500,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                transition: 'all 0.15s ease'
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)'; }}
                        >
                            <Folder size={12} />
                            <span>{t('settingsView.browser.openCacheFolder') || 'Otevřít složku'}</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleClearThumbnails}
                            disabled={isClearingThumbs || (thumbStats && thumbStats.count === 0)}
                            style={{
                                padding: '6px 12px',
                                background: clearSuccess ? 'rgba(34, 197, 94, 0.2)' : 'rgba(255, 255, 255, 0.06)',
                                border: clearSuccess ? '1px solid rgba(34, 197, 94, 0.4)' : '1px solid var(--card-border)',
                                color: clearSuccess ? '#4ade80' : 'var(--text-primary)',
                                borderRadius: '7px',
                                fontSize: '11px',
                                fontWeight: 500,
                                cursor: isClearingThumbs || (thumbStats && thumbStats.count === 0) ? 'not-allowed' : 'pointer',
                                opacity: thumbStats && thumbStats.count === 0 ? 0.5 : 1,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                transition: 'all 0.15s ease'
                            }}
                            onMouseEnter={e => {
                                if (!clearSuccess && !(thumbStats && thumbStats.count === 0)) {
                                    e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)';
                                    e.currentTarget.style.color = '#f87171';
                                }
                            }}
                            onMouseLeave={e => {
                                if (!clearSuccess) {
                                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                                    e.currentTarget.style.color = 'var(--text-primary)';
                                }
                            }}
                        >
                            {clearSuccess ? <Check size={12} /> : <Trash2 size={12} />}
                            <span>{clearSuccess ? (t('settingsView.browser.cacheCleared') || 'Promazáno!') : (t('settingsView.browser.clearCacheBtn') || 'Promazat náhledy')}</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* 4. Reset Defaults */}
            <div style={{
                ...cardStyle,
                border: '1px solid rgba(239, 68, 68, 0.2)',
                background: 'rgba(239, 68, 68, 0.03)'
            }}>
                <div style={labelContainerStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <RotateCcw size={14} style={{ color: '#ef4444' }} />
                        <span style={{ ...titleStyle, color: '#f87171' }}>{t('settingsView.browser.resetTitle') || 'Obnovit výchozí nastavení'}</span>
                    </div>
                    <p style={descStyle}>{t('settingsView.browser.resetDesc') || 'Vrátí předvolby vzhledu, jazyka a exportních pravidel do továrního stavu. Vaše hodnocení fotografií, fronta i soubory na disku zůstanou nedotčeny.'}</p>
                </div>
                <div>
                    <button
                        type="button"
                        onClick={() => setShowResetModal(true)}
                        style={{
                            padding: '8px 16px',
                            background: 'rgba(239, 68, 68, 0.12)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            color: '#f87171',
                            borderRadius: '8px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
                            e.currentTarget.style.color = '#ffffff';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.12)';
                            e.currentTarget.style.color = '#f87171';
                        }}
                    >
                        <RotateCcw size={13} />
                        <span>{t('settingsView.browser.resetButton') || 'Obnovit výchozí nastavení...'}</span>
                    </button>
                </div>
            </div>

            {/* Confirmation Modal */}
            {showResetModal && (
                <ConfirmResetModal
                    onConfirm={() => {
                        setShowResetModal(false);
                        onResetDefaults();
                    }}
                    onCancel={() => setShowResetModal(false)}
                />
            )}
        </div>
    );
};

export default CategoryBrowser;
