import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { FileImage, CheckCircle, AlertCircle, Loader2, Upload, Trash2, Folder, Crop, Clipboard, Layers, RectangleHorizontal, RectangleVertical, Square, Columns2, Rows2 } from 'lucide-react';
import { isRealCrop, getCropAspectLabel } from '../utils/cropUtils';
import { toFileUrl } from '../utils/fileUrl';

// Module-level RAM cache for instant zero-latency thumbnail rendering across queue re-renders
const thumbnailMemoryCache = new Map();

const isRawOrHeic = (p) => {
    if (!p || typeof p !== 'string') return false;
    return /\.(nef|nrw|cr2|cr3|crw|arw|dng|raf|rw2|orf|pef|srw|erf|mrw|heic|heif)$/i.test(p);
};

const isSourceUnreadable = (err) => {
    if (!err) return false;
    return (
        err === 'ERR_FILE_NOT_FOUND' ||
        err === 'ERR_UNSUPPORTED_FORMAT' ||
        (typeof err === 'string' && (
            err.includes('nebyl nalezen') ||
            err.includes('not found') ||
            err.includes('ENOENT') ||
            err.includes('poškozený') ||
            err.includes('corrupt') ||
            err.includes('Cannot read file')
        ))
    );
};

const FileThumbnail = React.memo(({ file, isActive }) => {
    const [imgError, setImgError] = useState(false);
    const [thumbSrc, setThumbSrc] = useState(() => {
        if (file?.path && thumbnailMemoryCache.has(file.path)) {
            return thumbnailMemoryCache.get(file.path);
        }
        return file?.preview || null;
    });
    // Only ask for a thumbnail once the row is (nearly) on screen: a folder with hundreds of RAWs
    // must not start hundreds of full-file reads at once.
    const holderRef = useRef(null);
    const [isNearView, setIsNearView] = useState(() => typeof IntersectionObserver === 'undefined');

    useEffect(() => {
        if (isNearView) return;
        const el = holderRef.current;
        if (!el) return;
        const io = new IntersectionObserver((entries) => {
            if (entries.some(e => e.isIntersecting)) {
                setIsNearView(true);
                io.disconnect();
            }
        }, { rootMargin: '400px 0px' });
        io.observe(el);
        return () => io.disconnect();
    }, [isNearView]);

    useEffect(() => {
        setImgError(false);

        if (!file?.path) {
            setThumbSrc(file?.preview || null);
            return;
        }

        if (thumbnailMemoryCache.has(file.path)) {
            setThumbSrc(thumbnailMemoryCache.get(file.path));
            return;
        }

        if (!isNearView) return;

        let isMounted = true;
        if (window.electron?.browserGetThumbnail) {
            window.electron.browserGetThumbnail(file.path, file.mtime, file.size, false)
                .then(res => {
                    if (isMounted && res && res.dataUrl) {
                        thumbnailMemoryCache.set(file.path, res.dataUrl);
                        setThumbSrc(res.dataUrl);
                    } else if (isMounted) {
                        setThumbSrc(file.preview || toFileUrl(file.path));
                    }
                })
                .catch(() => {
                    if (isMounted) {
                        setThumbSrc(file.preview || toFileUrl(file.path));
                    }
                });
        } else {
            setThumbSrc(file.preview || toFileUrl(file.path));
        }

        return () => { isMounted = false; };
    }, [file?.path, file?.mtime, file?.size, file?.preview, isNearView]);

    if (isSourceUnreadable(file?.error) || imgError) {
        return <FileImage size={20} color={isActive ? "var(--accent-color)" : "var(--text-secondary)"} />;
    }

    if (!thumbSrc) {
        return <div ref={holderRef} style={{ width: '100%', height: '100%', background: 'rgba(255, 255, 255, 0.04)', borderRadius: '4px' }} />;
    }

    return (
        <img
            ref={holderRef}
            src={thumbSrc}
            alt={file.name}
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
            style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                borderRadius: '6px',
                display: 'block'
            }}
        />
    );
});

const FileList = ({ isActive = true, files, activeIndex, onSelect, onClear, filter, onFilterChange, filteredFiles, onFilesSelected, onRemove, onRemoveMultiple, onUnsupportedFiles, onPasteFromClipboard, isVerticalLayout = false, onToggleLayout }) => {
    const { t } = useLanguage();
    const isMac = typeof navigator !== 'undefined' && (/Macintosh|Mac OS X/i.test(navigator.userAgent) || /Mac|iPod|iPhone|iPad/.test(navigator.platform));
    const listRef = useRef(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [showConfirmClear, setShowConfirmClear] = useState(false);
    const [selectedIndices, setSelectedIndices] = useState(new Set());
    const lastClickedIndexRef = useRef(null);

    const globalIndexMap = React.useMemo(() => {
        const map = new Map();
        for (let i = 0; i < files.length; i++) {
            map.set(files[i], i);
        }
        return map;
    }, [files]);

    // Keep selectedIndices within bounds when files change
    useEffect(() => {
        setSelectedIndices(prev => {
            const next = new Set();
            for (const idx of prev) {
                if (idx < files.length) next.add(idx);
            }
            return next;
        });
    }, [files.length]);

    // Keyboard navigation & removal (Delete / Backspace / Cmd+A)
    useEffect(() => {
        const handleKeyDown = (e) => {
            // The Fast mode stays mounted (hidden) while Browser/Settings are shown: never act on the invisible queue
            if (!isActive) return;
            const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
            if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') return;

            if (e.key === 'Delete' || e.key === 'Backspace') {
                if (selectedIndices.size > 1 && onRemoveMultiple) {
                    e.preventDefault();
                    onRemoveMultiple(selectedIndices);
                    setSelectedIndices(new Set());
                } else if (selectedIndices.size === 1 && onRemove) {
                    e.preventDefault();
                    const single = Array.from(selectedIndices)[0];
                    onRemove(single);
                    setSelectedIndices(new Set());
                } else if (activeIndex !== null && onRemove) {
                    e.preventDefault();
                    onRemove(activeIndex);
                }
            } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'a') {
                e.preventDefault();
                const allGlobal = new Set(filteredFiles.map(f => files.indexOf(f)).filter(i => i >= 0));
                setSelectedIndices(allGlobal);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isActive, selectedIndices, activeIndex, files, filteredFiles, onRemove, onRemoveMultiple]);

    const handleItemClick = (e, globalIndex) => {
        if (e.metaKey || e.ctrlKey) {
            setSelectedIndices(prev => {
                const next = new Set(prev);
                if (next.has(globalIndex)) {
                    next.delete(globalIndex);
                } else {
                    next.add(globalIndex);
                }
                return next;
            });
            lastClickedIndexRef.current = globalIndex;
            onSelect(globalIndex);
        } else if (e.shiftKey && lastClickedIndexRef.current !== null) {
            const start = Math.min(lastClickedIndexRef.current, globalIndex);
            const end = Math.max(lastClickedIndexRef.current, globalIndex);
            setSelectedIndices(prev => {
                const next = new Set(prev);
                for (let i = start; i <= end; i++) {
                    next.add(i);
                }
                return next;
            });
            onSelect(globalIndex);
        } else {
            setSelectedIndices(new Set([globalIndex]));
            lastClickedIndexRef.current = globalIndex;
            onSelect(globalIndex);
        }
    };

    // Helper to format concise directory path for visual inspection
    const getDisplayPath = (filePath) => {
        if (!filePath || typeof filePath !== 'string') return '';
        const lastSlash = Math.max(filePath.lastIndexOf('/'), filePath.lastIndexOf('\\'));
        if (lastSlash <= 0) return '';
        let dir = filePath.substring(0, lastSlash);
        // Replace user home directory with ~ on macOS / Linux
        dir = dir.replace(/^\/Users\/[^/]+/, '~').replace(/^\/home\/[^/]+/, '~');
        return dir;
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsScanning(false);
        setIsDragOver(true);
    };

    const handleDragLeave = (e) => {
        // Prevent flickering when dragging over children
        if (e.currentTarget.contains(e.relatedTarget)) {
            return;
        }
        setIsDragOver(false);
    };

    const handleDrop = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);

        if (!onFilesSelected) return;

        // 1. Get raw files (support both dataTransfer.items and dataTransfer.files)
        let droppedItems = [];
        if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
            for (let i = 0; i < e.dataTransfer.items.length; i++) {
                const item = e.dataTransfer.items[i];
                if (item.kind === 'file') {
                    const f = item.getAsFile();
                    if (f) droppedItems.push(f);
                }
            }
        }
        if (droppedItems.length === 0 && e.dataTransfer.files) {
            droppedItems = Array.from(e.dataTransfer.files);
        }
        if (droppedItems.length === 0) return;

        setIsScanning(true);

        try {
            // 2. Electron Path Mode
            if (window.electron && window.electron.scanDroppedPaths) {
                const paths = droppedItems.map(f => {
                    let p = '';
                    if (window.electron && window.electron.getPathForFile) {
                        try {
                            p = window.electron.getPathForFile(f);
                        } catch (err) {
                            console.warn('getPathForFile error:', err);
                        }
                    }
                    return p || f.path || '';
                }).filter(Boolean);

                try {
                    // Backend handles all validation (including distinguishing folders vs files)
                    const result = await window.electron.scanDroppedPaths(paths);

                    // 1. Handle Unsupported Files
                    if (result.unsupported && result.unsupported.length > 0 && onUnsupportedFiles) {
                        onUnsupportedFiles(result.unsupported);
                    }

                    // 2. Handle Valid Files OR Scanned Folders (even if empty)
                    if ((result.files && result.files.length > 0) || (result.scannedFolders > 0)) {
                        const files = (result.files || []).map(item => {
                            if (typeof item === 'string') {
                                return {
                                    path: item,
                                    name: item.split(/[/\\]/).pop(),
                                };
                            }
                            return {
                                path: item.path,
                                name: item.path.split(/[/\\]/).pop(),
                                rootDir: item.rootDir,
                                rootName: item.rootName,
                                relDir: item.relDir,
                            };
                        });
                        onFilesSelected(files, {
                            scannedFolders: result.scannedFolders,
                            formatCounts: result.formatCounts,
                            subfolders: result.subfolders,
                            unsupportedTypes: result.unsupportedTypes,
                            unsupported: result.unsupported
                        });
                    }
                    return;
                } catch (err) {
                    console.error("Smart scan failed, falling back to simple file add", err);
                }
            }

            // 3. Fallback / Web Mode (Simple file filter) or if backend returned nothing
            const allowedExts = ['png', 'jpg', 'jpeg', 'webp', 'tiff', 'tif', 'heic', 'heif', 'bmp', 'avif', 'gif', 'nef', 'nrw', 'cr2', 'cr3', 'crw', 'arw', 'srf', 'sr2', 'dng', 'raf', 'rw2', 'orf', 'pef', '3fr', 'iiq'];
            const validFiles = [];
            const invalidFiles = [];

            droppedItems.forEach(file => {
                const parts = file.name.split('.');
                const ext = parts.length > 1 ? parts.pop().toLowerCase() : '';

                if (allowedExts.includes(ext)) {
                    const path = (window.electron && window.electron.getPathForFile)
                        ? window.electron.getPathForFile(file)
                        : (file.path || file.name);

                    validFiles.push({
                        path: path,
                        name: file.name,
                        size: file.size,
                        type: file.type
                    });
                } else {
                    // Ignore explicit folders if they passed through?
                    // But if fallback mode, we mark everything else as invalid
                    if (file.name.includes('.')) {
                        invalidFiles.push(file);
                    }
                }
            });

            if (validFiles.length > 0) {
                onFilesSelected(validFiles);
            }

            if (invalidFiles.length > 0 && onUnsupportedFiles) {
                onUnsupportedFiles(invalidFiles);
            }
        } finally {
            setIsScanning(false);
        }
    };

    // Common container logic is below to support drag & drop in both empty and populated states


    return (
        <div
            className="glass-panel"
            style={{
                height: '100%',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                border: isDragOver ? '2px dashed var(--accent-color)' : 'none',
                position: 'relative'
            }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            {isScanning && (
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(0,0,0,0.6)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 20,
                    color: 'white'
                }}>
                    <Loader2 size={32} className="animate-spin" style={{ marginBottom: '10px' }} />
                    <span style={{ fontWeight: 500, fontSize: '14px' }}>{t('app.dragDrop.scanning') || 'Scanning...'}</span>
                </div>
            )}

            {isDragOver && (
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(76, 201, 240, 0.15)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 10,
                    backdropFilter: 'blur(2px)'
                }}>
                    <div style={{
                        padding: '20px',
                        background: 'var(--bg-secondary)',
                        borderRadius: 'var(--radius-lg)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '10px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
                    }}>
                        <Upload size={32} className="text-accent" />
                        <span style={{ fontWeight: 600 }}>{t('app.actions.addFiles')}</span>
                    </div>
                </div>
            )}

            {/* 1. Header (Always present so user can toggle layout, paste, or see queue status) */}
            <div style={{
                padding: '14px 16px',
                borderBottom: '1px solid var(--card-border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
                flexShrink: 0
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, margin: 0, whiteSpace: 'nowrap' }}>
                        {t('app.fileList.title') || 'Fronta'} ({files.length})
                    </h3>
                    {selectedIndices.size > 1 && (
                        <span style={{
                            fontSize: '11px',
                            color: 'var(--accent-color)',
                            background: 'rgba(76, 201, 240, 0.12)',
                            padding: '2px 8px',
                            borderRadius: '10px',
                            fontWeight: 500
                        }}>
                            {selectedIndices.size} {t('app.fileList.selectedCount') || 'vybráno'}
                        </span>
                    )}
                </div>

                {selectedIndices.size > 1 ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                            onClick={() => setSelectedIndices(new Set())}
                            style={{
                                fontSize: '11px',
                                color: 'var(--text-secondary)',
                                background: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '4px 6px'
                            }}
                        >
                            {t('app.fileList.cancelSelection') || 'Zrušit'}
                        </button>
                        <button
                            onClick={() => {
                                if (onRemoveMultiple) {
                                    onRemoveMultiple(selectedIndices);
                                    setSelectedIndices(new Set());
                                }
                            }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px',
                                fontSize: '11px',
                                fontWeight: 600,
                                color: '#ffffff',
                                background: '#ef4444',
                                border: 'none',
                                borderRadius: '6px',
                                padding: '4px 10px',
                                cursor: 'pointer',
                                boxShadow: '0 2px 6px rgba(239, 68, 68, 0.3)'
                            }}
                        >
                            <Trash2 size={12} />
                            <span>{t('app.fileList.removeSelected') || 'Odstranit vybrané'} ({selectedIndices.size})</span>
                        </button>
                    </div>
                ) : showConfirmClear ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '11px', color: '#ff6b6b' }}>
                            {t('app.fileList.confirmClear') || 'Vymazat vše?'}
                        </span>
                        <button
                            onClick={() => { setShowConfirmClear(false); onClear(); setSelectedIndices(new Set()); }}
                            style={{
                                fontSize: '11px',
                                fontWeight: 600,
                                color: '#ffffff',
                                background: '#ef4444',
                                border: 'none',
                                borderRadius: '4px',
                                padding: '2px 8px',
                                cursor: 'pointer'
                            }}
                        >
                            {t('app.fileList.confirmYes') || 'Ano'}
                        </button>
                        <button
                            onClick={() => setShowConfirmClear(false)}
                            style={{
                                fontSize: '11px',
                                color: 'var(--text-secondary)',
                                background: 'transparent',
                                border: '1px solid var(--card-border)',
                                borderRadius: '4px',
                                padding: '2px 6px',
                                cursor: 'pointer'
                            }}
                        >
                            {t('app.fileList.confirmCancel') || 'Zrušit'}
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: isVerticalLayout ? '4px' : '8px' }}>
                        {onPasteFromClipboard && (
                            <button
                                type="button"
                                onClick={onPasteFromClipboard}
                                title={t('app.dragDrop.pasteShortcutHint') || 'Vložit snímek ze schránky (⌘V / Ctrl+V)'}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    fontSize: '11px',
                                    fontWeight: 500,
                                    color: '#38bdf8',
                                    background: 'rgba(56, 189, 248, 0.12)',
                                    border: '1px solid rgba(56, 189, 248, 0.3)',
                                    borderRadius: '4px',
                                    padding: isVerticalLayout ? '2px 5px' : '2px 7px',
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease'
                                }}
                                onMouseEnter={e => {
                                    e.currentTarget.style.background = 'rgba(56, 189, 248, 0.22)';
                                    e.currentTarget.style.borderColor = '#38bdf8';
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.background = 'rgba(56, 189, 248, 0.12)';
                                    e.currentTarget.style.borderColor = 'rgba(56, 189, 248, 0.3)';
                                }}
                            >
                                <Clipboard size={11} />
                                <span>{isVerticalLayout ? (t('common.paste') || 'Vložit') : (isMac ? (t('app.fileList.pasteShort') || '+ Vložit (⌘V)') : (t('app.fileList.pasteShortWin') || '+ Vložit (Ctrl+V)'))}</span>
                            </button>
                        )}
                        {files.length > 0 && (
                            <button
                                onClick={() => setShowConfirmClear(true)}
                                style={{
                                    fontSize: '11px',
                                    color: 'var(--text-secondary)',
                                    background: 'transparent',
                                    border: 'none',
                                    cursor: 'pointer',
                                    transition: 'color 0.2s ease',
                                    padding: '2px 4px'
                                }}
                                onMouseEnter={e => e.currentTarget.style.color = '#ff6b6b'}
                                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}
                            >
                                {isVerticalLayout ? (t('common.clear') || 'Vyčistit') : (t('app.fileList.clear') || 'Vyčistit vše')}
                            </button>
                        )}
                        {onToggleLayout && (
                            <button
                                type="button"
                                onClick={onToggleLayout}
                                title={isVerticalLayout
                                    ? (t('app.layout.switchToHorizontal') || 'Přepnout na horizontální rozložení (fronta pod náhledem)')
                                    : (t('app.layout.switchToVertical') || 'Přepnout na vertikální rozložení (náhled na celou výšku, fronta vpravo)')}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    padding: '2px 8px',
                                    height: '24px',
                                    borderRadius: '5px',
                                    background: 'rgba(255, 255, 255, 0.05)',
                                    border: '1px solid rgba(255, 255, 255, 0.12)',
                                    color: 'var(--text-secondary)',
                                    fontSize: '11px',
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease',
                                    marginLeft: '2px',
                                    whiteSpace: 'nowrap'
                                }}
                                onMouseEnter={e => {
                                    e.currentTarget.style.color = '#ffffff';
                                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
                                    e.currentTarget.style.borderColor = 'var(--accent-color)';
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.color = 'var(--text-secondary)';
                                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
                                }}
                            >
                                {isVerticalLayout ? <Rows2 size={12} /> : <Columns2 size={12} />}
                                <span>{isVerticalLayout ? (t('app.layout.stacked') || 'Pod sebou') : (t('app.layout.sideBySide') || 'Vedle sebe')}</span>
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* 2. Content: Either Placeholder or FilterTabs + Items */}
            {files.length === 0 ? (
                <div style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-secondary)',
                    gap: '10px',
                    padding: '24px'
                }}>
                    <FileImage size={44} style={{ opacity: 0.3 }} />
                    <h3 style={{ fontSize: '15px', fontWeight: 600, margin: 0 }}>{t('app.fileList.emptyTitle') || 'Fronta je prázdná'}</h3>
                    <p style={{ fontSize: '12px', opacity: 0.5, maxWidth: '200px', textAlign: 'center', margin: 0 }}>{t('app.dragDrop.title')}</p>
                </div>
            ) : (
                <>

                    {/* Filter Tabs */}
                    <div style={{
                        display: 'flex',
                        padding: isVerticalLayout ? '8px 10px 10px 10px' : '10px 16px 12px 16px',
                        gap: isVerticalLayout ? '5px' : '8px',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
                    }}>
                        {[
                            { id: 'all', icon: Layers, labelKey: isVerticalLayout ? 'app.fileList.filterShort.all' : 'app.fileList.filter.all', defaultLabel: 'Vše' },
                            { id: 'landscape', icon: RectangleHorizontal, labelKey: isVerticalLayout ? 'app.fileList.filterShort.landscape' : 'app.fileList.filter.landscape', defaultLabel: isVerticalLayout ? 'Šířka' : 'Na šířku' },
                            { id: 'portrait', icon: RectangleVertical, labelKey: isVerticalLayout ? 'app.fileList.filterShort.portrait' : 'app.fileList.filter.portrait', defaultLabel: isVerticalLayout ? 'Výška' : 'Na výšku' },
                            { id: 'square', icon: Square, labelKey: isVerticalLayout ? 'app.fileList.filterShort.square' : 'app.fileList.filter.square', defaultLabel: isVerticalLayout ? 'Čtverec' : 'Čtvercové' }
                        ].map(({ id: f, icon: IconComponent, labelKey, defaultLabel }) => {
                            const label = t(labelKey) || defaultLabel;
                            const isCurrent = filter === f;
                            return (
                                <button
                                    key={f}
                                    onClick={() => onFilterChange(f)}
                                    title={label}
                                    style={{
                                        flex: 1,
                                        padding: isVerticalLayout ? '6px 4px' : '6px 10px',
                                        background: isCurrent ? 'var(--accent-color)' : 'rgba(255, 255, 255, 0.04)',
                                        border: 'none',
                                        borderRadius: '6px',
                                        color: isCurrent ? '#ffffff' : 'var(--text-secondary)',
                                        fontSize: isVerticalLayout ? '10.5px' : '11px',
                                        fontWeight: isCurrent ? 600 : 500,
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: isVerticalLayout ? '4px' : '6px',
                                        whiteSpace: 'nowrap',
                                        transition: 'background-color 0.15s ease, color 0.15s ease'
                                    }}
                                >
                                    <IconComponent size={12} />
                                    <span>{label}</span>
                                </button>
                            );
                        })}
                    </div>

                    <div ref={listRef} style={{ flex: 1, overflowY: 'auto', padding: '12px 14px' }}>
                        {filteredFiles.map((file, iterIndex) => {
                            const globalIndex = globalIndexMap.get(file) ?? iterIndex;
                            const isActive = globalIndex === activeIndex;
                            const isSelected = selectedIndices.has(globalIndex);

                                return (
                                    <div
                                        key={file.path ? `${file.path}_${globalIndex}` : globalIndex}
                                        onClick={(e) => handleItemClick(e, globalIndex)}
                                        title={file.path || file.name}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            padding: '12px',
                                            marginBottom: '8px',
                                            background: isSelected
                                                ? (isActive ? 'rgba(76, 201, 240, 0.18)' : 'rgba(76, 201, 240, 0.10)')
                                                : (isActive ? 'rgba(76, 201, 240, 0.12)' : 'rgba(255,255,255,0.03)'),
                                            borderRadius: 'var(--radius-md)',
                                            border: isSelected || isActive
                                                ? '1px solid var(--accent-color)'
                                                : '1px solid transparent',
                                            cursor: 'pointer',
                                            transition: 'background-color 0.15s ease, border-color 0.15s ease',
                                            contentVisibility: 'auto',
                                            containIntrinsicSize: 'auto 64px'
                                        }}
                                    onContextMenu={(e) => {
                                        e.preventDefault();
                                        if (window.electron && window.electron.showContextMenu) {
                                            const isMac = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);
                                            window.electron.showContextMenu(globalIndex, file.path, {
                                                showInFolder: isMac ? t('fileList.contextMenu.showInFinder') : t('fileList.contextMenu.showInExplorer'),
                                                removeFromQueue: t('fileList.contextMenu.removeFromQueue')
                                            });
                                            onSelect(globalIndex); // Auto-select on right click too
                                        }
                                    }}>
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '8px',
                                        background: '#18181b',
                                        border: isActive ? '1px solid var(--accent-color)' : '1px solid rgba(255, 255, 255, 0.08)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        marginRight: '12px',
                                        position: 'relative',
                                        overflow: 'hidden',
                                        flexShrink: 0
                                    }}>
                                        <FileThumbnail file={file} isActive={isActive} />
                                    </div>

                                    {/* keep the name/info column readable even when several badges are shown (narrow queue) */}
                                    <div style={{ flex: 1, minWidth: '110px' }}>
                                        <div 
                                            style={{ fontSize: '13px', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text-primary)' }}
                                            title={file.path || file.name}
                                        >
                                            {file.name}
                                        </div>
                                        {file.path && (
                                            <div 
                                                style={{ 
                                                    fontSize: '11px', 
                                                    color: 'var(--text-secondary)', 
                                                    opacity: 0.75,
                                                    whiteSpace: 'nowrap', 
                                                    overflow: 'hidden', 
                                                    textOverflow: 'ellipsis', 
                                                    marginTop: '1px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '4px'
                                                }}
                                                title={file.path}
                                            >
                                                {file.isFromClipboard ? (
                                                    <>
                                                        <Clipboard size={11} style={{ flexShrink: 0, color: '#38bdf8' }} />
                                                        <span style={{ color: '#38bdf8', fontWeight: 500 }}>
                                                            {t('app.fileList.fromClipboard') || 'Snímek ze schránky'}
                                                        </span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Folder size={11} style={{ flexShrink: 0, opacity: 0.7, color: 'var(--accent-color)' }} />
                                                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                            {getDisplayPath(file.path)}
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        )}
                                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                            {(file.width || '?')}x{(file.height || '?')} •{' '}
                                            {file.variants && Object.keys(file.variants).length > 1 ? (
                                                <span style={{ display: 'inline-flex', gap: '6px', flexWrap: 'wrap' }}>
                                                    {Object.entries(file.variants).map(([fmt, v]) => {
                                                        const fmtLabel = fmt === 'jpeg' ? 'JPG' : fmt.toUpperCase();
                                                        if (v.status === 'done' && v.newSize) {
                                                            return (
                                                                <span key={fmt} style={{ color: 'var(--success-color)' }}>
                                                                    {fmtLabel}: {(v.newSize / 1024).toFixed(0)} KB
                                                                </span>
                                                            );
                                                        } else if (v.status === 'skipped') {
                                                            return (
                                                                <span key={fmt} style={{ color: '#eab308' }}>
                                                                    {fmtLabel}: {t('fileList.skipped')}
                                                                </span>
                                                            );
                                                        } else if (v.status === 'error') {
                                                            return (
                                                                <span key={fmt} style={{ color: 'var(--error-color)' }}>
                                                                    {fmtLabel}: ❌
                                                                </span>
                                                            );
                                                        }
                                                        return null;
                                                    })}
                                                    {file.newSize > 0 && (
                                                        <span style={{ color: 'var(--text-secondary)', opacity: 0.8 }}>
                                                            ({(file.newSize / 1024).toFixed(0)} KB)
                                                        </span>
                                                    )}
                                                </span>
                                            ) : (
                                                file.status === 'done' && file.newSize ? (
                                                    file.targetSizeMet === false ? (
                                                        <span style={{ color: '#eab308' }}>
                                                            {(file.size / 1024).toFixed(0)} KB <span style={{ color: 'var(--text-secondary)' }}>→</span> {(file.newSize / 1024).toFixed(0)} KB <span style={{ opacity: 0.85, fontWeight: 600 }}>⚠️ &gt; {file.targetFileSizeKB} KB</span>
                                                        </span>
                                                    ) : (
                                                        <span style={{ color: 'var(--success-color)' }}>
                                                            {(file.size / 1024).toFixed(0)} KB <span style={{ color: 'var(--text-secondary)' }}>→</span> {(file.newSize / 1024).toFixed(0)} KB <span style={{ opacity: 0.7 }}>({(() => { const pct = Math.round((file.newSize / file.size - 1) * 100); return pct > 0 ? `+${pct}` : `${pct}`; })()}%)</span>
                                                        </span>
                                                    )
                                                ) : (
                                                    <span>{file.size ? (file.size / 1024).toFixed(0) : '?'} KB</span>
                                                )
                                            )}
                                        </div>
                                        {file.error && (
                                            <div style={{ fontSize: '10px', color: 'var(--error-color)', marginTop: '2px' }}>
                                                {(() => {
                                                    if (!file.error) return null;
                                                    if (file.error === 'ERR_PERMISSION_DENIED' || file.error.includes('EACCES') || file.error.includes('EPERM') || file.error.includes('unable to open for write') || file.error.includes('write error')) {
                                                        return t('app.errors.ERR_PERMISSION_DENIED') || 'Přístup odepřen: do cílové složky nelze zapisovat';
                                                    }
                                                    if (file.error === 'ERR_FILE_NOT_FOUND' || file.error.includes('ENOENT')) {
                                                        return t('app.errors.ERR_FILE_NOT_FOUND') || 'Zdrojový soubor nebyl nalezen na disku';
                                                    }
                                                    if (file.error === 'Cannot read file' || file.error === 'ERR_UNSUPPORTED_FORMAT' || file.error.includes('unsupported image format') || file.error.includes('corrupt') || file.error.includes('Cannot open')) {
                                                        return t('app.errors.ERR_UNSUPPORTED_FORMAT') || 'Nepodporovaný nebo poškozený formát';
                                                    }
                                                    // t() returns undefined for unknown keys (e.g. an already translated message)
                                                    const translated = t(`app.errors.${file.error}`);
                                                    return translated || file.error;
                                                })()}
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ marginLeft: '12px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '6px 8px', minWidth: 0 }} title={file.error || ''}>
                                        {/* Multi-Format Badge */}
                                        {file.variants && Object.keys(file.variants).length > 1 && (
                                            <span
                                                style={{
                                                    fontSize: '9.5px',
                                                    fontWeight: 600,
                                                    padding: '2px 5px',
                                                    borderRadius: '4px',
                                                    background: 'rgba(58, 134, 255, 0.15)',
                                                    color: 'var(--accent-color)',
                                                    border: '1px solid rgba(58, 134, 255, 0.35)',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    flexShrink: 0
                                                }}
                                            >
                                                {Object.keys(file.variants).map(f => f === 'jpeg' ? 'JPG' : f.toUpperCase()).join('+')}
                                            </span>
                                        )}
                                        {/* Crop Badge Indicator */}
                                        {isRealCrop(file.crop) && (
                                            <span
                                                style={{
                                                    fontSize: '10px',
                                                    fontWeight: 600,
                                                    padding: '2px 6px',
                                                    borderRadius: '4px',
                                                    background: 'rgba(56, 189, 248, 0.15)',
                                                    color: '#38bdf8',
                                                    border: '1px solid rgba(56, 189, 248, 0.35)',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '3px',
                                                    flexShrink: 0
                                                }}
                                                title={t('browser.cards.crop', { ratio: getCropAspectLabel(file.crop, t, { withDims: true }) })}
                                            >
                                                <Crop size={10} />
                                                {getCropAspectLabel(file.crop, t)}
                                            </span>
                                        )}

                                        {/* Target Size Badge */}
                                        {file.status === 'done' && file.targetSizeMet !== undefined && file.targetSizeMet !== null && (
                                            <span
                                                style={{
                                                    fontSize: '10px',
                                                    fontWeight: 600,
                                                    padding: '2px 6px',
                                                    borderRadius: '4px',
                                                    background: file.targetSizeMet ? 'rgba(34, 197, 94, 0.15)' : 'rgba(234, 179, 8, 0.15)',
                                                    color: file.targetSizeMet ? 'var(--success-color, #22c55e)' : '#eab308',
                                                    border: `1px solid ${file.targetSizeMet ? 'rgba(34, 197, 94, 0.35)' : 'rgba(234, 179, 8, 0.35)'}`,
                                                    flexShrink: 0
                                                }}
                                                title={file.targetSizeMet ? t('fileList.targetMet', { quality: file.finalQuality || 100 }) : t('fileList.limitExceeded', { newSize: (file.newSize / 1024).toFixed(0), targetSize: file.targetFileSizeKB })}
                                            >
                                                {file.targetSizeMet ? `✓ ${file.finalQuality ? `${file.finalQuality}%` : t('fileList.targetBadge')}` : `⚠️ > ${t('fileList.limitBadge')}`}
                                            </span>
                                        )}

                                        {/* Status Icons */}
                                        {file.status === 'done' ? <CheckCircle size={18} color="var(--success-color)" /> :
                                            file.status === 'error' ? <AlertCircle size={18} color="var(--error-color)" /> :
                                                file.status === 'converting' ? <Loader2 size={18} className="animate-spin text-accent" /> :
                                                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)', padding: '2px 8px', background: 'rgba(255,255,255,0.1)', borderRadius: '10px' }}>{t('app.status.pending')}</span>
                                        }


                                        <div
                                            className="delete-btn"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedIndices(prev => {
                                                    const next = new Set(prev);
                                                    next.delete(globalIndex);
                                                    return next;
                                                });
                                                onRemove && onRemove(globalIndex);
                                            }}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                cursor: 'pointer',
                                                color: 'var(--text-secondary)',
                                                opacity: 0.6,
                                                padding: '4px',
                                                borderRadius: '4px',
                                                transition: 'opacity 0.15s ease, background-color 0.15s ease, color 0.15s ease'
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.opacity = 1;
                                                e.currentTarget.style.background = 'rgba(255, 50, 50, 0.1)';
                                                e.currentTarget.style.color = '#ff4d4d';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.opacity = 0.6;
                                                e.currentTarget.style.background = 'transparent';
                                                e.currentTarget.style.color = 'var(--text-secondary)';
                                            }}
                                        >
                                            <Trash2 size={16} />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        {filteredFiles.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-secondary)', fontSize: '12px' }}>
                                {t('app.fileList.emptyCategory') || 'Žádné soubory v této kategorii'}
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default React.memo(FileList);
