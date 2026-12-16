import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import {
    Camera,
    Aperture,
    Timer,
    Gauge,
    Sun,
    Zap,
    Copy,
    Check,
    FolderOpen,
    ChevronLeft,
    ChevronRight,
    Info,
    Calendar,
    HardDrive,
    Maximize2
} from 'lucide-react';

function formatBytes(bytes) {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function formatExposureTime(sec) {
    if (typeof sec !== 'number' || sec <= 0) return null;
    if (sec >= 1) {
        return `${Number(sec.toFixed(1))} s`;
    }
    const denom = Math.round(1 / sec);
    return `1/${denom} s`;
}

function formatAperture(f) {
    if (typeof f !== 'number' || f <= 0) return null;
    return `f/${f.toFixed(1).replace('.0', '')}`;
}

function formatDate(isoOrDateStr) {
    if (!isoOrDateStr) return null;
    try {
        const d = new Date(isoOrDateStr);
        if (isNaN(d.getTime())) return String(isoOrDateStr);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        const hours = String(d.getHours()).padStart(2, '0');
        const mins = String(d.getMinutes()).padStart(2, '0');
        const secs = String(d.getSeconds()).padStart(2, '0');
        return `${day}.${month}.${year} ${hours}:${mins}:${secs}`;
    } catch {
        return String(isoOrDateStr);
    }
}

const ExifPanel = ({
    isOpen = false,
    onToggle,
    file = null
}) => {
    const { t } = useLanguage();
    const [data, setData] = useState(null);
    const [copied, setCopied] = useState(false);

    const activeData = (isOpen && file?.path && data?.filePath === file?.path) ? data : null;
    const loading = isOpen && !!file?.path && (!data || data.filePath !== file.path);

    useEffect(() => {
        if (!isOpen || !file?.path) return;

        let isCancelled = false;

        if (window.electron?.browserGetExif) {
            window.electron.browserGetExif(file.path)
                .then(res => {
                    if (!isCancelled) {
                        setData(res);
                    }
                })
                .catch(err => {
                    if (!isCancelled) {
                        setData({ error: err.message, filePath: file.path });
                    }
                });
        }

        return () => {
            isCancelled = true;
        };
    }, [isOpen, file?.path]);

    const handleCopyInfo = () => {
        if (!file) return;
        const exif = data?.exif || {};
        const lines = [
            `${t('browser.exif.copyLines.file')} ${file.name}`,
            `${t('browser.exif.copyLines.path')} ${file.path}`,
            `${t('browser.exif.copyLines.size')} ${formatBytes(file.size)}`,
            activeData?.width && activeData?.height ? `${t('browser.exif.copyLines.dimensions')} ${activeData.width} × ${activeData.height} px` : null,
            exif.model ? `${t('browser.exif.copyLines.camera')} ${exif.make ? exif.make + ' ' : ''}${exif.model}` : null,
            exif.lensModel ? `${t('browser.exif.copyLines.lens')} ${exif.lensModel}` : null,
            exif.exposureTime ? `${t('browser.exif.copyLines.time')} ${formatExposureTime(exif.exposureTime)}` : null,
            exif.fNumber ? `${t('browser.exif.copyLines.aperture')} ${formatAperture(exif.fNumber)}` : null,
            exif.iso ? `ISO: ${exif.iso}` : null,
            exif.focalLength ? `${t('browser.exif.copyLines.focal')} ${exif.focalLength} mm` : null,
            exif.dateTimeOriginal ? `${t('browser.exif.copyLines.date')} ${formatDate(exif.dateTimeOriginal)}` : null
        ].filter(Boolean);

        navigator.clipboard.writeText(lines.join('\n'));
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    };

    const handleOpenInFolder = () => {
        if (file?.path && window.electron?.showItemInFolder) {
            window.electron.showItemInFolder(file.path);
        }
    };

    const exif = activeData?.exif;
    const hasExif = !!exif;
    const width = activeData?.width;
    const height = activeData?.height;
    const megapixels = width && height ? ((width * height) / 1000000).toFixed(1) : null;

    return (
        <div
            style={{
                position: 'relative',
                display: 'flex',
                height: '100%',
                flexShrink: 0,
                zIndex: 20
            }}
        >
            {/* Sliding Drawer Handle (Vyjížděcí šipka po pravé straně) */}
            <button
                type="button"
                onClick={onToggle}
                title={isOpen ? t('browser.exif.closePanelTooltip') : t('browser.exif.openPanelTooltip')}
                style={{
                    position: 'absolute',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    right: isOpen ? 'clamp(269px, calc(28vw - 1px), 319px)' : '0px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                    padding: '12px 5px',
                    background: 'var(--panel-bg)',
                    border: '1px solid var(--card-border)',
                    borderRight: isOpen ? 'none' : undefined,
                    borderTopLeftRadius: '7px',
                    borderBottomLeftRadius: '7px',
                    borderTopRightRadius: isOpen ? '0' : '0',
                    borderBottomRightRadius: isOpen ? '0' : '0',
                    color: isOpen ? 'var(--accent-color)' : 'var(--text-secondary)',
                    boxShadow: '-3px 2px 10px rgba(0, 0, 0, 0.2)',
                    cursor: 'pointer',
                    zIndex: 25,
                    transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
                    userSelect: 'none'
                }}
                onMouseEnter={e => {
                    e.currentTarget.style.color = 'var(--text-primary)';
                    e.currentTarget.style.background = 'rgba(58, 134, 255, 0.2)';
                }}
                onMouseLeave={e => {
                    e.currentTarget.style.color = isOpen ? 'var(--accent-color)' : 'var(--text-secondary)';
                    e.currentTarget.style.background = 'var(--panel-bg)';
                }}
            >
                {isOpen ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
                <span
                    style={{
                        writingMode: 'vertical-rl',
                        textOrientation: 'mixed',
                        fontSize: '10px',
                        fontWeight: 700,
                        letterSpacing: '1px',
                        textTransform: 'uppercase',
                        opacity: 0.9,
                        marginTop: '2px'
                    }}
                >
                    EXIF
                </span>
            </button>

            {/* Sliding Panel Content */}
            <div
                style={{
                    width: isOpen ? 'clamp(270px, 28vw, 320px)' : '0px',
                    opacity: isOpen ? 1 : 0,
                    overflowX: 'hidden',
                    overflowY: 'auto',
                    background: 'var(--panel-bg)',
                    borderLeft: isOpen ? '1px solid var(--card-border)' : 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'width 0.22s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.18s ease',
                    boxShadow: isOpen ? '-4px 0 20px rgba(0,0,0,0.25)' : 'none',
                    pointerEvents: isOpen ? 'auto' : 'none'
                }}
            >
                {/* Header */}
                <div
                    style={{
                        padding: '12px 14px',
                        borderBottom: '1px solid var(--card-border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'var(--btn-subtle-bg)',
                        flexShrink: 0
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Info size={16} style={{ color: 'var(--accent-color)' }} />
                        <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                            EXIF & Metadata
                        </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <button
                            type="button"
                            onClick={handleCopyInfo}
                            title={t('browser.exif.copyTooltip')}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '4px 8px',
                                background: copied ? 'rgba(34, 197, 94, 0.15)' : 'var(--btn-subtle-bg)',
                                border: '1px solid var(--card-border)',
                                borderRadius: '4px',
                                color: copied ? '#22c55e' : 'var(--text-secondary)',
                                fontSize: '11px',
                                cursor: 'pointer',
                                transition: 'all 0.15s ease'
                            }}
                        >
                            {copied ? <Check size={12} /> : <Copy size={12} />}
                            <span>{copied ? t('browser.exif.copied') : t('browser.exif.copy')}</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleOpenInFolder}
                            title={t('browser.exif.showInFolderTooltip')}
                            style={{
                                padding: '4px 6px',
                                background: 'var(--btn-subtle-bg)',
                                border: '1px solid var(--card-border)',
                                borderRadius: '4px',
                                color: 'var(--text-secondary)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                transition: 'all 0.15s ease'
                            }}
                            onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
                            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}
                        >
                            <FolderOpen size={13} />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '14px', flex: 1 }}>
                    {!file ? (
                        <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '12px', marginTop: '30px' }}>
                            {t('browser.exif.selectPrompt')}
                        </div>
                    ) : loading ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 0', gap: '10px', color: 'var(--text-secondary)' }}>
                            <div style={{ width: '22px', height: '22px', border: '2px solid var(--card-border)', borderTopColor: 'var(--accent-color)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                            <span style={{ fontSize: '12px' }}>{t('browser.exif.reading')}</span>
                        </div>
                    ) : (
                        <>
                            {/* File Name & Format Badge */}
                            <div>
                                <div
                                    style={{
                                        fontSize: '13px',
                                        fontWeight: 700,
                                        color: 'var(--text-primary)',
                                        wordBreak: 'break-all',
                                        marginBottom: '4px'
                                    }}
                                    title={file.name}
                                >
                                    {file.name}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                    <span
                                        style={{
                                            fontSize: '10px',
                                            fontWeight: 700,
                                            padding: '2px 6px',
                                            borderRadius: '4px',
                                            background: 'rgba(58, 134, 255, 0.15)',
                                            color: 'var(--accent-color)',
                                            border: '1px solid rgba(58, 134, 255, 0.3)'
                                        }}
                                    >
                                        {activeData?.format || 'IMAGE'}
                                    </span>
                                    {activeData?.space && (
                                        <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '4px', background: 'var(--btn-subtle-bg)', color: 'var(--text-secondary)' }}>
                                            {activeData.space.toUpperCase()}
                                        </span>
                                    )}
                                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                                        {formatBytes(file.size)}
                                    </span>
                                </div>
                            </div>

                            {/* Camera & Lens Header Box */}
                            {hasExif && (exif.model || exif.lensModel) && (
                                <div
                                    style={{
                                        background: 'var(--btn-subtle-bg)',
                                        border: '1px solid var(--card-border)',
                                        borderRadius: '8px',
                                        padding: '10px 12px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '6px'
                                    }}
                                >
                                    {exif.model && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Camera size={14} style={{ color: 'var(--accent-color)', flexShrink: 0 }} />
                                            <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.2 }}>
                                                {exif.make && !exif.model.includes(exif.make) ? `${exif.make} ` : ''}{exif.model}
                                            </div>
                                        </div>
                                    )}
                                    {exif.lensModel && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Aperture size={14} style={{ color: 'var(--text-secondary)', flexShrink: 0 }} />
                                            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: 1.2 }}>
                                                {exif.lensModel}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Exposure Triangle Metric Badges (Lightroom / Pro Camera HUD) */}
                            {hasExif && (exif.exposureTime || exif.fNumber || exif.iso || exif.focalLength) && (
                                <div>
                                    <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                                        {t('browser.exif.triangle')}
                                    </div>
                                    <div
                                        style={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(2, 1fr)',
                                            gap: '8px'
                                        }}
                                    >
                                        {/* Shutter Speed */}
                                        <div
                                            style={{
                                                background: 'var(--btn-subtle-bg)',
                                                border: '1px solid var(--card-border)',
                                                borderRadius: '6px',
                                                padding: '8px 10px',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '2px'
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: 'var(--text-secondary)' }}>
                                                <Timer size={12} style={{ color: 'var(--accent-color)' }} />
                                                <span>{t('browser.exif.shutter')}</span>
                                            </div>
                                            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                                                {formatExposureTime(exif.exposureTime) || '—'}
                                            </div>
                                        </div>

                                        {/* Aperture */}
                                        <div
                                            style={{
                                                background: 'var(--btn-subtle-bg)',
                                                border: '1px solid var(--card-border)',
                                                borderRadius: '6px',
                                                padding: '8px 10px',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '2px'
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: 'var(--text-secondary)' }}>
                                                <Aperture size={12} style={{ color: 'var(--accent-color)' }} />
                                                <span>{t('browser.exif.aperture')}</span>
                                            </div>
                                            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                                                {formatAperture(exif.fNumber) || '—'}
                                            </div>
                                        </div>

                                        {/* ISO */}
                                        <div
                                            style={{
                                                background: 'var(--btn-subtle-bg)',
                                                border: '1px solid var(--card-border)',
                                                borderRadius: '6px',
                                                padding: '8px 10px',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '2px'
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: 'var(--text-secondary)' }}>
                                                <Gauge size={12} style={{ color: 'var(--accent-color)' }} />
                                                <span>{t('browser.exif.iso')}</span>
                                            </div>
                                            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                                                {exif.iso ? `ISO ${exif.iso}` : '—'}
                                            </div>
                                        </div>

                                        {/* Focal Length */}
                                        <div
                                            style={{
                                                background: 'var(--btn-subtle-bg)',
                                                border: '1px solid var(--card-border)',
                                                borderRadius: '6px',
                                                padding: '8px 10px',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '2px'
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: 'var(--text-secondary)' }}>
                                                <Sun size={12} style={{ color: 'var(--accent-color)' }} />
                                                <span>{t('browser.exif.focalLength')}</span>
                                            </div>
                                            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                                                {exif.focalLength ? `${exif.focalLength} mm` : '—'}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Detailed EXIF Key-Value Rows */}
                            {hasExif && (
                                <div
                                    style={{
                                        background: 'var(--btn-subtle-bg)',
                                        border: '1px solid var(--card-border)',
                                        borderRadius: '8px',
                                        padding: '10px 12px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '8px',
                                        fontSize: '11px'
                                    }}
                                >
                                    {exif.exposureProgram && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>{t('browser.exif.exposureMode')}</span>
                                            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                                                {(exif.exposureProgramCode && t(`browser.exif.programs.${exif.exposureProgramCode}`)) || exif.exposureProgram}
                                            </span>
                                        </div>
                                    )}

                                    {exif.meteringMode && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>{t('browser.exif.meteringMode')}</span>
                                            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                                                {(exif.meteringModeCode && t(`browser.exif.metering.${exif.meteringModeCode}`)) || exif.meteringMode}
                                            </span>
                                        </div>
                                    )}

                                    {typeof exif.exposureBias === 'number' && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>{t('browser.exif.exposureBias')}</span>
                                            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                                                {exif.exposureBias > 0 ? `+${exif.exposureBias.toFixed(1)}` : exif.exposureBias.toFixed(1)} EV
                                            </span>
                                        </div>
                                    )}

                                    {exif.whiteBalance && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>{t('browser.exif.whiteBalance')}</span>
                                            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                                                {(exif.whiteBalanceCode === 0 ? t('browser.exif.wb.auto') : exif.whiteBalanceCode === 1 ? t('browser.exif.wb.manual') : null) || exif.whiteBalance}
                                            </span>
                                        </div>
                                    )}

                                    {exif.flash && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                            <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                                <Zap size={11} /> {t('browser.exif.flash')}
                                            </span>
                                            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                                                {(exif.flashFired === true ? t('browser.exif.flashFired') : exif.flashFired === false ? t('browser.exif.flashNotFired') : null) || exif.flash}
                                            </span>
                                        </div>
                                    )}

                                    {exif.colorSpace && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>{t('browser.exif.colorSpace')}</span>
                                            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{exif.colorSpace}</span>
                                        </div>
                                    )}

                                    {exif.dateTimeOriginal && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                            <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                                <Calendar size={11} /> {t('browser.exif.captured')}
                                            </span>
                                            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{formatDate(exif.dateTimeOriginal)}</span>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* File Specs Section */}
                            <div
                                style={{
                                    background: 'var(--btn-subtle-bg)',
                                    border: '1px solid var(--card-border)',
                                    borderRadius: '8px',
                                    padding: '10px 12px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '8px',
                                    fontSize: '11px'
                                }}
                            >
                                {width && height && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                        <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                            <Maximize2 size={11} /> {t('browser.exif.dimensions')}
                                        </span>
                                        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                                            {width} × {height} px {megapixels ? `(${megapixels} MPx)` : ''}
                                        </span>
                                    </div>
                                )}

                                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                    <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                        <HardDrive size={11} /> {t('browser.exif.fileSize')}
                                    </span>
                                    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                                        {formatBytes(file.size)}
                                    </span>
                                </div>

                                {activeData?.mtime && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                        <span style={{ color: 'var(--text-secondary)' }}>{t('browser.exif.modified')}</span>
                                        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                                            {formatDate(new Date(activeData.mtime).toISOString())}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {!hasExif && (
                                <div
                                    style={{
                                        fontSize: '11px',
                                        color: 'var(--text-secondary)',
                                        background: 'var(--btn-subtle-bg)',
                                        border: '1px dashed var(--card-border)',
                                        borderRadius: '6px',
                                        padding: '8px 10px',
                                        textAlign: 'center',
                                        lineHeight: 1.4
                                    }}
                                >
                                    {t('browser.exif.noExif')}
                                </div>
                            )}

                            {/* Full Path Box */}
                            <div
                                style={{
                                    fontSize: '10px',
                                    color: 'var(--text-secondary)',
                                    wordBreak: 'break-all',
                                    background: 'var(--path-box-bg)',
                                    padding: '8px',
                                    borderRadius: '6px',
                                    border: '1px solid var(--card-border)',
                                    marginTop: 'auto'
                                }}
                            >
                                <span style={{ opacity: 0.7 }}>{t('browser.exif.pathLabel')}</span> {file.path}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ExifPanel;
