import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import StarRating from './StarRating';
import CullingControls from './CullingControls';
import {
    X,
    ChevronLeft,
    ChevronRight,
    ZoomIn,
    ZoomOut,
    Maximize2,
    Minimize2,
    Check,
    Info,
    Calendar,
    HardDrive,
    Maximize,
    RotateCcw
} from 'lucide-react';
import { toFileUrl } from '../../utils/fileUrl';

function formatBytes(bytes) {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

const LargePreviewModal = ({
    file,
    allFiles = [],
    currentIndex = 0,
    isSelected = false,
    onToggleSelect,
    onRate,
    onSetFlag,
    onSetColorLabel,
    onNavigate,
    onClose
}) => {
    const { t } = useLanguage();
    const [previewData, setPreviewData] = useState(null);
    const [loadedPath, setLoadedPath] = useState(null);
    const [zoom, setZoom] = useState(1); // 1 = Fit
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [isOsFullScreen, setIsOsFullScreen] = useState(false);
    const wasAlreadyFsRef = useRef(false);
    const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

    const isMac = typeof navigator !== 'undefined' && (/Macintosh|Mac OS X/i.test(navigator.userAgent) || navigator.platform?.includes('Mac'));
    const isRaw = file?.path && /\.(nef|nrw|cr2|cr3|crw|arw|dng|raf|rw2|orf|pef|srw|erf|mrw|3fr|iiq|heic|heif)$/i.test(file.path);
    const directUrl = file?.path ? toFileUrl(file.path) : null;
    const displayImageSrc = (previewData && loadedPath === file?.path && previewData.dataUrl)
        ? previewData.dataUrl
        : (!isRaw ? directUrl : null);
    const loading = !displayImageSrc && loadedPath !== file?.path;

    // Automatically enter true OS Fullscreen on open, and restore on close
    useEffect(() => {
        let isMounted = true;

        const enterFullscreen = async () => {
            try {
                if (window.electron?.isFullScreen) {
                    const alreadyFs = await window.electron.isFullScreen();
                    wasAlreadyFsRef.current = Boolean(alreadyFs);
                    if (!alreadyFs && window.electron.setFullScreen) {
                        const fsResult = await window.electron.setFullScreen(true);
                        if (isMounted) setIsOsFullScreen(Boolean(fsResult));
                    } else if (isMounted) {
                        setIsOsFullScreen(Boolean(alreadyFs));
                    }
                } else if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen().catch(() => {});
                    if (isMounted) setIsOsFullScreen(true);
                }
            } catch {
                // Non-critical fallback
            }
        };

        enterFullscreen();

        return () => {
            isMounted = false;
            if (!wasAlreadyFsRef.current) {
                if (window.electron?.setFullScreen) {
                    window.electron.setFullScreen(false).catch(() => {});
                } else if (document.fullscreenElement) {
                    document.exitFullscreen().catch(() => {});
                }
            }
        };
    }, []);

    // Listen for OS fullscreen changes (e.g. user clicked macOS green button to exit to window)
    useEffect(() => {
        if (!window.electron?.onFullscreenChange) return;
        const unsubscribe = window.electron.onFullscreenChange((isFs) => {
            setIsOsFullScreen(isFs);
        });
        return () => {
            if (typeof unsubscribe === 'function') unsubscribe();
        };
    }, []);

    // Safe close with fullscreen restore
    const handleClose = useCallback(async () => {
        if (!wasAlreadyFsRef.current) {
            try {
                if (window.electron?.setFullScreen) {
                    await window.electron.setFullScreen(false);
                } else if (document.fullscreenElement) {
                    await document.exitFullscreen();
                }
            } catch {
                // Ignore
            }
        }
        onClose();
    }, [onClose]);

    // Toggle OS Fullscreen handler (entering or exiting OS fullscreen)
    const handleToggleFullScreen = useCallback(async () => {
        try {
            if (isOsFullScreen) {
                if (window.electron?.setFullScreen) {
                    await window.electron.setFullScreen(false);
                    setIsOsFullScreen(false);
                } else if (document.fullscreenElement) {
                    await document.exitFullscreen();
                    setIsOsFullScreen(false);
                }
            } else {
                if (window.electron?.setFullScreen) {
                    const next = await window.electron.setFullScreen(true);
                    setIsOsFullScreen(Boolean(next));
                } else if (document.documentElement.requestFullscreen) {
                    await document.documentElement.requestFullscreen();
                    setIsOsFullScreen(true);
                }
            }
        } catch {
            // Non-critical
        }
    }, [isOsFullScreen]);

    // Backdrop click: close modal when clicking outside the photo
    const handleBackdropClick = useCallback((e) => {
        if (e.target === e.currentTarget) {
            handleClose();
        }
    }, [handleClose]);

    // Load high-res preview when file changes
    useEffect(() => {
        setZoom(1);
        setPan({ x: 0, y: 0 });
        let isMounted = true;
        if (!file?.path) return;

        if (window.electron && window.electron.browserGetLargePreview) {
            window.electron.browserGetLargePreview(file.path)
                .then(res => {
                    if (isMounted) {
                        setPreviewData(res);
                        setLoadedPath(file.path);
                        setZoom(1);
                        setPan({ x: 0, y: 0 });
                    }
                })
                .catch(() => {
                    if (isMounted) setLoadedPath(file.path);
                });
        }

        return () => { isMounted = false; };
    }, [file?.path]);

    // Background prefetch adjacent large previews for instantaneous arrow navigation in Lightbox
    useEffect(() => {
        if (!allFiles || !allFiles.length) return;
        const timer = setTimeout(() => {
            const nextFile = allFiles[currentIndex + 1];
            if (nextFile && window.electron?.browserGetLargePreview) {
                window.electron.browserGetLargePreview(nextFile.path).catch(() => {});
            }
            const prevFile = allFiles[currentIndex - 1];
            if (prevFile && window.electron?.browserGetLargePreview) {
                window.electron.browserGetLargePreview(prevFile.path).catch(() => {});
            }
        }, 120);
        return () => clearTimeout(timer);
    }, [currentIndex, allFiles]);

    // Keyboard navigation: Left, Right, Escape, Space (select), 0-5 (rating)
    useEffect(() => {
        const handleKeyDown = (e) => {
            // Ignore if active element is an input
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

            if (e.key === 'Escape') {
                e.preventDefault();
                handleClose();
            } else if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') || (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'f')) {
                e.preventDefault();
                handleToggleFullScreen();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                if (currentIndex > 0) onNavigate(currentIndex - 1);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                if (currentIndex < allFiles.length - 1) onNavigate(currentIndex + 1);
            } else if (e.key === ' ') {
                e.preventDefault();
                if (onToggleSelect && file) onToggleSelect(file);
            } else if (e.key.toLowerCase() === 'p') {
                e.preventDefault();
                if (onSetFlag && file) onSetFlag(file, file.flag === 'pick' ? 'unflagged' : 'pick');
            } else if (e.key.toLowerCase() === 'x') {
                e.preventDefault();
                if (onSetFlag && file) onSetFlag(file, file.flag === 'reject' ? 'unflagged' : 'reject');
            } else if (e.key.toLowerCase() === 'u') {
                e.preventDefault();
                if (onSetFlag && file) onSetFlag(file, 'unflagged');
            } else if (e.key === '6') {
                e.preventDefault();
                if (onSetColorLabel && file) onSetColorLabel(file, file.colorLabel === 'red' ? null : 'red');
            } else if (e.key === '7') {
                e.preventDefault();
                if (onSetColorLabel && file) onSetColorLabel(file, file.colorLabel === 'yellow' ? null : 'yellow');
            } else if (e.key === '8') {
                e.preventDefault();
                if (onSetColorLabel && file) onSetColorLabel(file, file.colorLabel === 'green' ? null : 'green');
            } else if (e.key === '9') {
                e.preventDefault();
                if (onSetColorLabel && file) onSetColorLabel(file, file.colorLabel === 'blue' ? null : 'blue');
            } else if (['0', '1', '2', '3', '4', '5'].includes(e.key) && !e.metaKey && !e.ctrlKey) {
                // Plain digits rate; Cmd/Ctrl+0 falls through to "reset zoom" below
                e.preventDefault();
                const r = parseInt(e.key, 10);
                if (onRate && file) onRate(file, r);
            } else if (e.key === '+' || e.key === '=') {
                e.preventDefault();
                setZoom(z => Math.min(3, z + 0.25));
            } else if (e.key === '-') {
                e.preventDefault();
                setZoom(z => Math.max(0.5, z - 0.25));
            } else if (e.key === '0' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setZoom(1);
                setPan({ x: 0, y: 0 });
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentIndex, allFiles.length, file, isSelected, onNavigate, onClose, onToggleSelect, onRate, onSetFlag, onSetColorLabel, handleClose, handleToggleFullScreen]);

    // Mouse drag for panning when zoomed
    const handleMouseDown = (e) => {
        if (e.button !== 0) return;
        setIsDragging(true);
        dragStartRef.current = {
            x: e.clientX,
            y: e.clientY,
            panX: pan.x,
            panY: pan.y
        };
    };

    const handleMouseMove = (e) => {
        if (!isDragging) return;
        const deltaX = e.clientX - dragStartRef.current.x;
        const deltaY = e.clientY - dragStartRef.current.y;
        setPan({
            x: dragStartRef.current.panX + deltaX,
            y: dragStartRef.current.panY + deltaY
        });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleWheel = (e) => {
        e.preventDefault();
        const delta = -e.deltaY * 0.0018;
        setZoom(z => {
            let next = Math.max(0.25, Math.min(4.0, z + delta));
            if (Math.abs(next - 1) < 0.03) next = 1;
            if (next === 1) setPan({ x: 0, y: 0 });
            return next;
        });
    };

    const width = previewData?.width;
    const height = previewData?.height;
    const format = previewData?.format?.toUpperCase() || (file?.name ? file.name.split('.').pop().toUpperCase() : '');
    const size = previewData?.size || file?.size || 0;

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(5, 5, 8, 0.94)',
                backdropFilter: 'blur(16px)',
                zIndex: 1000,
                display: 'flex',
                flexDirection: 'column',
                userSelect: 'none'
            }}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
        >
            {/* Top Bar: Title, Count, Fullscreen & Close (Padded on macOS to avoid traffic lights overlap) */}
            <div
                style={{
                    height: '48px',
                    padding: isMac ? '0 20px 0 84px' : '0 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                    background: 'rgba(0, 0, 0, 0.3)',
                    zIndex: 10,
                    WebkitAppRegion: 'drag'
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1, marginRight: '16px', WebkitAppRegion: 'no-drag' }}>
                    <button
                        type="button"
                        onClick={() => onToggleSelect && onToggleSelect(file)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 10px',
                            borderRadius: '6px',
                            background: isSelected ? 'var(--accent-color)' : 'rgba(255, 255, 255, 0.1)',
                            border: 'none',
                            color: '#fff',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            flexShrink: 0,
                            WebkitAppRegion: 'no-drag'
                        }}
                    >
                        <div style={{
                            width: '14px',
                            height: '14px',
                            borderRadius: '3px',
                            border: '1px solid #fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: isSelected ? '#fff' : 'transparent'
                        }}>
                            {isSelected && <Check size={10} color="var(--accent-color)" strokeWidth={3} />}
                        </div>
                        <span>{isSelected ? t('browser.preview.selectedBadge') : t('browser.preview.toggleSelect')}</span>
                    </button>

                    <span style={{ fontSize: '13px', fontWeight: 600, color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {file?.name}
                    </span>

                    <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.7)', flexShrink: 0 }}>
                        {t('browser.preview.indexCounter', { current: currentIndex + 1, total: allFiles.length })}
                    </span>
                </div>

                {/* Top Right: Zoom controls, Fullscreen and Close */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0, WebkitAppRegion: 'no-drag' }}>
                    <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '6px', padding: '2px', WebkitAppRegion: 'no-drag' }}>
                        <button
                            type="button"
                            onClick={() => setZoom(z => Math.max(0.5, z - 0.25))}
                            style={{ background: 'none', border: 'none', color: '#fff', padding: '4px 6px', cursor: 'pointer', borderRadius: '4px', WebkitAppRegion: 'no-drag' }}
                            title={t('browser.preview.zoomOut')}
                        >
                            <ZoomOut size={14} />
                        </button>
                        <button
                            type="button"
                            onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}
                            style={{ background: 'none', border: 'none', color: '#fff', padding: '4px 8px', fontSize: '11px', cursor: 'pointer', borderRadius: '4px', WebkitAppRegion: 'no-drag' }}
                            title={t('browser.preview.zoomFit')}
                        >
                            {Math.round(zoom * 100)}%
                        </button>
                        <button
                            type="button"
                            onClick={() => setZoom(z => Math.min(3.5, z + 0.25))}
                            style={{ background: 'none', border: 'none', color: '#fff', padding: '4px 6px', cursor: 'pointer', borderRadius: '4px', WebkitAppRegion: 'no-drag' }}
                            title={t('browser.preview.zoomIn')}
                        >
                            <ZoomIn size={14} />
                        </button>
                        <div style={{ width: '1px', height: '14px', background: 'rgba(255, 255, 255, 0.2)', margin: '0 2px' }} />
                        <button
                            type="button"
                            onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}
                            disabled={zoom === 1 && pan.x === 0 && pan.y === 0}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: '#fff',
                                opacity: (zoom !== 1 || pan.x !== 0 || pan.y !== 0) ? 1 : 0.35,
                                cursor: (zoom !== 1 || pan.x !== 0 || pan.y !== 0) ? 'pointer' : 'default',
                                padding: '4px 6px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '3px',
                                fontSize: '11px',
                                borderRadius: '4px',
                                WebkitAppRegion: 'no-drag'
                            }}
                            title={t('modal.shortcuts.reset')}
                        >
                            <RotateCcw size={12} />
                        </button>
                    </div>

                    {/* Toggle True OS Fullscreen */}
                    <button
                        type="button"
                        onClick={handleToggleFullScreen}
                        style={{
                            width: '32px',
                            height: '32px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: isOsFullScreen ? 'var(--accent-color)' : 'rgba(255, 255, 255, 0.1)',
                            border: 'none',
                            borderRadius: '6px',
                            color: '#fff',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                            WebkitAppRegion: 'no-drag'
                        }}
                        onMouseEnter={e => {
                            if (!isOsFullScreen) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                        }}
                        onMouseLeave={e => {
                            if (!isOsFullScreen) e.currentTarget.style.background = isOsFullScreen ? 'var(--accent-color)' : 'rgba(255, 255, 255, 0.1)';
                        }}
                        title={isOsFullScreen
                            ? t('browser.preview.exitFullscreenShortcut', { shortcut: isMac ? '⌘F / F' : 'Ctrl+F / F' })
                            : t('browser.preview.fullscreenShortcut', { shortcut: isMac ? '⌘F / F' : 'Ctrl+F / F' })
                        }
                    >
                        {isOsFullScreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                    </button>

                    {/* Close Button */}
                    <button
                        type="button"
                        onClick={handleClose}
                        style={{
                            width: '32px',
                            height: '32px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: 'rgba(255, 255, 255, 0.1)',
                            border: 'none',
                            borderRadius: '6px',
                            color: '#fff',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                            WebkitAppRegion: 'no-drag'
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.8)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
                        title={t('browser.preview.close')}
                    >
                        <X size={18} />
                    </button>
                </div>
            </div>

            {/* Main Image Display Area with Arrow Controls */}
            <div
                style={{
                    flex: 1,
                    position: 'relative',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: isDragging ? 'grabbing' : 'grab'
                }}
                onMouseDown={handleMouseDown}
                onWheel={handleWheel}
                onClick={handleBackdropClick}
            >
                {/* Previous Button */}
                {currentIndex > 0 && (
                    <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onNavigate(currentIndex - 1); }}
                        style={{
                            position: 'absolute',
                            left: '16px',
                            width: '44px',
                            height: '44px',
                            borderRadius: '50%',
                            background: 'rgba(20, 20, 25, 0.75)',
                            border: '1px solid rgba(255, 255, 255, 0.15)',
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            zIndex: 20,
                            backdropFilter: 'blur(8px)',
                            transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-color)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(20, 20, 25, 0.75)'}
                        title={t('browser.preview.prev')}
                    >
                        <ChevronLeft size={24} />
                    </button>
                )}

                {/* Next Button */}
                {currentIndex < allFiles.length - 1 && (
                    <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onNavigate(currentIndex + 1); }}
                        style={{
                            position: 'absolute',
                            right: '16px',
                            width: '44px',
                            height: '44px',
                            borderRadius: '50%',
                            background: 'rgba(20, 20, 25, 0.75)',
                            border: '1px solid rgba(255, 255, 255, 0.15)',
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            zIndex: 20,
                            backdropFilter: 'blur(8px)',
                            transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-color)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(20, 20, 25, 0.75)'}
                        title={t('browser.preview.next')}
                    >
                        <ChevronRight size={24} />
                    </button>
                )}

                {/* Image or Spinner */}
                {displayImageSrc ? (
                    <img
                        src={displayImageSrc}
                        alt={file?.name}
                        draggable={false}
                        style={{
                            maxWidth: '96%',
                            maxHeight: '92%',
                            objectFit: 'contain',
                            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                            transition: isDragging ? 'none' : 'transform 0.12s ease-out',
                            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                            borderRadius: '4px'
                        }}
                    />
                ) : loading ? (
                    <div style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '13px' }}>
                        {t('browser.preview.loadingFullRes')}
                    </div>
                ) : (
                    <div style={{ color: '#ef4444', fontSize: '13px' }}>
                        {t('browser.preview.cannotLoad')}
                    </div>
                )}
            </div>

            {/* Bottom Floating Information and Rating Bar */}
            <div
                style={{
                    height: '56px',
                    padding: '0 24px',
                    background: 'rgba(15, 15, 20, 0.85)',
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backdropFilter: 'blur(12px)',
                    zIndex: 10,
                    WebkitAppRegion: 'no-drag'
                }}
            >
                {/* Technical Meta (Left) */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', fontSize: '12px', color: 'rgba(255, 255, 255, 0.75)' }}>
                    {width && height && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Maximize size={14} style={{ color: 'var(--accent-color)' }} />
                            <span>{width} × {height} px</span>
                        </div>
                    )}

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <HardDrive size={14} style={{ color: 'var(--accent-color)' }} />
                        <span>{formatBytes(size)} • {format}</span>
                    </div>

                    <div style={{ fontSize: '11px', opacity: 0.7 }}>
                        {t('browser.preview.shortcutsBar')}
                    </div>
                </div>

                {/* Culling & Rating Widget (Right) */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <CullingControls
                        flag={file?.flag}
                        colorLabel={file?.colorLabel}
                        onSetFlag={(newFlag) => onSetFlag && onSetFlag(file, newFlag)}
                        onSetColorLabel={(newColor) => onSetColorLabel && onSetColorLabel(file, newColor)}
                        size="md"
                    />

                    <div style={{ width: '1px', height: '20px', background: 'rgba(255, 255, 255, 0.15)' }} />

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.8)' }}>{t('browser.rating')}:</span>
                        <div style={{ background: 'rgba(255, 255, 255, 0.08)', padding: '4px 8px', borderRadius: '8px' }}>
                            <StarRating
                                rating={file?.rating || 0}
                                onChange={(r) => onRate && onRate(file, r)}
                                size={18}
                            />
                        </div>
                        {file?.rating > 0 && (
                            <button
                                type="button"
                                onClick={() => onRate && onRate(file, 0)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: 'rgba(255, 255, 255, 0.6)',
                                    fontSize: '11px',
                                    cursor: 'pointer',
                                    textDecoration: 'underline'
                                }}
                                title={t('browser.preview.clearRatingTooltip')}
                            >
                                {t('common.clear')}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LargePreviewModal;
