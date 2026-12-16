import React, { useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import {
    X,
    CheckCircle2,
    AlertCircle,
    FolderOpen,
    Folder,
    ExternalLink,
    Clock,
    HardDrive,
    Zap,
    TrendingUp,
    TrendingDown,
    MinusCircle
} from 'lucide-react';

const ExportStatsModal = ({ stats, onClose, autoOpenFolders = false }) => {
    const { t, language } = useLanguage();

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

    if (!stats) return null;

    const {
        successCount = 0,
        errorCount = 0,
        skippedCount = 0,
        totalFiles = 0,
        totalOriginalBytes = 0,
        comparableOriginalBytes = 0,
        totalOutputBytes = 0,
        durationMs = 0,
        outputDir = null,
        outputDirs = [],
        failedFiles = [],
        skippedFiles = [],
        formatStats = null,
        totalOutputFiles = 0,
        sizeMode = 'quality',
        targetFileSizeKB = 150,
        targetMetCount = 0,
        targetUnmetCount = 0,
        cancelled = false,
        notStartedCount = 0
    } = stats;

    const exportFolders = Array.isArray(outputDirs) && outputDirs.length > 0
        ? outputDirs
        : (outputDir ? [outputDir] : []);

    const isMultiFolder = exportFolders.length > 1;

    const isCzech = language === 'cs';
    const decimalSep = isCzech ? ',' : '.';

    // Format bytes with localized decimal separator
    const formatBytes = (bytes, decimals = 2) => {
        if (!+bytes || bytes <= 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'kB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        const val = (bytes / Math.pow(k, i)).toFixed(decimals);
        // Clean trailing zeros if clean integer: e.g. 286.00 -> 286, 1.50 -> 1.5
        const cleaned = parseFloat(val).toString().replace('.', decimalSep);
        return `${cleaned} ${sizes[i]}`;
    };

    // Format duration to mm:ss or hh:mm:ss
    const formatDuration = (ms) => {
        if (!ms || ms < 0) return '00:00';
        let totalSeconds = Math.round(ms / 1000);
        // If operation took some time but rounded to 0s, show 00:01
        if (totalSeconds === 0 && ms > 150) totalSeconds = 1;

        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        const pad = (n) => String(n).padStart(2, '0');

        if (hours > 0) {
            return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
        }
        return `${pad(minutes)}:${pad(seconds)}`;
    };

    // Calculate savings vs increase
    // Compare outputs only with the originals they were made from: each successful output counts its
    // original once (multi-format: original × outputs; skipped/failed photos are left out of the baseline)
    const isMultiOutput = totalOutputFiles > 0 && totalOutputFiles > (totalFiles || successCount);
    const baselineBytes = comparableOriginalBytes > 0 ? comparableOriginalBytes : totalOriginalBytes;
    const isSizeIncreased = totalOutputBytes > baselineBytes;
    const diffBytes = Math.abs(baselineBytes - totalOutputBytes);

    let percentNum = 0;
    if (baselineBytes > 0) {
        percentNum = (diffBytes / baselineBytes) * 100;
    }
    const percentFormatted = percentNum.toFixed(1).replace('.', decimalSep);

    // Photos count label
    const getPhotosLabel = (count) => {
        if (!isCzech) {
            return `${count} ${count === 1 ? t('modal.exportStats.photo1') || 'photo' : t('modal.exportStats.photos') || 'photos'}`;
        }
        if (count === 1) return `1 ${t('modal.exportStats.photo1') || 'fotografie'}`;
        if (count >= 2 && count <= 4) return `${count} ${t('modal.exportStats.photos24') || 'fotografie'}`;
        return `${count} ${t('modal.exportStats.photos') || 'fotografií'}`;
    };

    // Pluralized translation: picks `${base}1`, `${base}24` (cs 2–4) or `${base}` by count
    const pluralKey = (base, count, vars) => {
        if (count === 1) return t(`${base}1`, vars);
        if (isCzech && count >= 2 && count <= 4) return t(`${base}24`, vars);
        return t(base, vars);
    };

    const handleOpenFolder = async (dirToOpen) => {
        const target = dirToOpen || outputDir;
        if (!target) return;
        if (window.electron && window.electron.openFolder) {
            await window.electron.openFolder(target);
        }
    };

    const handleOpenAllFolders = async () => {
        if (!exportFolders || exportFolders.length === 0) return;
        if (window.electron && window.electron.openFolder) {
            await window.electron.openFolder(exportFolders);
        }
    };

    // Group failed files by input photo so a single photo with multiple export formats
    // doesn't duplicate into multiple confusing error rows
    const groupedFailedFiles = (() => {
        if (!failedFiles || failedFiles.length === 0) return [];

        const map = new Map();
        for (const item of failedFiles) {
            const key = item.path || item.name;
            if (!map.has(key)) {
                map.set(key, {
                    name: item.name,
                    path: item.path,
                    errors: item.error ? [item.error] : [],
                    formats: item.format ? [item.format] : []
                });
            } else {
                const existing = map.get(key);
                if (item.error && !existing.errors.includes(item.error)) {
                    existing.errors.push(item.error);
                }
                if (item.format && !existing.formats.includes(item.format)) {
                    existing.formats.push(item.format);
                }
            }
        }

        return Array.from(map.values());
    })();

    // Group skipped files by input photo so collision details are crystal clear
    const groupedSkippedFiles = (() => {
        if (!skippedFiles || skippedFiles.length === 0) return [];

        const map = new Map();
        for (const item of skippedFiles) {
            const key = item.path || item.name;
            if (!map.has(key)) {
                map.set(key, {
                    name: item.name,
                    path: item.path,
                    formats: item.format ? [item.format] : []
                });
            } else {
                const existing = map.get(key);
                if (item.format && !existing.formats.includes(item.format)) {
                    existing.formats.push(item.format);
                }
            }
        }

        return Array.from(map.values());
    })();

    // Descriptive Czech & English explanations for error codes
    const getDescriptiveErrorMessage = (errKey) => {
        if (!errKey) {
            return isCzech ? 'Neznámá chyba při zpracování' : 'Unknown processing error';
        }
        if (
            errKey === 'ERR_FILE_NOT_FOUND' ||
            errKey.includes('ENOENT') ||
            errKey.includes('not found') ||
            errKey.includes('nenalezen')
        ) {
            return isCzech
                ? 'Zdrojový soubor nebyl nalezen na disku (byl smazán či přesunut)'
                : 'Source file not found on disk (deleted or moved)';
        }
        if (
            errKey === 'ERR_COMPOSITE_TOO_LARGE' ||
            errKey.includes('Image to composite')
        ) {
            return isCzech
                ? 'Vodoznak je větší než výsledná exportovaná fotografie'
                : 'Watermark is larger than the output photo';
        }
        if (
            errKey === 'ERR_PERMISSION_DENIED' ||
            errKey.includes('EACCES') ||
            errKey.includes('EPERM') ||
            errKey.includes('EROFS') ||
            errKey.includes('unable to open for write') ||
            errKey.includes('write error') ||
            errKey.includes('permission') ||
            errKey.includes('read-only')
        ) {
            return isCzech
                ? 'Přístup odepřen: do vybrané složky nelze zapisovat (chybí oprávnění nebo je systémově chráněna)'
                : 'Permission denied: cannot write to selected folder (insufficient permissions or system-protected)';
        }
        if (
            errKey === 'ERR_UNSUPPORTED_FORMAT' ||
            errKey.includes('unsupported image format') ||
            errKey.includes('Cannot open') ||
            errKey.includes('corrupt') ||
            errKey.includes('VipsJpeg')
        ) {
            return isCzech
                ? 'Nepodporovaný nebo poškozený formát souboru'
                : 'Unsupported or corrupted image file';
        }

        const loc = t(`app.errors.${errKey}`);
        if (loc && loc !== `app.errors.${errKey}`) {
            return loc;
        }
        return errKey;
    };

    const hasErrors = errorCount > 0;
    const hasSkipped = skippedCount > 0;

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(0, 0, 0, 0.72)',
                backdropFilter: 'blur(6px)',
                zIndex: 1000,
                padding: '16px',
                boxSizing: 'border-box',
                animation: 'fadeIn 0.2s ease-out'
            }}
            onClick={onClose}
        >
            <div
                className="wp-modal-scroll"
                style={{
                    width: '420px',
                    maxWidth: '92vw',
                    // Never taller than the window (small laptop screens): the card scrolls instead of hiding "Close".
                    maxHeight: '100%',
                    overflowY: 'auto',
                    boxSizing: 'border-box',
                    // children keep their natural height; the card scrolls
                    background: 'var(--bg-main)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '16px',
                    padding: '24px',
                    position: 'relative',
                    boxShadow: '0 25px 60px rgba(0,0,0,0.55)',
                    animation: 'scaleUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px'
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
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
                        padding: '4px',
                        borderRadius: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                    title={t('modal.exportStats.close') || 'Zavřít'}
                >
                    <X size={20} />
                </button>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingRight: '28px' }}>
                    <div
                        style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '10px',
                            background: hasErrors && successCount === 0
                                ? 'rgba(239, 68, 68, 0.15)'
                                : 'rgba(var(--accent-rgb, 0, 180, 160), 0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: hasErrors && successCount === 0 ? 'var(--error-color)' : 'var(--accent-color)',
                            flexShrink: 0
                        }}
                    >
                        {hasErrors && successCount === 0 ? (
                            <AlertCircle size={22} />
                        ) : (
                            <CheckCircle2 size={22} />
                        )}
                    </div>
                    <div>
                        <h2 style={{ fontSize: '19px', fontWeight: 600, margin: 0, color: 'var(--text-primary)' }}>
                            {cancelled
                                ? (t('modal.exportStats.titleCancelled') || 'Převod zastaven')
                                : (t('modal.exportStats.title') || 'Export dokončen')}
                        </h2>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                            {getPhotosLabel(totalFiles || successCount)}
                            {totalOutputFiles > 0 && totalOutputFiles !== (totalFiles || successCount) && (
                                <span style={{ marginLeft: '6px', opacity: 0.85 }}>
                                    {' '}({pluralKey('modal.exportStats.outputFilesN', totalOutputFiles, { count: totalOutputFiles })})
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {cancelled && notStartedCount > 0 && (
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '12px',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        background: 'rgba(245, 158, 11, 0.12)',
                        border: '1px solid rgba(245, 158, 11, 0.3)',
                        color: 'var(--text-primary)'
                    }}>
                        <AlertCircle size={15} style={{ color: '#f59e0b', flexShrink: 0 }} />
                        <span>{pluralKey('modal.exportStats.notStarted', notStartedCount, { count: notStartedCount })}</span>
                    </div>
                )}

                {/* Status Badges Row (Queue breakdown) */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <div
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '11px',
                            fontWeight: 500,
                            padding: '4px 10px',
                            borderRadius: '20px',
                            background: 'rgba(34, 197, 94, 0.12)',
                            color: 'var(--success-color, #22c55e)',
                            border: '1px solid rgba(34, 197, 94, 0.25)'
                        }}
                    >
                        <CheckCircle2 size={13} />
                        <span>
                            {totalOutputFiles > (totalFiles || successCount)
                                ? pluralKey('modal.exportStats.outputsDone', successCount, { count: successCount })
                                : `${successCount} ${t('modal.exportStats.successCount') || 'úspěšně'}`}
                        </span>
                    </div>

                    {hasSkipped && (
                        <div
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                fontSize: '11px',
                                fontWeight: 500,
                                padding: '4px 10px',
                                borderRadius: '20px',
                                background: 'rgba(234, 179, 8, 0.12)',
                                color: '#eab308',
                                border: '1px solid rgba(234, 179, 8, 0.25)'
                            }}
                        >
                            <MinusCircle size={13} />
                            <span>
                                {totalOutputFiles > (totalFiles || successCount)
                                    ? `${skippedCount} ${isCzech ? 'přeskočeno' : 'skipped'}`
                                    : `${skippedCount} ${t('modal.exportStats.skippedCount') || 'přeskočeno'}`}
                            </span>
                        </div>
                    )}

                    {hasErrors && (
                        <div
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                fontSize: '11px',
                                fontWeight: 500,
                                padding: '4px 10px',
                                borderRadius: '20px',
                                background: 'rgba(239, 68, 68, 0.12)',
                                color: 'var(--error-color, #ef4444)',
                                border: '1px solid rgba(239, 68, 68, 0.25)'
                            }}
                        >
                            <AlertCircle size={13} />
                            <span>
                                {totalOutputFiles > (totalFiles || successCount)
                                    ? `${pluralKey('modal.exportStats.failedPhotos', groupedFailedFiles.length, { count: groupedFailedFiles.length })} (${pluralKey('modal.exportStats.failedOutputs', errorCount, { count: errorCount })})`
                                    : `${errorCount} ${errorCount === 1 ? (t('modal.exportStats.errorCount') || 'chyba') : (isCzech && errorCount >= 2 && errorCount <= 4 ? (t('modal.exportStats.errorsCount24') || 'chyby') : (t('modal.exportStats.errorsCount') || 'chyb'))}`}
                            </span>
                        </div>
                    )}
                </div>

                {/* Target Size Status Banner */}
                {sizeMode === 'targetSize' && successCount > 0 && (
                    targetUnmetCount > 0 ? (
                        <div
                            style={{
                                background: 'rgba(234, 179, 8, 0.12)',
                                border: '1px solid rgba(234, 179, 8, 0.35)',
                                borderRadius: '10px',
                                padding: '10px 14px',
                                fontSize: '11px',
                                color: '#eab308',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}
                        >
                            <span style={{ fontSize: '14px' }}>⚠️</span>
                            <div>
                                <strong>{pluralKey('modal.exportStats.targetUnmet', targetUnmetCount, { count: targetUnmetCount, size: targetFileSizeKB })}</strong> ({t('settings.sizeMode.targetSizeUnmetNotice') || 'limit je příliš nízký pro dané rozlišení'}).
                            </div>
                        </div>
                    ) : (
                        <div
                            style={{
                                background: 'rgba(34, 197, 94, 0.12)',
                                border: '1px solid rgba(34, 197, 94, 0.25)',
                                borderRadius: '10px',
                                padding: '10px 14px',
                                fontSize: '11px',
                                color: 'var(--success-color, #22c55e)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}
                        >
                            <CheckCircle2 size={15} />
                            <div>
                                <strong>{t('settings.sizeMode.targetMet') || 'Cíl splněn'}:</strong> {targetMetCount === 1
                                    ? t('modal.exportStats.targetAllMetOne', { size: targetFileSizeKB })
                                    : t('modal.exportStats.targetAllMet', { count: targetMetCount, size: targetFileSizeKB })}
                            </div>
                        </div>
                    )
                )}

                {/* Hero Card - Savings / Increase highlight */}
                {successCount > 0 ? (
                    <div
                        style={{
                            background: isSizeIncreased
                                ? 'linear-gradient(135deg, rgba(234, 179, 8, 0.08) 0%, rgba(234, 179, 8, 0.03) 100%)'
                                : 'linear-gradient(135deg, rgba(var(--accent-rgb, 0, 180, 160), 0.12) 0%, rgba(34, 197, 94, 0.05) 100%)',
                            border: `1px solid ${isSizeIncreased ? 'rgba(234, 179, 8, 0.3)' : 'rgba(var(--accent-rgb, 0, 180, 160), 0.3)'}`,
                            borderRadius: '12px',
                            padding: '16px 20px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '16px'
                        }}
                    >
                        <div>
                            <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)' }}>
                                {isSizeIncreased
                                    ? (t('modal.exportStats.sizeIncreaseLabel') || 'Zvýšení velikosti')
                                    : (t('modal.exportStats.savings') || 'Celková úspora')}
                            </div>
                            <div
                                style={{
                                    fontSize: '28px',
                                    fontWeight: 700,
                                    color: isSizeIncreased ? '#eab308' : 'var(--accent-color)',
                                    marginTop: '2px',
                                    letterSpacing: '-0.5px',
                                    display: 'flex',
                                    alignItems: 'baseline',
                                    gap: '6px'
                                }}
                            >
                                <span>{isSizeIncreased ? `+${percentFormatted} %` : `${percentFormatted} %`}</span>
                            </div>
                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                {isSizeIncreased
                                    ? (t('modal.exportStats.sizeIncreased', { percent: percentFormatted }) || `Velikost zvýšena o ${percentFormatted} %`)
                                    : `${t('modal.exportStats.savedSize') || 'Ušetřeno'} ${formatBytes(diffBytes)}`}
                            </div>
                        </div>

                        <div
                            style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '50%',
                                background: isSizeIncreased ? 'rgba(234, 179, 8, 0.15)' : 'rgba(var(--accent-rgb, 0, 180, 160), 0.2)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: isSizeIncreased ? '#eab308' : 'var(--accent-color)',
                                flexShrink: 0
                            }}
                        >
                            {isSizeIncreased ? <TrendingUp size={24} /> : <Zap size={24} />}
                        </div>
                    </div>
                ) : null}

                {/* Detailed Metrics List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {/* Size Flow (nothing to compare when no output was written) */}
                    {successCount > 0 && (
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            background: 'var(--card-bg)',
                            border: '1px solid var(--card-border)',
                            borderRadius: '10px',
                            padding: '10px 14px'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <HardDrive size={16} className="text-accent" />
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                {t('modal.exportStats.sizeFlow') || 'Původní → Výsledná velikost'}
                                {isMultiOutput && (
                                    <span style={{ display: 'block', fontSize: '10.5px', opacity: 0.75 }}>
                                        {t('modal.exportStats.baselineMultiHint') || 'Originál započten jednou za každý výstupní soubor'}
                                    </span>
                                )}
                            </span>
                        </div>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', textAlign: 'right' }}>
                            <span>
                                {formatBytes(baselineBytes)}
                            </span>
                            <span style={{ margin: '0 6px', color: 'var(--text-secondary)', opacity: 0.6 }}>→</span>
                            <span style={{ color: isSizeIncreased ? '#eab308' : 'var(--success-color)' }}>
                                {formatBytes(totalOutputBytes)}
                            </span>
                        </div>
                    </div>
                    )}

                    {/* Saved Size */}
                    {successCount > 0 && (
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                background: 'var(--card-bg)',
                                border: '1px solid var(--card-border)',
                                borderRadius: '10px',
                                padding: '10px 14px'
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                {isSizeIncreased ? (
                                    <TrendingUp size={16} style={{ color: '#eab308' }} />
                                ) : (
                                    <TrendingDown size={16} className="text-accent" />
                                )}
                                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                    {isSizeIncreased
                                        ? (t('modal.exportStats.sizeIncreaseLabel') || 'Nárůst velikosti')
                                        : (t('modal.exportStats.savedSize') || 'Ušetřená velikost')}
                                </span>
                            </div>
                            <div style={{ fontSize: '13px', fontWeight: 600, color: isSizeIncreased ? '#eab308' : 'var(--text-primary)' }}>
                                {isSizeIncreased ? `+${formatBytes(diffBytes)}` : formatBytes(diffBytes)}
                            </div>
                        </div>
                    )}

                    {/* Processing Time */}
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            background: 'var(--card-bg)',
                            border: '1px solid var(--card-border)',
                            borderRadius: '10px',
                            padding: '10px 14px'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Clock size={16} className="text-accent" />
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                {t('modal.exportStats.processingTime') || 'Čas zpracování'}
                            </span>
                        </div>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                            {formatDuration(durationMs)}
                        </div>
                    </div>
                </div>

                {/* Multi-format per-format breakdown */}
                {formatStats && Object.keys(formatStats).length > 1 && (
                    <div style={{
                        background: 'var(--card-bg)',
                        border: '1px solid var(--card-border)',
                        borderRadius: '10px',
                        padding: '10px 12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px'
                    }}>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                            {t('modal.exportStats.formatsBreakdown') || 'Rozpad podle formátů:'}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(Object.keys(formatStats).length, 4)}, 1fr)`, gap: '8px' }}>
                            {Object.entries(formatStats).map(([fmt, fStats]) => {
                                const bytes = (fStats && (fStats.totalOutputBytes || fStats.bytes)) || 0;
                                const success = (fStats && (fStats.successCount !== undefined ? fStats.successCount : fStats.success)) || 0;
                                const error = (fStats && (fStats.errorCount !== undefined ? fStats.errorCount : fStats.error)) || 0;
                                const displayName = (fmt === 'jpeg' || fmt === 'jpg') ? 'JPG' : fmt.toUpperCase();

                                return (
                                    <div
                                        key={fmt}
                                        style={{
                                            background: 'rgba(255, 255, 255, 0.03)',
                                            border: '1px solid var(--card-border)',
                                            borderRadius: '8px',
                                            padding: '8px 6px',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            gap: '3px',
                                            textAlign: 'center'
                                        }}
                                    >
                                        <span style={{
                                            fontSize: '10px',
                                            fontWeight: 700,
                                            color: 'var(--accent-color)',
                                            background: 'rgba(var(--accent-rgb, 0, 180, 160), 0.12)',
                                            padding: '2px 6px',
                                            borderRadius: '4px'
                                        }}>
                                            {displayName}
                                        </span>
                                        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                                            {formatBytes(bytes, 1)}
                                        </span>
                                        <span style={{ fontSize: '10px', color: error > 0 ? '#ef4444' : 'var(--text-secondary)' }}>
                                            {success} {t('modal.exportStats.successShort') || 'soub.'}
                                            {error > 0 && ` (${error} ❌)`}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Multi-folder individual list */}
                {isMultiFolder && (
                    <div style={{
                        background: 'var(--card-bg)',
                        border: '1px solid var(--card-border)',
                        borderRadius: '10px',
                        padding: '10px 12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px'
                    }}>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 500, marginBottom: '2px' }}>
                            {t('modal.exportStats.openSpecificFolder') || 'Nebo otevřít konkrétní složku:'}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', maxHeight: '120px', overflowY: 'auto' }}>
                            {exportFolders.map((folderPath, idx) => {
                                const folderName = folderPath.replace(/\\/g, '/').split('/').filter(Boolean).pop();
                                return (
                                    <div 
                                        key={idx}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            gap: '8px',
                                            padding: '5px 8px',
                                            background: 'rgba(255, 255, 255, 0.03)',
                                            borderRadius: '6px',
                                            fontSize: '12px'
                                        }}
                                    >
                                        <div 
                                            style={{ 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                gap: '6px', 
                                                overflow: 'hidden', 
                                                textOverflow: 'ellipsis', 
                                                whiteSpace: 'nowrap',
                                                color: 'var(--text-primary)'
                                            }}
                                            title={folderPath}
                                        >
                                            <Folder size={13} style={{ color: 'var(--accent-color)', flexShrink: 0 }} />
                                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{folderName}</span>
                                        </div>
                                        <button
                                            onClick={() => handleOpenFolder(folderPath)}
                                            style={{
                                                background: 'rgba(255, 255, 255, 0.06)',
                                                border: '1px solid var(--card-border)',
                                                color: 'var(--text-primary)',
                                                borderRadius: '4px',
                                                padding: '2px 8px',
                                                fontSize: '11px',
                                                cursor: 'pointer',
                                                flexShrink: 0,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '4px',
                                                transition: 'all 0.2s'
                                            }}
                                            onMouseEnter={e => {
                                                e.currentTarget.style.borderColor = 'var(--accent-color)';
                                                e.currentTarget.style.color = 'var(--accent-color)';
                                            }}
                                            onMouseLeave={e => {
                                                e.currentTarget.style.borderColor = 'var(--card-border)';
                                                e.currentTarget.style.color = 'var(--text-primary)';
                                            }}
                                        >
                                            <ExternalLink size={11} />
                                            <span>{t('modal.exportStats.openFolderBtn') || 'Otevřít'}</span>
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Error details list if any failed */}
                {groupedFailedFiles.length > 0 && (
                    <div style={{
                        background: 'rgba(239, 68, 68, 0.08)',
                        border: '1px solid rgba(239, 68, 68, 0.25)',
                        borderRadius: '10px',
                        padding: '12px 14px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px'
                    }}>
                        <div style={{ fontSize: '11px', fontWeight: 600, color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <AlertCircle size={14} />
                                <span>{t('modal.exportStats.failedFilesTitle') || 'Nepodařilo se převést:'}</span>
                            </div>
                            <span style={{ fontSize: '10.5px', opacity: 0.85 }}>
                                {groupedFailedFiles.length} {isCzech
                                    ? (groupedFailedFiles.length === 1 ? 'vstupní fotografie' : (groupedFailedFiles.length < 5 ? 'vstupní fotografie' : 'vstupních fotografií'))
                                    : (groupedFailedFiles.length === 1 ? 'input photo' : 'input photos')}
                            </span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '130px', overflowY: 'auto', paddingRight: '2px' }}>
                            {groupedFailedFiles.map((item, idx) => {
                                const primaryError = item.errors[0] || '';
                                const errorDescription = getDescriptiveErrorMessage(primaryError);

                                return (
                                    <div
                                        key={idx}
                                        style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '3px',
                                            padding: '7px 10px',
                                            background: 'rgba(239, 68, 68, 0.06)',
                                            borderRadius: '7px',
                                            border: '1px solid rgba(239, 68, 68, 0.16)'
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                                            <span
                                                style={{
                                                    fontSize: '11.5px',
                                                    fontWeight: 600,
                                                    color: 'var(--text-primary)',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap'
                                                }}
                                                title={item.path || item.name}
                                            >
                                                {item.name}
                                            </span>
                                            {item.formats && item.formats.length > 0 && (
                                                <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                                                    {item.formats.map(fmt => (
                                                        <span
                                                            key={fmt}
                                                            style={{
                                                                fontSize: '9.5px',
                                                                fontWeight: 700,
                                                                color: '#ef4444',
                                                                background: 'rgba(239, 68, 68, 0.15)',
                                                                border: '1px solid rgba(239, 68, 68, 0.25)',
                                                                padding: '1px 5px',
                                                                borderRadius: '3px',
                                                                letterSpacing: '0.3px'
                                                            }}
                                                        >
                                                            {(fmt === 'jpeg' ? 'JPG' : fmt).toUpperCase()}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                        <div style={{ fontSize: '11px', color: '#f87171', lineHeight: '1.3' }}>
                                            {errorDescription}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Skipped files details list if any skipped */}
                {(groupedSkippedFiles.length > 0 || skippedCount > 0) && (
                    <div style={{
                        background: 'rgba(234, 179, 8, 0.08)',
                        border: '1px solid rgba(234, 179, 8, 0.25)',
                        borderRadius: '10px',
                        padding: '12px 14px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px'
                    }}>
                        <div style={{ fontSize: '11px', fontWeight: 600, color: '#eab308', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <MinusCircle size={14} />
                                <span>{isCzech ? 'Přeskočeno (soubory již existují):' : 'Skipped (files already exist):'}</span>
                            </div>
                            <span style={{ fontSize: '10.5px', opacity: 0.85 }}>
                                {groupedSkippedFiles.length > 0 ? groupedSkippedFiles.length : skippedCount} {isCzech
                                    ? ((groupedSkippedFiles.length || skippedCount) === 1 ? 'fotografie' : ((groupedSkippedFiles.length || skippedCount) < 5 ? 'fotografie' : 'fotografií'))
                                    : 'photos'}
                            </span>
                        </div>
                        <div style={{ fontSize: '10.5px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                            {isCzech
                                ? 'V Nastavení exportu máte zvoleno „Při kolizi názvů: Přeskočit“. Tyto soubory již v cílové složce existují, proto nebyly znovu přepisovány. Pro vytvoření nových kopií přepněte v Nastavení na „Přejmenovat (_1)“.'
                                : 'Export settings are set to "Skip on collision". These files already exist in destination and were not overwritten. To create new copies, change setting to "Rename (_1)".'}
                        </div>
                        {groupedSkippedFiles.length > 0 && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '100px', overflowY: 'auto', paddingRight: '2px', marginTop: '2px' }}>
                                {groupedSkippedFiles.map((item, idx) => (
                                    <div
                                        key={idx}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            gap: '8px',
                                            padding: '5px 8px',
                                            background: 'rgba(234, 179, 8, 0.06)',
                                            borderRadius: '6px',
                                            border: '1px solid rgba(234, 179, 8, 0.15)',
                                            fontSize: '11px'
                                        }}
                                    >
                                        <span
                                            style={{
                                                color: 'var(--text-primary)',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap'
                                            }}
                                            title={item.path || item.name}
                                        >
                                            {item.name}
                                        </span>
                                        {item.formats && item.formats.length > 0 && (
                                            <div style={{ display: 'flex', gap: '3px', flexShrink: 0 }}>
                                                {item.formats.map(fmt => (
                                                    <span
                                                        key={fmt}
                                                        style={{
                                                            fontSize: '9px',
                                                            fontWeight: 700,
                                                            color: '#eab308',
                                                            background: 'rgba(234, 179, 8, 0.15)',
                                                            padding: '1px 4px',
                                                            borderRadius: '3px'
                                                        }}
                                                    >
                                                        {(fmt === 'jpeg' ? 'JPG' : fmt).toUpperCase()}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Actions */}
                <div style={{ display: 'flex', gap: '10px', marginTop: '4px', alignItems: 'center' }}>
                    {autoOpenFolders ? (
                        <div style={{
                            flex: 1.2,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            padding: '11px 14px',
                            borderRadius: '8px',
                            border: '1px solid rgba(16, 185, 129, 0.25)',
                            background: 'rgba(16, 185, 129, 0.08)',
                            color: '#10b981',
                            fontSize: '12.5px',
                            fontWeight: 500
                        }}>
                            <CheckCircle2 size={16} />
                            <span>
                                {isMultiFolder
                                    ? (t('modal.exportStats.autoOpened') || t('modal.exportStats.autoOpenedBadge') || 'Složky byly automaticky otevřeny')
                                    : (t('modal.exportStats.autoOpenedSingular') || t('modal.exportStats.autoOpenedBadgeSingular') || 'Složka byla automaticky otevřena')}
                            </span>
                        </div>
                    ) : (
                        exportFolders.length > 0 && (
                            <button
                                onClick={isMultiFolder ? handleOpenAllFolders : () => handleOpenFolder(exportFolders[0])}
                                style={{
                                    flex: 1.2,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '8px',
                                    padding: '11px 14px',
                                    borderRadius: '8px',
                                    border: '1px solid var(--card-border)',
                                    background: 'rgba(255, 255, 255, 0.04)',
                                    color: 'var(--text-primary)',
                                    cursor: 'pointer',
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                                    e.currentTarget.style.borderColor = 'var(--accent-color)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                                    e.currentTarget.style.borderColor = 'var(--card-border)';
                                }}
                            >
                                <FolderOpen size={16} className="text-accent" />
                                <span>
                                    {isMultiFolder
                                        ? (t('modal.exportStats.openAllFolders', { count: exportFolders.length }) || `Otevřít všechny složky (${exportFolders.length})`)
                                        : (t('modal.exportStats.openFolder') || 'Otevřít exportní složku')}
                                </span>
                            </button>
                        )
                    )}

                    <button
                        onClick={onClose}
                        style={{
                            flex: exportFolders.length > 0 ? 0.8 : 1,
                            padding: '11px 16px',
                            borderRadius: '8px',
                            border: 'none',
                            background: 'var(--accent-color)',
                            color: 'black',
                            cursor: 'pointer',
                            fontSize: '13px',
                            fontWeight: 600,
                            boxShadow: '0 4px 12px var(--accent-glow)',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.filter = 'brightness(1.08)')}
                        onMouseLeave={(e) => (e.currentTarget.style.filter = 'none')}
                    >
                        {t('modal.exportStats.close') || 'Zavřít'}
                    </button>
                </div>
            </div>

            <style>{`
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                @keyframes scaleUp { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
            `}</style>
        </div>
    );
};

export default ExportStatsModal;
