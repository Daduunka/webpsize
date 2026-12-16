import React, { useCallback, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Upload, FileImage, CircleHelp, Clipboard } from 'lucide-react';
import Tooltip from './ui/Tooltip';

const DropZone = ({ onFilesSelected, onUnsupportedFiles, onPasteFromClipboard }) => {
    const { t } = useLanguage();
    const isMac = typeof navigator !== 'undefined' && (/Macintosh|Mac OS X/i.test(navigator.userAgent) || /Mac|iPod|iPhone|iPad/.test(navigator.platform));
    const [isDragOver, setIsDragOver] = useState(false);

    const [isScanning, setIsScanning] = useState(false);

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsScanning(false); // Reset just in case
        setIsDragOver(true);
    };

    const handleDragLeave = () => {
        setIsDragOver(false);
    };

    const handleDrop = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
        setIsScanning(true);

        try {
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

                    // 1. Handle Unsupported Files (Explicitly dropped bad files)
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
                        // Pass metadata (scannedFolders, formatCounts, subfolders, unsupportedTypes) to parent
                        onFilesSelected(files, {
                            scannedFolders: result.scannedFolders,
                            formatCounts: result.formatCounts,
                            subfolders: result.subfolders,
                            unsupportedTypes: result.unsupportedTypes,
                            unsupported: result.unsupported
                        });
                    }
                } catch (err) {
                    console.error("Smart scan failed, falling back to simple file add", err);
                }
                return; // End here if electron mode used
            }

            // 3. Fallback / Web Mode (Simple file filter)
            // If backend failed or we are in web mode, just filter by extension from File objects
            const allowedExts = ['png', 'jpg', 'jpeg', 'webp', 'tiff', 'tif', 'heic', 'heif', 'bmp', 'avif', 'gif', 'nef', 'nrw', 'cr2', 'cr3', 'crw', 'arw', 'srf', 'sr2', 'dng', 'raf', 'rw2', 'orf', 'pef', '3fr', 'iiq'];

            const validFiles = [];
            const invalidFiles = [];

            droppedItems.forEach(file => {
                // Robust extension check
                const parts = file.name.split('.');
                const ext = parts.length > 1 ? parts.pop().toLowerCase() : '';

                if (allowedExts.includes(ext)) {
                    // Try to get path if electron, else name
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
                    invalidFiles.push(file);
                }
            });

            if (invalidFiles.length > 0 && onUnsupportedFiles) {
                onUnsupportedFiles(invalidFiles);
            }

            if (validFiles.length > 0) {
                onFilesSelected(validFiles);
            }
        } finally {
            setIsScanning(false);
        }
    };

    const handleSelectFiles = async (e) => {
        e.stopPropagation();
        if (window.electron && window.electron.openFileDialog) {
            setIsScanning(true);
            try {
                const paths = await window.electron.openFileDialog();
                if (paths && paths.length > 0) {
                    if (window.electron.scanDroppedPaths) {
                        try {
                            const result = await window.electron.scanDroppedPaths(paths);
                            if (result.unsupported && result.unsupported.length > 0 && onUnsupportedFiles) {
                                onUnsupportedFiles(result.unsupported);
                            }
                            if ((result.files && result.files.length > 0) || (result.scannedFolders > 0)) {
                                const files = (result.files || []).map(item => {
                                    if (typeof item === 'string') return { path: item, name: item.split(/[/\\]/).pop() };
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
                                return;
                            }
                        } catch (err) {
                            console.warn('Smart scan in handleSelectFiles failed, falling back', err);
                        }
                    }
                    const files = paths.map(path => ({
                        path,
                        name: path.split(/[/\\]/).pop(),
                    }));
                    onFilesSelected(files);
                }
            } finally {
                setIsScanning(false);
            }
        }
    };

    const handleSelectFolder = async (e) => {
        e.stopPropagation();
        if (window.electron && window.electron.selectFolder) {
            setIsScanning(true);
            try {
                const results = await window.electron.selectFolder();
                // results is null if canceled, array if valid (empty array = empty folder)
                if (results) {
                    const files = results.map(item => {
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
                    const uniqueRoots = new Set(files.map(f => f.rootDir).filter(Boolean));
                    // Always call onFilesSelected if not canceled, to trigger "Found X" or "No images" toast
                    onFilesSelected(files, { scannedFolders: uniqueRoots.size || 1 });
                }
            } finally {
                setIsScanning(false);
            }
        }
    };

    return (
        <div
            className={`glass-panel`}
            style={{
                padding: '40px 20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                border: isDragOver ? '2px dashed var(--accent-color)' : '1px solid var(--card-border)',
                backgroundColor: isDragOver ? 'rgba(76, 201, 240, 0.1)' : 'var(--card-bg)',
                transition: 'all 0.2s ease',
                borderRadius: 'var(--radius-lg)',
                position: 'relative',
                overflow: 'hidden',
                flexShrink: 0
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
                    zIndex: 10,
                    color: 'white'
                }}>
                    <div className="spinner" style={{
                        width: '30px', height: '30px',
                        border: '3px solid rgba(255,255,255,0.3)',
                        borderTopColor: 'white',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite',
                        marginBottom: '10px'
                    }} />
                    <span style={{ fontWeight: 500, fontSize: '14px' }}>{t('app.dragDrop.scanning')}</span>
                    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                </div>
            )}

            <div style={{
                width: '64px',
                height: '64px',

                borderRadius: '50%',
                background: 'var(--card-bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
                color: isDragOver ? 'var(--accent-color)' : 'var(--text-secondary)'
            }}>
                <Upload size={32} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
                <h3 style={{ fontWeight: 500, margin: 0, fontSize: '15px' }}>{t('app.dragDrop.title')}</h3>
                <Tooltip text={
                    <div style={{ textAlign: 'left', padding: '2px 4px' }}>
                        <div style={{ marginBottom: '6px', fontWeight: 600, color: '#ffffff', fontSize: '11.5px', letterSpacing: '0.2px' }}>
                            {t('app.dragDrop.subtitle')}
                        </div>
                        <div style={{ color: 'rgba(255, 255, 255, 0.85)', lineHeight: 1.5 }}>
                            {t('app.dragDrop.formats').split('•').map((part, i) => <div key={i}>• {part.trim()}</div>)}
                        </div>
                    </div>
                } position="bottom">
                    <div 
                        style={{ 
                            opacity: 0.6, 
                            cursor: 'help', 
                            display: 'inline-flex', 
                            alignItems: 'center',
                            transition: 'opacity 0.15s ease'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                        onMouseLeave={(e) => e.currentTarget.style.opacity = '0.6'}
                    >
                        <CircleHelp size={16} />
                    </div>
                </Tooltip>
            </div>

            <p style={{ color: 'var(--text-secondary)', fontSize: '12px', marginTop: 0, marginBottom: '20px', opacity: 0.7 }}>
                {t('app.dragDrop.hint')}
            </p>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                    onClick={handleSelectFiles}
                    style={{
                        padding: '8px 16px',
                        background: 'var(--card-bg)',
                        border: '1px solid var(--card-border)',
                        borderRadius: '6px',
                        color: 'var(--text-primary)',
                        fontSize: '13px',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => e.target.style.background = 'var(--card-hover)'}
                    onMouseLeave={(e) => e.target.style.background = 'var(--card-bg)'}
                >
                    {t('app.dragDrop.browse')}
                </button>
                <button
                    onClick={handleSelectFolder}
                    style={{
                        padding: '8px 16px',
                        background: 'var(--card-bg)',
                        border: '1px solid var(--card-border)',
                        borderRadius: '6px',
                        color: 'var(--text-secondary)',
                        fontSize: '13px',
                        cursor: 'pointer',
                        display: 'flex', alignItems: 'center', gap: '6px',
                        transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                        e.target.style.background = 'var(--card-hover)';
                        e.target.style.color = 'var(--text-primary)';
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.background = 'var(--card-bg)';
                        e.target.style.color = 'var(--text-secondary)';
                    }}
                >
                    {t('app.dragDrop.browseFolder')}
                </button>
                {onPasteFromClipboard && (
                    <button
                        type="button"
                        onClick={onPasteFromClipboard}
                        style={{
                            padding: '8px 16px',
                            background: 'rgba(56, 189, 248, 0.12)',
                            border: '1px solid rgba(56, 189, 248, 0.35)',
                            borderRadius: '6px',
                            color: '#38bdf8',
                            fontSize: '13px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(56, 189, 248, 0.22)';
                            e.currentTarget.style.borderColor = '#38bdf8';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(56, 189, 248, 0.12)';
                            e.currentTarget.style.borderColor = 'rgba(56, 189, 248, 0.35)';
                        }}
                        title={t('app.dragDrop.pasteShortcutHint') || 'Vložit snímek nebo obrázek ze schránky (⌘V / Ctrl+V)'}
                    >
                        <Clipboard size={14} />
                        <span>{t('app.dragDrop.pasteClipboard') || 'Vložit ze schránky'} ({isMac ? '⌘V' : 'Ctrl+V'})</span>
                    </button>
                )}
            </div>
        </div>
    );
};

export default DropZone;
