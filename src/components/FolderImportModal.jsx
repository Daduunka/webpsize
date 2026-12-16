import React, { useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { X, FolderCheck, Folder, Image as ImageIcon, AlertCircle } from 'lucide-react';

const FolderImportModal = ({ data, onClose }) => {
    const { t } = useLanguage();

    // Close on Escape key
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    if (!data) return null;

    const {
        count = 0,
        formatCounts = {},
        subfolders = [],
        unsupported = []
    } = data;

    // Pluralization for supported images
    const getCountText = (cnt) => {
        if (cnt === 1) return t('app.notifications.filesFound1') || 'Načten 1 podporovaný obrázek.';
        if (cnt >= 2 && cnt <= 4) return t('app.notifications.filesFoundFew', { count: cnt }) || `Načteny ${cnt} podporované obrázky.`;
        return t('app.notifications.filesFoundMany', { count: cnt }) || `Načteno ${cnt} podporovaných obrázků.`;
    };

    // Subfolders text
    const getSubfolderText = () => {
        const sfCount = subfolders.length;
        if (sfCount === 0) return null;
        if (sfCount === 1) {
            return t('app.notifications.containsSubfolder', { name: subfolders[0] }) || `Obsahuje podsložku: ${subfolders[0]}`;
        }
        if (sfCount >= 2 && sfCount <= 4) {
            return t('app.notifications.containsSubfoldersFew', { count: sfCount, names: subfolders.slice(0, 3).join(', ') }) || `Obsahuje ${sfCount} podsložky: ${subfolders.slice(0, 3).join(', ')}`;
        }
        return t('app.notifications.containsSubfoldersMany', { count: sfCount, names: subfolders.slice(0, 3).join(', ') + '…' }) || `Obsahuje ${sfCount} podsložek: ${subfolders.slice(0, 3).join(', ')}…`;
    };

    const formatEntries = Object.entries(formatCounts);
    const subfolderText = getSubfolderText();
    const unsupportedList = Array.isArray(unsupported) ? unsupported : [];
    const isOnlyUnsupported = count === 0 && unsupportedList.length > 0;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(5px)',
            zIndex: 1000,
            animation: 'fadeIn 0.2s ease-out'
        }} onClick={onClose}>
            <div style={{
                width: '450px',
                maxWidth: '92vw',
                background: 'var(--bg-main)',
                border: '1px solid var(--card-border)',
                borderRadius: '16px',
                padding: '24px',
                position: 'relative',
                boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                animation: 'scaleUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
            }} onClick={e => e.stopPropagation()}>

                {/* Close X button */}
                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        top: '16px',
                        right: '16px',
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        padding: '4px'
                    }}
                >
                    <X size={20} />
                </button>

                {/* Header with icon */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
                    <div style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '12px',
                        background: isOnlyUnsupported ? 'rgba(245, 158, 11, 0.12)' : 'rgba(56, 189, 248, 0.12)',
                        border: isOnlyUnsupported ? '1px solid rgba(245, 158, 11, 0.25)' : '1px solid rgba(56, 189, 248, 0.25)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: isOnlyUnsupported ? '#f59e0b' : 'var(--accent-color)',
                        flexShrink: 0
                    }}>
                        {isOnlyUnsupported ? <AlertCircle size={22} /> : <FolderCheck size={22} />}
                    </div>
                    <div>
                        <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                            {t('modal.folderImport.title') || 'Import složky'}
                        </h2>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                            {t('modal.folderImport.subtitle') || 'Přehled načteného obsahu'}
                        </div>
                    </div>
                </div>

                {/* Cards Container */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '22px' }}>
                    
                    {/* 1. Supported Images and Formats */}
                    {count > 0 ? (
                        <div style={{
                            background: 'var(--card-bg)',
                            border: '1px solid var(--card-border)',
                            borderRadius: '10px',
                            padding: '12px 14px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <ImageIcon size={18} className="text-accent" style={{ flexShrink: 0 }} />
                                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                                    {getCountText(count)}
                                </span>
                            </div>

                            {formatEntries.length > 0 && (
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginLeft: '28px' }}>
                                    {formatEntries.map(([fmt, cnt]) => (
                                        <span
                                            key={fmt}
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '4px',
                                                padding: '2px 8px',
                                                borderRadius: '6px',
                                                background: 'rgba(56, 189, 248, 0.12)',
                                                border: '1px solid rgba(56, 189, 248, 0.28)',
                                                fontSize: '11px',
                                                fontWeight: 600,
                                                color: 'var(--text-primary)'
                                            }}
                                        >
                                            <span style={{ color: 'var(--accent-color)' }}>{cnt}×</span>
                                            <span>{fmt}</span>
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div style={{
                            background: 'var(--card-bg)',
                            border: '1px solid var(--card-border)',
                            borderRadius: '10px',
                            padding: '12px 14px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px'
                        }}>
                            <ImageIcon size={18} style={{ opacity: 0.5, flexShrink: 0 }} />
                            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                                {t('app.notifications.noImagesInFolder') || 'Ve složce nebyly nalezeny žádné podporované obrázky.'}
                            </span>
                        </div>
                    )}

                    {/* 2. Subfolders (if any) */}
                    {subfolderText && (
                        <div style={{
                            background: 'var(--card-bg)',
                            border: '1px solid var(--card-border)',
                            borderRadius: '10px',
                            padding: '12px 14px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px'
                        }}>
                            <Folder size={18} className="text-accent" style={{ flexShrink: 0 }} />
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                                    {t('modal.folderImport.subfolderLabel') || 'Struktura složky'}
                                </span>
                                <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>
                                    {subfolderText}
                                </span>
                            </div>
                        </div>
                    )}

                    {/* 3. Unsupported / Skipped Files (separate table card) */}
                    {unsupportedList.length > 0 && (
                        <div style={{
                            background: 'rgba(245, 158, 11, 0.08)',
                            border: '1px solid rgba(245, 158, 11, 0.25)',
                            borderRadius: '10px',
                            padding: '12px 14px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px'
                        }}>
                            <div style={{
                                fontSize: '12px',
                                fontWeight: 600,
                                color: '#f59e0b',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}>
                                <AlertCircle size={14} style={{ flexShrink: 0 }} />
                                <span>
                                    {t('modal.folderImport.unsupportedTitle', { count: unsupportedList.length }) || `Nepodporované / přeskočené soubory (${unsupportedList.length}):`}
                                </span>
                            </div>

                            {/* Scrollable Mini Table */}
                            <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '4px',
                                maxHeight: '110px',
                                overflowY: 'auto',
                                paddingRight: '4px'
                            }}>
                                {unsupportedList.map((uf, idx) => {
                                    const fileName = uf.name || (uf.path ? uf.path.split(/[/\\]/).pop() : `Soubor #${idx + 1}`);
                                    const ext = uf.ext || (fileName.includes('.') ? fileName.split('.').pop().toUpperCase() : 'OTHER');
                                    return (
                                        <div
                                            key={idx}
                                            style={{
                                                fontSize: '11px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                gap: '8px',
                                                padding: '3px 6px',
                                                background: 'rgba(0, 0, 0, 0.2)',
                                                borderRadius: '4px'
                                            }}
                                        >
                                            <span
                                                style={{
                                                    color: 'var(--text-primary)',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                    flex: 1
                                                }}
                                                title={uf.path || fileName}
                                            >
                                                {fileName}
                                            </span>
                                            <span style={{
                                                fontSize: '10px',
                                                fontWeight: 700,
                                                color: '#f59e0b',
                                                background: 'rgba(245, 158, 11, 0.15)',
                                                border: '1px solid rgba(245, 158, 11, 0.3)',
                                                padding: '1px 5px',
                                                borderRadius: '3px',
                                                flexShrink: 0
                                            }}>
                                                {ext}
                                            </span>
                                            <span style={{ fontSize: '10.5px', color: 'var(--text-secondary)', flexShrink: 0 }}>
                                                {t('modal.folderImport.unsupportedReason') || 'Nepodporovaný formát'}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Confirm Button */}
                <button
                    onClick={onClose}
                    style={{
                        width: '100%',
                        padding: '12px',
                        borderRadius: '8px',
                        border: 'none',
                        background: 'var(--accent-color)',
                        color: 'black',
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: 600,
                        boxShadow: '0 4px 12px var(--accent-glow)',
                        transition: 'opacity 0.2s'
                    }}
                    onMouseEnter={e => e.target.style.opacity = '0.9'}
                    onMouseLeave={e => e.target.style.opacity = '1'}
                >
                    {t('modal.folderImport.confirm') || 'Rozumím'}
                </button>

            </div>
            <style>{`
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                @keyframes scaleUp { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
            `}</style>
        </div>
    );
};

export default FolderImportModal;
